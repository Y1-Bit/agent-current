// What the panel looks like. It gets the state of the setup and returns a tree; it changes nothing.

const SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']
const PARTS = ['', '▏', '▎', '▍', '▌', '▋', '▊', '▉'] // eighths of a cell
const TITLE = 'agent-current'
const STEPS = [
  { phase: 'read', label: 'Read the rules' },
  { phase: 'backup', label: 'Back up' },
  { phase: 'write', label: 'Write the files' },
  { phase: 'check', label: 'Check' },
]
const MAX_WIDTH = 72
const FRAME_ROWS = 4 // the border, the title and the bar
const MOST_FILES = 8

const spinner = (run) => SPINNER[run.frame % SPINNER.length]

function title({ Text }, run) {
  if (run.phase === 'done') return Text({ bold: true, color: 'success', children: [TITLE + ' is set up'] })
  // A light runs along the name, then rests for a moment.
  const light = run.frame % (TITLE.length + 14)
  const at = (from, to) => TITLE.slice(Math.max(0, from), Math.max(0, to))
  return Text({
    bold: true,
    color: 'claude',
    children: [at(0, light - 1), Text({ color: 'text', children: [at(light - 1, light + 2)] }), at(light + 2, TITLE.length)],
  })
}

function bar({ Text }, run, width) {
  const cells = (run.phase === 'done' ? 1 : run.bar) * width
  const full = Math.floor(cells)
  const part = PARTS[Math.floor((cells - full) * 8)]
  return Text({
    color: run.phase === 'done' ? 'success' : 'claude',
    children: ['█'.repeat(full) + part, Text({ dimColor: true, children: ['░'.repeat(width - full - part.length)] })],
  })
}

function detail(run, phase) {
  if (phase === 'read') return run.rules.length > 0 ? run.rules.length + ' · ' + run.rules[run.rules.length - 1] : ''
  if (phase === 'backup') return run.backup
  if (phase === 'write' && run.files.size > 0) {
    return [...run.files.values()].filter((state) => state === 'done').length + ' of ' + run.files.size
  }
  return ''
}

function step({ Text }, run, index) {
  const { phase, label } = STEPS[index]
  const current = run.phase === 'done' ? STEPS.length : STEPS.findIndex((other) => other.phase === run.phase)
  const more = index <= current ? detail(run, phase) : ''
  const rest = more ? [Text({ dimColor: true, children: ['  ' + more] })] : []
  // A run that had nothing to change went past these two.
  if (index < current && !more && phase !== 'read' && phase !== 'check') {
    return Text({ dimColor: true, wrap: 'truncate-end', children: ['– ' + label + '  not needed'] })
  }
  if (index < current) return Text({ wrap: 'truncate-end', children: [Text({ color: 'success', children: ['✓ '] }), label, ...rest] })
  if (index > current) return Text({ dimColor: true, wrap: 'truncate-end', children: ['○ ' + label] })
  return Text({
    wrap: 'truncate-end',
    children: [Text({ color: 'claude', children: [spinner(run) + ' '] }), Text({ bold: true, children: [label] }), ...rest],
  })
}

function file({ Text }, run, [path, state]) {
  const marks = { done: ['success', '✓'], writing: ['claude', spinner(run)], waiting: ['inactive', '·'] }
  const [color, mark] = marks[state]
  return Text({
    dimColor: state === 'waiting',
    wrap: 'truncate-middle',
    children: ['    ', Text({ color, children: [mark] }), ' ' + path],
  })
}

/** The files that fit, the ones being written or still waiting first. */
function filesToShow(run, room) {
  const all = [...run.files.entries()]
  if (all.length <= room) return all
  const next = all.findIndex(([, state]) => state !== 'done')
  const from = next === -1 ? all.length - room : Math.min(next, all.length - room)
  return all.slice(from, from + room)
}

export function drawPanel(elements, run, { columns, rows }) {
  const { Box, Text } = elements
  const note = run.note ? [Text({ color: 'warning', wrap: 'truncate-end', children: ['! ' + run.note] })] : []

  // Too little room for the frame: one line.
  if (columns < 40 || rows < FRAME_ROWS + STEPS.length + note.length) {
    const label = STEPS.find((other) => other.phase === run.phase)?.label ?? 'Done'
    const mark = run.phase === 'done' ? '✓' : spinner(run)
    return Text({ color: run.phase === 'done' ? 'success' : 'claude', wrap: 'truncate-end', children: [mark + ' ' + TITLE + ': ' + label] })
  }

  const width = Math.min(columns, MAX_WIDTH)
  const room = Math.min(MOST_FILES, rows - FRAME_ROWS - STEPS.length - note.length)
  const files = run.phase === 'write' && room > 0 ? filesToShow(run, room) : []
  const lines = []
  STEPS.forEach((entry, index) => {
    lines.push(step(elements, run, index))
    if (entry.phase === 'write') lines.push(...files.map((entryOfFile) => file(elements, run, entryOfFile)))
  })
  return Box({
    flexDirection: 'column',
    borderStyle: 'round',
    borderColor: run.phase === 'done' ? 'success' : 'claude',
    paddingX: 1,
    width,
    children: [title(elements, run), bar(elements, run, width - 4), ...lines, ...note],
  })
}
