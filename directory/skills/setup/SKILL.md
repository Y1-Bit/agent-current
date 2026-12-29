---
name: setup
description: Writes a project's agent files (AGENTS.md, CLAUDE.md, REVIEW.md, coordinator instructions, pull request template, verify skill) from current practices, after a backup, merging with rules that are already there. Use when asked to set up, prepare or update a project for Claude Code or other coding agents.
argument-hint: "[local | cloud]"
license: MIT
---

# Set up a project for agents

A short choice by the person, then backup, writing and a report. Talk to them in their language.
Write the files in the language of the project's existing instructions, or in English if there are none.

Tell the person which step you are on in one short line at the start of each: reading, backup,
writing each file, checking. Create and change files with Write and Edit, one file in each call, so that
the person can follow and approve each one. If they ask to undo an earlier setup, go to "Undo" below.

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
| `AGENTS.md` | `templates/project-rules.md` | how agents work here |
| `CLAUDE.md` | the one line `@AGENTS.md` | brings `AGENTS.md` into Claude Code |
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
• ESLint, catches unused variables and wrong calls: <the install command from its page>
• Sentry is used here, but Claude cannot read it: <the page that says how to connect it>

Where does Claude work on this project?
```

Ask only what is still open. First call:

1. **Where does Claude work on this project?** The answer decides what is offered next.
   - **On a computer** (first): the terminal, the desktop app, an editor. Claude reviews before each
     request on the person's own sign-in. Deny rules work.
   - **In the cloud**: a Claude Project. Deny rules do not work in its threads.
   - **Both**.

   Leave this question out if the command came with `local` or `cloud`, or if `AGENTS.md` has a line
   `agent-current:works` from an earlier run. The word after the command wins over that line.
2. Only if some of the files exist: **Add** (recommended): the project's own rules stay, ours are added
   beside them. **Overwrite**: the listed files are replaced; settings files are still merged. **Cancel**.

On Cancel, stop without writing anything.

Second call, with what fits the place and is not there yet. If the place was known from the start, put these
into the first call:

1. Which extras to include, up to four, several can be ticked.
2. Whether to write principles or a speed target, if either is worth offering.

If nothing is open at all, send the list as a message and go on.

`docs/COORDINATOR.md` is written only for **In the cloud** or **Both**, and only with a remote on github.com.

## 3. Back up

Before the first change, copy every file you are about to create or change, the extras included. If a tool
will be installed, that means the package file and its lockfile too. Work inside the project only, with
plain copy commands that the person can read and approve:

1. Make a new folder `.agent-current/backup/<date-time>/`. Never write into one that exists.
2. Put a `.gitignore` with the single line `*` into `.agent-current/backup/`, so that copies stay out of git.
3. Copy each file that exists into `files/` in the new folder, under its path in the project: first make the
   folder for it, then `cp -pP`, which keeps the rights of the file and copies a symbolic link as a link. Use
   no option that only one system has, such as `--parents`.
4. Compare each copy with the original.
5. Write `files.md` in the new folder: which files were copied, which files and folders did not exist before,
   and, if a tool will be installed, its name and whether the folder of installed packages was there.

If a step fails, change nothing in the project and tell the person why. If you later need a file that was
not on the list, copy it into the folder of this same run before you change it, and add it to `files.md`.
Never copy a file again that `files.md` already names: the first copy is the one from before the setup.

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

1. Run the commands you wrote down: the ones in `AGENTS.md` and the verify steps.
2. Read the diff once for rules of the project that got lost or now say the opposite of ours.
3. Read every file you wrote and fix what is wrong:
   - it is not empty, and no `{{…}}` of the template is left;
   - `AGENTS.md` and `REVIEW.md` have one `agent-current:begin rules` and one `agent-current:end rules` each,
     and `AGENTS.md` has one line `agent-current:works`;
   - `CLAUDE.md` has the line `@AGENTS.md` once, or none if one of the two is a link to the other;
   - the pull request template has no section twice;
   - `.claude/settings.json` is valid JSON with no rule twice, and every rule from before is still there.

## 6. Report

Short, in this order:

- the files written, and what was kept from the project's own rules;
- **Blocked for real**: deny rules, if they were added, with the limits from `references/extras.md`. If
  nothing was, say so;
- **Only read by Claude**: everything in the Markdown files;
- **Still missing**: each tool that was recommended and not installed, in one line with its command;
- what the person does by hand: paste `docs/COORDINATOR.md` into the Claude Project's instructions if it
  was written, and protect the default branch;
- at most one recurring chore that fits this project, such as a weekly update of the docs or a look at
  flaky tests, with the `/schedule` line that sets it up. Do not set it up yourself;
- what you could not run or were not sure of;
- how to undo it: the folder of the backup, and that they can ask to undo the setup.

Leave the changes uncommitted unless the person asked for a commit.

## Undo

When the person asks to undo a setup, take the newest folder in `.agent-current/backup/`, or the one they
name. Read its `files.md`, say what will come back and what will go, and wait for a yes. Then:

1. Make a new folder `replaced-<date-time>/` inside it. Never write into one that exists.
2. Move the present version of each file that `files.md` names into it, so that nothing is lost.
3. Copy the files from `files/` back to their places. A file that did not exist before the setup only moves.

4. Remove the folders that `files.md` names as new, the innermost first, and only while they are empty. A folder
   with anything in it stays.
5. If a tool was installed, its packages are still there. Offer to run the project's own install command, which
   brings them in line with the restored lockfile. If the folder of packages was new, offer to move it into
   `replaced-<date-time>/` instead.

Touch nothing else. If there is no `files.md`, the full version of the plugin made this backup: show the person its
`restore` script and let them decide.
