// Draws the progress of the setup skill above the prompt. Every step comes from something that really
// happened: the skill was loaded, a rule was read, backup.sh or check-result.sh answered, a file on the
// disk changed. Several files can change in one command, so the panel shows what happened one by one,
// a moment later. It changes no tool call and no result.
import { drawPanel } from './panel.js'

const PLUGIN = 'agent-current'
const FRAME_MS = 80
const STEP_FRAMES = 4 // how long each rule and each file is on show
const LOOK_EVERY_FRAMES = 6 // how often the files on the disk are compared
const STAY_AFTER_DONE_MS = 8000

const RULES = {
  references: ['merging.md', 'extras.md'],
  templates: [
    'agents.md',
    'claude.md',
    'review.md',
    'coordinator.md',
    'pull-request.md',
    'verify.md',
    'check.sh',
    'on-stop.sh',
    'claude-review.yml',
  ],
}
const USUAL_RULES = 8 // what a run without extras reads
const BACKUP = /setup\/scripts\/backup\.sh/
const CHECK = /setup\/scripts\/check-result\.sh/

const fresh = () => ({
  // What is drawn
  phase: 'read', // read, backup, write, check, done
  rules: [], // names of the rules shown so far
  files: new Map(), // path in the project -> waiting, writing, done
  backup: '', // folder with the copies
  note: '', // what is wrong or awaited, in one line
  frame: 0,
  bar: 0, // the part of the bar that is drawn; it runs after progress()
  // What is known, ahead of what is drawn
  queue: [],
  current: null,
  known: new Set(), // rules and files already put in the queue
  root: '', // the project's folder
  before: new Map(), // path -> its text at the backup, null if there was no file
  isLooking: false,
  isOver: false,
})

/** How far the setup is, 0 to 1. */
export function progress(run) {
  if (run.phase === 'done') return 1
  if (run.phase === 'check') return 0.95
  if (run.phase === 'backup') return 0.35
  if (run.phase === 'read') return 0.3 * Math.min(1, run.rules.length / USUAL_RULES)
  const states = [...run.files.values()]
  const done = states.filter((state) => state === 'done').length
  return 0.4 + 0.5 * (states.length > 0 ? done / states.length : 0)
}

/** Reads backup.sh's lines: "copied  path", "new     path", "Project: folder" and "Backup: folder". */
export function readBackup(text) {
  const files = [...text.matchAll(/^(?:copied|new)\s+(.+?)(?: \(a link to .*\))?$/gm)].map((match) => match[1])
  const value = (name) => new RegExp('^' + name + ': (.+)$', 'm').exec(text)?.[1] ?? ''
  return { files, folder: value('Backup'), root: value('Project') }
}

/** The rules that a Read path or a shell command opens. */
export function rulesIn(text) {
  const path = text.replaceAll('\\', '/')
  if (!/skills\/setup\b/.test(path)) return []
  return Object.entries(RULES).flatMap(([folder, names]) => {
    if (path.includes(folder + '/*')) return names
    return names.filter((name) => new RegExp('(^|[^\\w-])' + name.replace('.', '\\.') + '(?![\\w-])').test(path))
  })
}

const textOf = (result) => {
  const output = result.result
  if (typeof output === 'string') return output
  return output && typeof output.stdout === 'string' ? output.stdout : ''
}
const failed = (result) => Boolean(result.deny || result.isError)

// One setup at a time in a session, so the module holds its state.
let run = null
let isVisible = false
let timer = null
let hideTimer = null

function add(frames, start, end = () => {}) {
  run.queue.push({ frames, start, end })
}

function addPhase(phase, note = '') {
  add(phase === 'check' ? STEP_FRAMES : 1, () => {
    run.phase = phase
    run.note = note
  })
}

function addRules(names) {
  for (const name of names) {
    if (run.known.has('rule ' + name)) continue
    run.known.add('rule ' + name)
    add(STEP_FRAMES, () => run.rules.push(name.replace(/\.\w+$/, '')))
  }
}

function addFile(path) {
  if (run.known.has(path)) return
  run.known.add(path)
  add(
    STEP_FRAMES,
    () => run.files.set(path, 'writing'),
    () => run.files.set(path, 'done'),
  )
}

/** One frame: ends the step on show when its time is up and starts the next. */
function advance() {
  run.frame += 1
  if (run.current && --run.current.frames <= 0) {
    run.current.end()
    run.current = null
  }
  if (!run.current && run.queue.length > 0) {
    run.current = run.queue.shift()
    run.current.start()
  }
  run.bar += (progress(run) - run.bar) * 0.2
}

