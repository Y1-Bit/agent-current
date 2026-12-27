import { expect, mock, test } from 'claude-code/testing'

const SKILL = '/plugins/agent-current/skills/setup'
const BAND = {
  plugin: 'agent-current',
  component: 'AbovePrompt',
  requestId: 'agent-current',
  surface: 'terminal',
  viewport: { columns: 100, rows: 40 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: true, maxRows: 20, bodyColumns: 95, view: {} },
} as const
const LOADED = { skill: 'setup', pluginName: 'agent-current', text: '', frontmatter: {}, source: 'plugin' } as const
const RUN_BACKUP = { tool: 'Bash', command: 'bash "' + SKILL + '/scripts/backup.sh" AGENTS.md' } as const
const RUN_CHECK = { tool: 'Bash', command: 'bash "' + SKILL + '/scripts/check-result.sh" AGENTS.md' } as const

const BACKUP = [
  'copied  AGENTS.md',
  'copied  CLAUDE.md (a link to AGENTS.md)',
  'new     docs/COORDINATOR.md',
  'Project: /work',
  'Backup: .agent-current/backup/2026-12-27-220000',
].join('\n')

const LIST = { role: 'assistant', text: '**Files**\n- `AGENTS.md`: exists\n- `REVIEW.md`: new', toolUses: [] }

// Answers the tools and the disk in Claude Code's place. `check` is what check-result.sh prints, and
// `disk` holds the project's files, for a test to change.
function stub(on, check = 'All files are fine', messages = [LIST]) {
  const copies = '/work/.agent-current/backup/2026-12-27-220000/files/'
  const disk = new Map([
    [copies + 'AGENTS.md', 'old'],
    ['/work/AGENTS.md', 'old'],
    ['/work/CLAUDE.md', 'old'],
  ])
  on('skill.prompt', ($, e) => ({ text: e.text }))
  on('turn.complete', () => ({ text: '' }))
  on('session.messages', () => ({ value: messages }))
  on('fs.read', ($, e) => (disk.has(e.path) ? { value: disk.get(e.path) } : { deny: 'no such file' }))
  on('tool.call', ($, e) => {
    if (e.tool !== 'Bash') return { result: 'ok' }
    const stdout = e.command.includes('backup.sh') ? BACKUP : e.command.includes('check-result.sh') ? check : ''
    return { result: { stdout, stderr: '', interrupted: false } }
  })
  return disk
}

test('follows the setup when everything is done with shell commands', async ($, on) => {
  const clock = mock.clock(on)
  const disk = stub(on)
  const ui = await $.ui.mount(BAND)
  const sees = async (text: RegExp) => (await ui.find({ type: 'Text', text })) !== undefined
  expect(await sees(/Read the rules/)).toBe(false)

  await $.skill.prompt(LOADED)
  await $.tool.call({ tool: 'Bash', command: 'cat ' + SKILL + '/references/merging.md ' + SKILL + '/templates/review.md' })
  await clock.advance(160)
  expect(await sees(/1 · merging/)).toBe(true)
  await clock.advance(400)
  expect(await sees(/2 · review/)).toBe(true)

  await $.tool.call(RUN_BACKUP)
  await clock.advance(800)
  expect(await sees(/0 of 3/)).toBe(true)
  expect(await sees(/· docs\/COORDINATOR\.md/)).toBe(true)

  // One command writes two files: they appear one after the other.
  disk.set('/work/AGENTS.md', 'new')
  disk.set('/work/docs/COORDINATOR.md', 'new')
  await $.tool.call({ tool: 'Bash', command: 'python3 write.py' })
  await clock.advance(400)
  expect(await sees(/1 of 3/)).toBe(true)
  await clock.advance(400)
  expect(await sees(/2 of 3/)).toBe(true)

  await $.tool.call(RUN_CHECK)
  await clock.advance(1000)
  expect(await sees(/is set up/)).toBe(true)
  expect(await sees(/3 of 3/)).toBe(true)
  await clock.advance(9000)
  expect(await sees(/is set up/)).toBe(false)
})

