// Draws the progress of the setup skill above the prompt. Every step comes from something that really
// happened: the skill was loaded, a template was read, backup.sh or check-result.sh answered, a file
// was written. It changes no tool call and no result.
import { drawPanel } from './panel.js'

const PLUGIN = 'agent-current'
const FRAME_MS = 80
const STAY_AFTER_DONE_MS = 8000

const RULES_FILE = /\/skills\/setup\/(?:references|templates)\/([^/]+)$/
const BACKUP = /setup\/scripts\/backup\.sh/
const CHECK = /setup\/scripts\/check-result\.sh/

const fresh = () => ({
  phase: 'read', // read, backup, write, check, done
  rules: [], // names of the rule files read so far
  files: new Map(), // path in the project -> waiting, writing, done
  backup: '', // folder with the copies
  note: '', // what went wrong, in one line
  frame: 0,
  shown: 0, // the part of the bar that is drawn; it runs after progress()
})

/** How far the setup is, 0 to 1. */
export function progress(run) {
  if (run.phase === 'done') return 1
  if (run.phase === 'check') return 0.92
  if (run.phase === 'backup') return 0.25
  if (run.phase === 'read') return Math.min(0.2, run.rules.length * 0.05)
  const states = [...run.files.values()]
  const done = states.filter((state) => state === 'done').length
  return 0.3 + 0.6 * (states.length > 0 ? done / states.length : 0)
}

/** Reads backup.sh's lines: "copied  path", "new     path" and "Backup: folder". */
export function readBackup(text) {
  const files = [...text.matchAll(/^(?:copied|new)\s+(.+?)(?: \(a link to .*\))?$/gm)].map((match) => match[1])
  const folder = /^Backup: (.+)$/m.exec(text)
  return { files, folder: folder ? folder[1] : '' }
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
    timer = $.clock.every(FRAME_MS, () => {
      run.frame += 1
      run.shown += (progress(run) - run.shown) * 0.2
      redraw($)
    })
  }
  redraw($)
}

function finish($) {
  run.phase = 'done'
  run.note = ''
  show($)
  hideTimer = $.clock.after(STAY_AFTER_DONE_MS, () => hide($))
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

  on('tool.call', { tool: 'Read' }, async ($, e, next) => {
    const result = await next(e)
    const rule = RULES_FILE.exec(String(e.file_path).replaceAll('\\', '/'))
    if (run && run.phase !== 'done' && rule && !failed(result)) {
      if (!run.rules.includes(rule[1])) run.rules.push(rule[1])
      show($)
    }
    return result
  })

  on('tool.call', { tool: 'Bash' }, async ($, e, next) => {
    if (!run) return next(e)
    if (BACKUP.test(e.command)) {
      // A late file may need a second backup while files are being written.
      if (run.phase === 'read') run.phase = 'backup'
      show($)
      const result = await next(e)
      const { files, folder } = readBackup(textOf(result))
      if (failed(result) || !folder) {
        run.note = 'The backup failed, so nothing is written'
      } else {
        run.note = ''
        run.backup = run.backup || folder
        for (const path of files) if (!run.files.has(path)) run.files.set(path, 'waiting')
        run.phase = 'write'
      }
      redraw($)
      return result
    }
    if (CHECK.test(e.command)) {
      run.phase = 'check'
      show($)
      const result = await next(e)
      if (!failed(result) && textOf(result).includes('All files are fine')) {
        // Files written by a shell command were not seen one by one.
        for (const path of run.files.keys()) run.files.set(path, 'done')
        finish($)
      } else {
        run.phase = 'write'
        run.note = 'The check found something to fix'
        redraw($)
      }
      return result
    }
    return next(e)
  })

  on('tool.call', { tool: ['Write', 'Edit'] }, async ($, e, next) => {
    const written = String(e.file_path).replaceAll('\\', '/')
    // The longest match wins: docs/AGENTS.md is not the AGENTS.md of the root.
    const path =
      run && run.phase === 'write'
        ? [...run.files.keys()]
            .filter((file) => written === file || written.endsWith('/' + file))
            .sort((a, b) => b.length - a.length)[0]
        : undefined
    if (path === undefined) return next(e)
    const before = run.files.get(path)
    run.files.set(path, 'writing')
    show($)
    const result = await next(e)
    run.files.set(path, failed(result) ? before : 'done')
    redraw($)
    return result
  })

  // A turn that ends halfway means a question to the person, or Cancel. The next step brings the panel back.
  on('turn.complete', async ($, e, next) => {
    if (isVisible && !e.agentId && run.phase !== 'done') hide($)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!isVisible || e.props.hasSurvey) return next(e)
    return drawPanel($.ui.resolve(e), run, { columns: e.props.bodyColumns, rows: e.props.maxRows })
  })
}
