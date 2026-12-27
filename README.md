# agent-current

Keeps a project's Claude workflow configuration current with the best practices: the instructions,
the review rules, the pull request format, the checks. The practices come from published articles, and
each one links to its source, so you can see why it is there and how fresh it is.

It is one Claude Code command. It looks at the project, asks once, backs up what is there, writes the
files and says what each of them really does. Run it again later to bring the project up to date.

```
/agent-current:setup
```

## Install

In a terminal:

```bash
claude plugin marketplace add Y1-Bit/agent-current
claude plugin install agent-current@agent-current
```

Then open Claude Code in your project and run the command. To update later:
`claude plugin marketplace update agent-current && claude plugin update agent-current@agent-current`.
Run the command again after an update: it changes only its own part of the files.

### A specific version

The plugin holds only the current practices. Earlier sets stay in earlier versions, which are listed
under [Releases](https://github.com/Y1-Bit/agent-current/releases) and in the
[changelog](CHANGELOG.md). To install one, name its tag:

```bash
claude plugin marketplace remove agent-current   # only if it is already installed
claude plugin marketplace add Y1-Bit/agent-current#v0.1.0
claude plugin install agent-current@agent-current
```

It then stays on that version. To follow the latest again, do the same without `#v0.1.0`.

### Without the panel

Only the skill: `npx skills add Y1-Bit/agent-current`.

## What it writes

| File | What it is for |
| --- | --- |
| `AGENTS.md`, `CLAUDE.md` | how agents work here; `CLAUDE.md` only includes `AGENTS.md` |
| `REVIEW.md` | risk levels by the paths a change touches, and what a review looks for |
| `docs/COORDINATOR.md` | text to paste into a Claude Project's instructions |
| Pull or merge request template | why, what changed, how it was checked, decisions, risk, how to revert |
| `.claude/skills/verify/` | how to run this project and show that a change works |

If you tick them: missing checks (a linter, a type checker, tests), deny rules, a check script with a
Stop hook, and a review of every pull request in GitHub Actions. The Markdown files are only read by Claude, and the report at
the end says which is which.

## Where the practices come from

From recent articles and official documentation, listed with their dates in
[practices.md](skills/setup/references/practices.md). Recent means the last month if possible, usually
the last three; six months is the ceiling. A practice whose source gets older is given a fresh one or
leaves the set, and a test fails until that is done. Official documentation counts by the day it was last
checked. A practice from hands-on experience is welcome
too, and is labelled as experience there. So far there are none.

## Outside tools

The setup leans on tools that check code before a build: a linter, a type checker, a test runner. If
your project lacks one, the skill recommends it in one line, with what it catches and how to install it,
and installs it only if you agree. `AGENTS.md` asks agents to do the same later. `gh` or `glab` is needed
to work with pull requests, and `jq` to check the settings files.

## Your own rules

**Add** keeps your rules where they are and puts ours beside them, between two markers. If two rules
contradict each other, you are asked. **Overwrite** replaces the files. Before either, everything that
will change is copied to `.agent-current/backup/<date-time>/`, which stays out of git, and
`restore.sh` in that folder puts it back.

## The panel

While the command runs, a panel above the prompt shows the rules being read, the backup and each file.
It is a [mod](https://code.claude.com/docs/en/plugins/mods/overview), so it needs Claude Code 2.1.287
or later in the terminal, the desktop app or VS Code. Elsewhere Claude names the steps in text.

## Development

```bash
bash tests/scripts.sh     # backup, restore, the check of the result
bash tests/on-stop.sh     # the Stop hook
bash tests/sources.sh     # no source is past six months
claude plugin test        # the panel
claude plugin validate .
```

Templates are in `skills/setup/templates/`. When a practice changes, update the template and its row
in `practices.md` together.

To release: raise `version` in `.claude-plugin/plugin.json` (without that nobody gets the update), add
the changes to `CHANGELOG.md`, tag the commit `v<version>` and make a GitHub Release from the tag. A
changed set of practices raises the second number, a fix the third.