test('sees a file change while a long command still runs', async ($, on) => {
  const clock = mock.clock(on)
  const disk = stub(on)
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt(LOADED)
  await $.tool.call(RUN_BACKUP)
  await clock.advance(800)
  disk.set('/work/CLAUDE.md', 'new')
  await clock.advance(1200)
  expect(await ui.find({ type: 'Text', text: /1 of 3/ })).toBeDefined()
})

test('a failed check sends it back to writing', async ($, on) => {
  const clock = mock.clock(on)
  stub(on, 'PROBLEM  AGENTS.md: empty')
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt(LOADED)
  await $.tool.call(RUN_BACKUP)
  await $.tool.call(RUN_CHECK)
  await clock.advance(1600)
  expect(await ui.find({ type: 'Text', text: /something to fix/ })).toBeDefined()
})

test('reading the scripts, or running one of the project, is not running them', async ($, on) => {
  const clock = mock.clock(on)
  stub(on)
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt(LOADED)
  await $.tool.call({ tool: 'Read', file_path: SKILL + '/scripts/backup.sh' })
  await $.tool.call({ tool: 'Bash', command: 'cat ' + SKILL + '/scripts/backup.sh "' + SKILL + '/scripts/check-result.sh"' })
  await $.tool.call({ tool: 'Bash', command: 'bash scripts/backup.sh && ./db-backup.sh' })
  await clock.advance(800)
  expect(await ui.find({ type: 'Text', text: /failed|to fix/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /○ Back up/ })).toBeDefined()
})

test('sees the files that the command with the backup wrote too', async ($, on) => {
  const clock = mock.clock(on)
  const disk = stub(on)
  disk.set('/work/AGENTS.md', 'new')
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt(LOADED)
  await $.tool.call({ tool: 'Bash', command: 'cd /work && bash ' + SKILL + '/scripts/backup.sh AGENTS.md && python3 write.py' })
  await clock.advance(1600)
  expect(await ui.find({ type: 'Text', text: /1 of 3/ })).toBeDefined()
})

test('holds the question once when the list was not shown', async ($, on) => {
  mock.clock(on)
  stub(on, '', [{ role: 'assistant', text: 'Five files for AGENTS.md and others.', toolUses: [] }])
  await $.skill.prompt(LOADED)
  const question = { tool: 'AskUserQuestion', questions: [] } as const
  expect((await $.tool.call(question)).deny).toMatch(/has not seen the list/)
  expect((await $.tool.call(question)).deny).toBeUndefined()
})

test('asks at once when the list was shown', async ($, on) => {
  mock.clock(on)
  stub(on)
  await $.skill.prompt(LOADED)
  expect((await $.tool.call({ tool: 'AskUserQuestion', questions: [] })).deny).toBeUndefined()
})

test('goes away when the turn ends halfway, and comes back with the next step', async ($, on) => {
  const clock = mock.clock(on)
  stub(on)
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt(LOADED)
  await clock.advance(160)
  expect(await ui.find({ type: 'Text', text: /Read the rules/ })).toBeDefined()
  await $.turn.complete({ turnId: 't', reason: 'answer', answer: '', durationMs: 0, isAborted: false })
  expect(await ui.find({ type: 'Text', text: /Read the rules/ })).toBeUndefined()
  await $.tool.call({ tool: 'Read', file_path: SKILL + '/templates/agents.md' })
  expect(await ui.find({ type: 'Text', text: /Read the rules/ })).toBeDefined()
})

test('stays out of other work', async ($, on) => {
  mock.clock(on)
  stub(on)
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt({ ...LOADED, pluginName: 'other' })
  await $.tool.call({ tool: 'Write', file_path: '/work/AGENTS.md', content: '' })
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  expect(await ui.find({ type: 'Text', text: /agent-current/ })).toBeUndefined()
})

test('fits one line when there is no room', async ($, on) => {
  mock.clock(on)
  stub(on)
  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, maxRows: 3 } })
  await $.skill.prompt(LOADED)
  const line = await ui.drawn()
  expect(line.type).toBe('Text')
})
