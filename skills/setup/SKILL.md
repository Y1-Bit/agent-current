---
name: setup
description: Writes a project's agent files (AGENTS.md, CLAUDE.md, REVIEW.md, coordinator instructions, pull request template, verify skill) from current practices, after a backup, merging with rules that are already there. Use when asked to set up, prepare or update a project for Claude Code or other coding agents.
license: MIT
allowed-tools: Bash(bash "${CLAUDE_SKILL_DIR}/scripts/backup.sh" *) Bash(bash "${CLAUDE_SKILL_DIR}/scripts/check-result.sh" *)
---

# Set up a project for agents

One question to the person, then backup, writing and a report. Talk to them in their language.
Write the files in the language of the project's existing instructions, or in English if there are none.

Tell the person which step you are on in one short line at the start of each: reading, backup,
writing each file, checking. A panel draws the same steps where the plugin can draw; these lines are
what everybody else sees. Read the rules with the Read tool, and create and change files with Write and
Edit, one file in each call and not all in one script, so that the person can follow the panel.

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
| `docs/COORDINATOR.md` | `templates/coordinator.md` | text to paste into a Claude Project's instructions. Projects take code only from github.com: with a GitLab remote leave this file out and say why |
| `.github/pull_request_template.md`, or `.gitlab/merge_request_templates/Default.md` | `templates/pull-request.md` | one format for every description |
| `.claude/skills/verify/SKILL.md` | `templates/verify.md` | how to show that a change works |

Read `references/merging.md` and the templates of the files above now: you need them to say what would
change. Compare each existing file with its template by the rules in `merging.md`.

Extras, only if the person ticks them (`references/extras.md`):

| Extra | Offer when |
| --- | --- |
| **Review of every pull or merge request** by Claude, on GitHub or GitLab. Needs a secret from the person | the remote is GitHub or GitLab. First in the list and recommended |
| Deny rules in `.claude/settings.json` | always |
| Missing checks: install a linter, a type checker or a test runner | one of them is missing and there is code to check |
| `scripts/check.sh` and a Stop hook that runs it | the project has tests, a linter or a type checker, or gets one now |
| Principles: `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/SECURITY.md` | the project has users or several people, and none of these files |
| A speed target | speed matters to its users and nothing measures it |

## 2. Show the list, then ask once

**Nothing to change** (an earlier run left its blocks and every file already follows its template):
do not ask, back up or write. Say that the project is up to date, name in one line each the extras and
tools it does not have, and stop.

Otherwise do two things, in this order.

**First, send the list as a message.** The person decides by it, and a summary such as "5 files, 1 tool
missing" does not replace it. Every file has its own line, and so does every missing tool with what it
catches here and its install command:

> **Files**
> - `AGENTS.md`: new, with the project's commands and our rules
> - `CLAUDE.md`: exists; your 4 rules stay, one line is added at the top
>
> **Missing tools**
> - ESLint catches unused variables and wrong calls: `npm install --save-dev eslint`
> - Sentry is used here, but Claude cannot read it: `claude mcp add …`

**Then ask** with AskUserQuestion, all questions in one call:

1. **Add** (recommended if files exist): the project's own rules stay, ours are added beside them.
   **Overwrite**: the listed files are replaced; settings files are still merged. **Cancel**.
   In a project with none of these files, offer **Write** and **Cancel**.
2. Which of the first four extras to include (several can be ticked), the review first and marked as
   recommended. Say in its description that it needs a secret that only the person can add.
3. Whether to write principles or a speed target, if either is worth offering.

Leave out the extras that are already there, and a question with nothing left in it.

On Cancel, stop without writing anything.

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

Read `references/extras.md` for the ticked extras.

## 5. Check

1. Run the commands you wrote down: the ones in `AGENTS.md`, the verify steps, `scripts/check.sh`.
2. Read the diff once for rules of the project that got lost or now say the opposite of ours.
3. Last, with every file you wrote:

```bash
bash "${CLAUDE_SKILL_DIR}/scripts/check-result.sh" AGENTS.md CLAUDE.md REVIEW.md …
```

Fix what it reports and run it again until it passes. The panel then says that the project is set up, so
nothing may be left to do but the report.

## 6. Report

Short, in this order:

- the files written, and what was kept from the project's own rules;
- **Blocked for real**: deny rules and the Stop hook. The review comments on every pull request
  and does not block a merge. Only what was installed, with the
  limits from `references/extras.md`. If nothing was, say so;
- **Only read by Claude**: everything in the Markdown files;
- **Still missing**: each tool that was recommended and not installed, in one line with its command;
- what the person does by hand: paste `docs/COORDINATOR.md` into the Claude Project's
  instructions if it was written, add the secret for the review (without it no pull request is reviewed), protect the
  default branch;
- at most one recurring chore that fits this project, such as a weekly update of the docs or a look at
  flaky tests, with the `/schedule` line that sets it up. Do not set it up yourself;
- what you could not run or were not sure of;
- how to undo it: the restore command that the backup printed.

Leave the changes uncommitted unless the person asked for a commit.