/** Shows everything that waits, at once. */
function catchUp() {
  if (run.current) run.current.end()
  run.current = null
  for (const step of run.queue.splice(0)) {
    step.start()
    step.end()
  }
}

async function textOnDisk($, path) {
  try {
    return await $.fs.read(run.root + '/' + path)
  } catch {
    return null
  }
}

/** Finds the files that changed since the backup, whichever tool wrote them. */
async function lookAtFiles($) {
  if (run.isLooking) return
  run.isLooking = true
  const looked = run
  for (const [path, before] of looked.before) {
    if (looked.known.has(path)) continue
    const now = await textOnDisk($, path)
    if (run !== looked) return
    if (now !== null && now !== before) addFile(path)
  }
  looked.isLooking = false
}

function redraw($) {
  $.ui.invalidate('ui.render')
}

function stopTimers() {
  if (timer) timer.cancel()
  if (hideTimer) hideTimer.cancel()
  timer = null
  hideTimer = null
}

function hide($) {
  stopTimers()
  isVisible = false
  redraw($)
}

function show($) {
  isVisible = true
  if (!timer) {
    timer = $.clock.every(FRAME_MS, async () => {
      advance()
      if (run.phase === 'done' && !hideTimer) hideTimer = $.clock.after(STAY_AFTER_DONE_MS, () => hide($))
      redraw($)
      if (run.before.size > 0 && !run.isOver && run.frame % LOOK_EVERY_FRAMES === 0) await lookAtFiles($)
    })
  }
  redraw($)
}

async function backUp($, e, next) {
  addPhase('backup')
  show($)
  const result = await next(e)
  const { files, folder, root } = readBackup(textOf(result))
  if (failed(result) || !folder) {
    addPhase(run.before.size > 0 ? 'write' : 'backup', 'The backup failed, so nothing is written')
    return result
  }
  run.root = root
  for (const path of files) if (!run.before.has(path)) run.before.set(path, await textOnDisk($, path))
  addPhase('write')
  add(1, () => {
    run.backup = run.backup || folder
    for (const path of files) if (!run.files.has(path)) run.files.set(path, 'waiting')
  })
  return result
}

async function check($, e, next) {
  await lookAtFiles($)
  addPhase('check')
  show($)
  const result = await next(e)
  if (failed(result) || !textOf(result).includes('All files are fine')) {
    addPhase('write', 'The check found something to fix')
    return result
  }
  run.isOver = true
  add(1, () => {
    // A file that needed no change was never seen changing.
    for (const path of run.files.keys()) run.files.set(path, 'done')
  })
  addPhase('done')
  return result
}

export function register(on) {
  on('skill.prompt', { skill: /^(?:agent-current:)?setup$/ }, async ($, e, next) => {
    if (e.pluginName === undefined || e.pluginName === PLUGIN) {
      stopTimers()
      run = fresh()
      show($)
    }
    return next(e)
  })

  on('tool.call', { tool: ['Read', 'Bash'] }, async ($, e, next) => {
    if (!run || run.isOver) return next(e)
    const text = String(e.tool === 'Read' ? e.file_path : e.command)
    if (BACKUP.test(text)) return backUp($, e, next)
    if (CHECK.test(text)) return check($, e, next)
    const result = await next(e)
    const rules = rulesIn(text)
    if (rules.length > 0 && !failed(result)) {
      addRules(rules)
      show($)
    }
    if (run.before.size > 0) {
      await lookAtFiles($)
      show($)
    }
    return result
  })

  on('tool.call', { tool: ['Write', 'Edit'] }, async ($, e, next) => {
    const result = await next(e)
    if (run && !run.isOver && run.before.size > 0) {
      await lookAtFiles($)
      show($)
    }
    return result
  })

  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    if (!run || run.isOver) return next(e)
    catchUp()
    run.note = 'Waiting for your answer'
    show($)
    const result = await next(e)
    run.note = ''
    return result
  })

  // A turn that ends halfway means a question to the person, or Cancel. The next step brings the panel back.
  on('turn.complete', async ($, e, next) => {
    if (isVisible && !e.agentId && !run.isOver) {
      catchUp()
      hide($)
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!isVisible || e.props.hasSurvey) return next(e)
    return drawPanel($.ui.resolve(e), run, { columns: e.props.bodyColumns, rows: e.props.maxRows })
  })
}
