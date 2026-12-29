---
name: setup
description: Writes a project's working agreements for coding agents as Markdown files (AGENTS.md, CLAUDE.md, REVIEW.md, a pull request template, a guide for checking a change), after a backup, merging with rules that are already there. Use only when the person asks to set up, prepare or update a project for Claude Code or other coding agents, or to undo such a setup.
argument-hint: "[local | cloud]"
license: MIT
---

# Set up a project for agents

A short choice by the person, then backup, writing and a report. Talk to them in their language.
Write the files in the language of the project's existing instructions, or in English if there are none.

Limits of this skill: it writes Markdown files inside the project, and copies of what was there before. It
installs nothing, changes no settings, opens no web pages and sends nothing anywhere. The person sees the list of
files and says yes before any of them is written.

Tell the person which step you are on in one short line at the start of each: reading, backup,
writing each file, checking. Create and change files with Write and Edit, one file in each call, so that
the person can follow and approve each one. If they ask to undo an earlier setup, go to "Undo" below.

Typed after the command: "$ARGUMENTS". `local` or `cloud` answers where Claude works on this project, so
do not ask that. If it is empty, use the saved answer or ask (step 2). If it is anything else, say that it
is unknown and ask.

## 1. Look

Change nothing yet. Work from the root of the repository. Find:

