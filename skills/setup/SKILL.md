---
name: setup
description: Writes a project's agent files (AGENTS.md, CLAUDE.md, REVIEW.md, coordinator instructions, pull request template, verify skill) from current practices, after a backup, merging with rules that are already there. Use when asked to set up, prepare or update a project for Claude Code or other coding agents.
argument-hint: "[local | cloud]"
license: MIT
allowed-tools: Bash(bash "${CLAUDE_SKILL_DIR}/scripts/backup.sh" *) Bash(bash "${CLAUDE_SKILL_DIR}/scripts/check-result.sh" *)
---

# Set up a project for agents

A short choice by the person, then backup, writing and a report. Talk to them in their language.
Write the files in the language of the project's existing instructions, or in English if there are none.

Tell the person which step you are on in one short line at the start of each: reading, backup,
writing each file, checking. Some versions of the plugin also draw these steps in a panel; these lines
are what everybody else sees. Read the rules with the Read tool, and create and change files with Write and
Edit, one file in each call and not all in one script, so that the person can follow.

Typed after the command: "$ARGUMENTS". `local` or `cloud` answers where Claude works on this project, so
do not ask that. If it is empty, use the saved answer or ask (step 2). If it is anything else, say that it
is unknown and ask.

## 1. Look

Change nothing yet. Work from the root of the repository. Find:

- the languages, and the exact commands to install, start, test, lint and check types;
- which checks are missing: a linter, a type checker (where the language has one), tests, and one
  command that runs them. Also tools the setup calls that are not installed here, such as `gh`,
  `glab` or `jq`, and services the project uses for tasks, errors or logs that Claude cannot reach
  (`references/extras.md`, Connections);
