import { expect, mock, test } from 'claude-code/testing'

const SKILLS = '/plugins/agent-current/skills/setup'
const BAND = {
  plugin: 'agent-current',
  component: 'AbovePrompt',
  requestId: 'agent-current',
  surface: 'terminal',
  viewport: { columns: 100, rows: 40 },
  props: { hasSurvey: false, isCollapsed: false, isWorking: true, maxRows: 20, bodyColumns: 95, view: {} },
} as const
const LOADED = { skill: 'setup', pluginName: 'agent-current', text: '', frontmatter: {}, source: 'plugin' } as const

const BACKUP = [
  'copied  AGENTS.md',
  'copied  CLAUDE.md (a link to AGENTS.md)',
  'new     docs/COORDINATOR.md',
  'Backup: .agent-current/backup/2026-12-27-220000',
].join('\n')

// Answers the tools in Claude Code's place; `check` is what check-result.sh prints.
function stubTools(on, check = 'All files are fine') {
  on('skill.prompt', ($, e) => ({ text: e.text }))
  on('turn.complete', () => ({ text: '' }))
  on('tool.call', ($, e) => {
    if (e.tool !== 'Bash') return { result: 'ok' }
    const stdout = e.command.includes('backup.sh') ? BACKUP : check
    return { result: { stdout, stderr: '', interrupted: false } }
  })
}

test('follows the setup from the first rule to the last check', async ($, on) => {
  const clock = mock.clock(on)
  stubTools(on)
  const ui = await $.ui.mount(BAND)
  expect(await ui.find({ type: 'Text', text: /Read the rules/ })).toBeUndefined()

  await $.skill.prompt(LOADED)
  await $.tool.call({ tool: 'Read', file_path: SKILLS + '/references/merging.md' })
  await clock.advance(160)
  expect(await ui.find({ type: 'Text', text: /Read the rules {2}merging/ })).toBeDefined()

  await $.tool.call({ tool: 'Bash', command: 'bash "' + SKILLS + '/scripts/backup.sh" AGENTS.md' })
  await clock.advance(160)
  expect(await ui.find({ type: 'Text', text: /0 of 3/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /· docs\/COORDINATOR\.md/ })).toBeDefined()

  await $.tool.call({ tool: 'Write', file_path: '/work/AGENTS.md', content: '' })
  await clock.advance(160)
  expect(await ui.find({ type: 'Text', text: /1 of 3/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /✓ AGENTS\.md/ })).toBeDefined()

  await $.tool.call({ tool: 'Bash', command: 'bash "' + SKILLS + '/scripts/check-result.sh" AGENTS.md' })
  await clock.advance(160)
  expect(await ui.find({ type: 'Text', text: /is set up/ })).toBeDefined()

  await clock.advance(8000)
  expect(await ui.find({ type: 'Text', text: /is set up/ })).toBeUndefined()
})

test('a failed check sends it back to writing', async ($, on) => {
  const clock = mock.clock(on)
  stubTools(on, 'PROBLEM  AGENTS.md: empty')
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt(LOADED)
  await $.tool.call({ tool: 'Bash', command: 'bash "' + SKILLS + '/scripts/backup.sh" AGENTS.md' })
  await $.tool.call({ tool: 'Bash', command: 'bash "' + SKILLS + '/scripts/check-result.sh" AGENTS.md' })
  await clock.advance(160)
  expect(await ui.find({ type: 'Text', text: /something to fix/ })).toBeDefined()
})

test('goes away when the turn ends halfway, and comes back with the next step', async ($, on) => {
  const clock = mock.clock(on)
  stubTools(on)
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt(LOADED)
  await clock.advance(160)
  expect(await ui.find({ type: 'Text', text: /Read the rules/ })).toBeDefined()
  await $.turn.complete({ turnId: 't', reason: 'answer', answer: '', durationMs: 0, isAborted: false })
  expect(await ui.find({ type: 'Text', text: /Read the rules/ })).toBeUndefined()
  await $.tool.call({ tool: 'Read', file_path: SKILLS + '/templates/agents.md' })
  expect(await ui.find({ type: 'Text', text: /Read the rules/ })).toBeDefined()
})

test('stays out of other work', async ($, on) => {
  mock.clock(on)
  stubTools(on)
  const ui = await $.ui.mount(BAND)
  await $.skill.prompt({ ...LOADED, pluginName: 'other' })
  await $.tool.call({ tool: 'Write', file_path: '/work/AGENTS.md', content: '' })
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  expect(await ui.find({ type: 'Text', text: /agent-current/ })).toBeUndefined()
})

test('fits one line when there is no room', async ($, on) => {
  mock.clock(on)
  stubTools(on)
  const ui = await $.ui.mount({ ...BAND, props: { ...BAND.props, maxRows: 3 } })
  await $.skill.prompt(LOADED)
  const line = await ui.drawn()
  expect(line.type).toBe('Text')
})