- the languages, and the exact commands to install, start, test, lint and check types;
- which checks are missing, only to name them in the report: a linter, a type checker (where the language has one), tests;
- the default branch, and whether the remote is GitHub or GitLab (none: use GitHub's paths);
- every file from the table below that already exists, and also `.claude/rules/`, `CLAUDE.local.md`,
  a `verify` skill of the project and pull request templates under other names;
- whether `docs/PRODUCT.md`, `docs/DESIGN.md` and `docs/SECURITY.md` exist;
- whether `CLAUDE.md` or `AGENTS.md` is a symbolic link to the other;
- blocks from an earlier run: `agent-current:begin`.

| File | Template | What it is for |
| --- | --- | --- |
| `AGENTS.md` | `templates/project-rules.md` | how agents work here |
| `CLAUDE.md` | the one line `@AGENTS.md` | brings `AGENTS.md` into Claude Code |
| `REVIEW.md` | `templates/review.md` | risk levels and what a review looks for |
| `docs/VERIFY.md` | `templates/verify.md` | how to show that a change works. Leave it out if the project has a `verify` skill, and name that skill wherever a template says `docs/VERIFY.md` |
| `.github/pull_request_template.md`, or `.gitlab/merge_request_templates/Default.md` | `templates/pull-request.md` | one format for every description |
| `docs/COORDINATOR.md` | `templates/coordinator.md` | text that the person can paste into a Claude Project's instructions. Only for work in the cloud with a remote on github.com |

Read `references/merging.md` and the templates of the files above now: you need them to say what would
change. Compare each existing file with its template by the rules in `merging.md`.

## 2. Ask, with the list in the question

**Nothing to change** (an earlier run left its blocks and every file already follows its template):
do not ask, back up or write. Say that the project is up to date and stop.

Otherwise ask with AskUserQuestion, and **put the list into the text of the first question**: a list in a
message before it is easily missed. Every file has its own short line. No Markdown, no summary such as
"5 files". For a file that exists, say what each choice does to it: what Add puts in, and what of the
project's own text Overwrite takes out. The question itself comes last:

```
Files:
• AGENTS.md: new, with the project's commands and our rules
• CLAUDE.md: exists. Add: your 4 rules stay, one line comes at the top. Overwrite: your 4 rules go
• docs/COORDINATOR.md: new, only for work in the cloud

Where does Claude work on this project?
```

Ask only what is still open:

1. **Where does Claude work on this project?** **On a computer** (first), **In the cloud** (a Claude Project),
   **Both**, or **Cancel**. Leave this question out if the command came with `local` or `cloud`, or if `AGENTS.md`
   has a line `agent-current:works` from an earlier run. The word after the command wins over that line.
2. If some of the files exist: **Add** (recommended): the project's own rules stay, ours are added
   beside them. **Overwrite**: the listed files are replaced. **Cancel**.
3. If the project has users or several people, whether to write down its principles or a speed target too (see
   "Principles and a speed target" below). Offer only the files that do not exist yet, and name them.

If neither 1 nor 2 is open, ask **Write these files?** with **Write** and **Cancel**. Never write without a yes.
On Cancel, stop without writing anything.

## 3. Back up

Before the first change, copy every file you are about to create or change. Work inside the project only, with
plain copy commands that the person can read and approve:

1. Make a new folder `.agent-current/backup/<date-time>/`. Never write into one that exists.
2. Put a `.gitignore` with the single line `*` into `.agent-current/backup/`, so that copies stay out of git.
3. Copy each file that exists into `files/` in the new folder, under its path in the project: first make the
   folder for it, then `cp -pP`, which keeps the rights of the file and copies a symbolic link as a link. Use
   no option that only one system has, such as `--parents`.
4. Compare each copy with the original.
5. Write `files.md` in the new folder: which files were copied, and which files and folders did not exist before.

If a step fails, change nothing in the project and tell the person why. If you later need a file that was
not on the list, show it to the person first, copy it into the folder of this same run before you change it,
and add it to `files.md`. Never copy a file again that `files.md` already names: the first copy is the one from
before the setup.

## 4. Write

Fill every `{{…}}` from what you found in the project. Leave out a line you have nothing true to say
in, and never invent a rule, a command or a risk. Two cases:

- **Nothing to run yet**: leave out `docs/VERIFY.md`, the words that name it in the other files, and the
  `## Commands` section, and say in the report to run this again once there is something.
- **The goal of the project is not written anywhere**: put "Not written yet" in
  `docs/COORDINATOR.md` and ask for it in the report.

Write the answer about where Claude works into `AGENTS.md`, in the line `agent-current:works`: `local`,
`cloud` or `both`.

## Principles and a speed target

Only if the person chose them.

- **Principles** let an agent decide without asking: who the product is for and what it does not do
  (`docs/PRODUCT.md`), how it looks, behaves and is built (`docs/DESIGN.md`), what must never leak and who
  may do what (`docs/SECURITY.md`). Ask two or three questions a file and write down only the answers, under a
  page each. Leave a file out if they have nothing for it. Name the files in `AGENTS.md` under "Good to know".
- **A speed target** is one line in `AGENTS.md` under "Good to know": the action, the limit and how it is
  measured, such as "search answers in 200 ms, by the search benchmark". Without a way to measure it, leave it out.

## 5. Check

1. Ask whether to run the project's test and lint commands once, to see that they are written down right. Run
   no other command of the project: nothing that installs, starts, publishes or deploys.
2. Read the diff once for rules of the project that got lost or now say the opposite of ours.
3. Read every file you wrote and fix what is wrong:
   - it is not empty, and no `{{…}}` of the template is left;
   - `AGENTS.md` and `REVIEW.md` have one `agent-current:begin rules` and one `agent-current:end rules` each,
     and `AGENTS.md` has one line `agent-current:works`;
   - `CLAUDE.md` has the line `@AGENTS.md` once, or none if one of the two is a link to the other;
   - the pull request template has no section twice.

## 6. Report

Short, in this order:

- the files written, and what was kept from the project's own rules;
- that they are texts which agents read: they block nothing by themselves;
- **Missing checks**: name the kind that the project lacks, such as a linter, and what it would catch. Do not
  install it;
- what the person does by hand: paste `docs/COORDINATOR.md` into the Claude Project's instructions if it
  was written, and protect the default branch;
- what you could not run or were not sure of;
- how to undo it: the folder of the backup, and that they can ask to undo the setup.

Leave the changes uncommitted unless the person asked for a commit.

## Undo

When the person asks to undo a setup, take the newest folder in `.agent-current/backup/`, or the one they
name. Read its `files.md`, say what will come back and what will go, and wait for a yes. Then:

1. Make a new folder `replaced-<date-time>/` inside it. Never write into one that exists.
2. Move the present version of each file that `files.md` names into it, so that nothing is lost.
3. Copy the files from `files/` back to their places with `cp -pP`, as in the backup, making the folder first if
   it is gone. A file that did not exist before the setup only moves.
4. Remove the folders that `files.md` names as new, the innermost first, and only while they are empty. A folder
   with anything in it stays.

Touch nothing else. If the folder has no `files.md`, this skill did not make it: say so and change nothing.