- the default branch, and whether the remote is GitHub or GitLab (none: use GitHub's paths);
- every file from the table below that already exists, and also `.claude/rules/`, `CLAUDE.local.md`,
  `.claude/settings.json`, `.claude/skills/verify/` and pull request templates under other names;
- whether `CLAUDE.md` or `AGENTS.md` is a symbolic link to the other;
- blocks from an earlier run: `agent-current:begin`.

| File | Template | What it is for |
| --- | --- | --- |
| `AGENTS.md` | `templates/agents.md` | how agents work here |
| `CLAUDE.md` | `templates/claude.md` | brings `AGENTS.md` into Claude Code |
| `REVIEW.md` | `templates/review.md` | risk levels and what a review looks for |
| `docs/COORDINATOR.md` | `templates/coordinator.md` | text to paste into a Claude Project's instructions. Only for work in the cloud with a remote on github.com, because Projects take code from nowhere else |
| `.github/pull_request_template.md`, or `.gitlab/merge_request_templates/Default.md` | `templates/pull-request.md` | one format for every description |
| `.claude/skills/verify/SKILL.md` | `templates/verify.md` | how to show that a change works |

Read `references/merging.md` and the templates of the files above now: you need them to say what would
change. Compare each existing file with its template by the rules in `merging.md`.

Extras, only if the person ticks them (`references/extras.md`):

| Extra | Where Claude works | Offer when |
| --- | --- | --- |
| Deny rules in `.claude/settings.json` | on a computer | always |
| `scripts/check.sh` and a Stop hook that runs it | on a computer | the project has tests, a linter or a type checker, or gets one now |
| Review on the server: a GitHub or GitLab job reviews every request, whoever opened it | in the cloud | the remote is GitHub or GitLab |
| Missing checks: install a linter, a type checker or a test runner | both | one of them is missing and there is code to check |
| Principles: `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/SECURITY.md` | both | the project has users or several people, and none of these files |
| A speed target | both | speed matters to its users and nothing measures it |

## 2. Ask, with the list in the question

**Nothing to change** (an earlier run left its blocks and every file already follows its template):
do not ask, back up or write. Say that the project is up to date, name in one line each the extras and
tools it does not have, and stop.

Otherwise ask with AskUserQuestion, and **put the list into the text of the first question**. Claude Code
folds a message sent before a question into a short summary, so a list there is not seen. Do not send it as
a message as well. Every file has its own short line, and so does every missing tool with its install
command. No Markdown, no summary such as "5 files, 1 tool missing". The question itself comes last:

```
Files:
• AGENTS.md: new, with the project's commands and our rules
• CLAUDE.md: exists; your 4 rules stay, one line is added at the top
• docs/COORDINATOR.md: new, only for work in the cloud

Missing tools:
• ESLint, catches unused variables and wrong calls: npm install --save-dev eslint
• Sentry is used here, but Claude cannot read it: claude mcp add …

Where does Claude work on this project?
```

Ask only what is still open. First call:

1. **Where does Claude work on this project?** The answer decides what is offered next.
   - **On a computer** (first): the terminal, the desktop app, an editor. Claude reviews before each
     request on the person's own sign-in, with no token. Hooks and deny rules work.
   - **In the cloud**: a Claude Project, or jobs on GitHub or GitLab. Hooks and deny rules do not work in
     the threads of a Claude Project. A review on the server needs a token from the person.
   - **Both**.

   Leave this question out if the command came with `local` or `cloud`, or if `AGENTS.md` has a line
   `agent-current:works` from an earlier run. The word after the command wins over that line.
2. Only if some of the files exist: **Add** (recommended): the project's own rules stay, ours are added
   beside them. **Overwrite**: the listed files are replaced; settings files are still merged. **Cancel**.

On Cancel, stop without writing anything.

Second call, with what fits the place and is not there yet. If the place was known from the start, put these
into the first call:

1. Which extras to include, up to four, several can be ticked. For the review on the server say what it
   costs: a token that the person adds, and the limits of their subscription or API billing for each request.
2. Whether to write principles or a speed target, if either is worth offering.

If nothing is open at all, send the list as a message and go on.

`docs/COORDINATOR.md` is written only for **In the cloud** or **Both**, and only with a remote on github.com.

## 3. Back up

Run this with every file you are about to create or change, the extras included. If a
tool will be installed, that means the package file and its lockfile too:

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/backup.sh" AGENTS.md CLAUDE.md REVIEW.md …
```

If it fails, write nothing and tell the person why. If you later need a file that was not on the
list, back it up first with another run.

## 4. Write

Fill every `{{…}}` from what you found in the project. Leave out a line you have nothing true to say
in, and never invent a rule, a command or a risk. Two cases:

- **Nothing to run yet**: leave out the verify skill and the `## Commands` section, and say in the
  report to run this again once there is something.
- **The goal of the project is not written anywhere**: put "Not written yet" in
  `docs/COORDINATOR.md` and ask for it in the report.

Write the answer about where Claude works into `AGENTS.md`, in the line `agent-current:works`: `local`,
`cloud` or `both`. Read `references/extras.md` for the ticked extras.

## 5. Check

1. Run the commands you wrote down: the ones in `AGENTS.md`, the verify steps, `scripts/check.sh`.
2. Read the diff once for rules of the project that got lost or now say the opposite of ours.
3. Last, with every file you wrote:

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/check-result.sh" AGENTS.md CLAUDE.md REVIEW.md …
```

Fix what it reports and run it again until it passes. If there is a panel, it now says that the project
is set up, so nothing may be left to do but the report.

## 6. Report

Short, in this order:

- the files written, and what was kept from the project's own rules;
- **Blocked for real**: deny rules and the Stop hook. The review on the server comments and does not
  block a merge. Only what was installed, with the
  limits from `references/extras.md`. If nothing was, say so;
- **Only read by Claude**: everything in the Markdown files;
- **Still missing**: each tool that was recommended and not installed, in one line with its command;
- what the person does by hand: paste `docs/COORDINATOR.md` into the Claude Project's
  instructions if it was written, protect the default branch, and for the review on the server the
  commands from `references/extras.md`. Never ask for a token, read one or write one into a file: the
  person types it in their own terminal or on the site;
- **if the review on the server was added on GitHub**: the pull request that brings the review file is not
  reviewed itself, although its check turns green. The first real review comes on the next one;
- at most one recurring chore that fits this project, such as a weekly update of the docs or a look at
  flaky tests, with the `/schedule` line that sets it up. Do not set it up yourself;
- what you could not run or were not sure of;
- how to undo it: the restore command that the backup printed.

Leave the changes uncommitted unless the person asked for a commit.
