# Agent Current

Sets up a project for Claude Code and other coding agents. One command looks at the project, asks where you
work with Claude, backs up what is there, writes the files and says what each of them really does. The
practices come from recent articles, and each one links to its source with a date:
[practices.md](https://github.com/Y1-Bit/agent-current/blob/main/skills/setup/references/practices.md).

## Use it

Open your project in Claude Code and type one of these, or ask in your own words:

- `/agent-current:setup`: asks where Claude works on the project, then sets it up.
- `/agent-current:setup local`: for work on a computer. Offers deny rules and a Stop hook that runs your checks.
- `/agent-current:setup cloud`: for work in the cloud. Offers a review job on GitHub or GitLab.
- "Set up this project for Claude Code and keep the rules I already have."

Run it again after an update of the plugin. It changes only its own part of the files, and asks nothing if
there is nothing to change.

## What it writes

Before anything is written you see the list of files. If some of them exist already, you choose: **Add**
keeps your rules and puts these beside them, **Overwrite** replaces the files, **Cancel** writes nothing.

| File | What it is for |
| --- | --- |
| `AGENTS.md`, `CLAUDE.md` | the project's commands and how agents work here |
| `REVIEW.md` | risk levels and what a review looks for |
| Pull or merge request template | one format for every description |
| `.claude/skills/verify/SKILL.md` | how to show that a change works |
| `docs/COORDINATOR.md` | text for a Claude Project, only for work in the cloud with GitHub |

These are written or installed only if you tick them:

- deny and ask rules in `.claude/settings.json`, which make Claude stricter and allow nothing new;
- `scripts/check.sh` and a Stop hook in your project that runs it each time Claude finishes;
- a review job for GitHub Actions or GitLab CI;
- a missing linter, type checker or test runner, with your package manager;
- short documents with principles, and a speed target.

## What it runs

- `backup.sh` copies every file that will change to `.agent-current/backup/` in your project and writes a
  `restore.sh` there, which undoes the setup.
- `check-result.sh` looks for mistakes in the files that were written.
- The commands of your own project that it wrote down, such as its tests, to see that they work.

The skill may run its two scripts without asking each time. Everything else goes through Claude Code's
usual permissions. The plugin itself contains no hooks and no servers.

## Privacy

The plugin collects nothing, has no server and sends nothing to its author. Everything it writes stays in
your project. Claude reads the project's files as in any other session. Claude may open a tool's own page to
find its install command, and a tool that you agree to install is downloaded by your package manager.

The review job, if you tick it, runs in your own GitHub or GitLab and sends each change to Claude with a
token that you create and add yourself. The setup never asks for the token, reads it or stores it.

## What it needs

Claude Code and git. On Windows the scripts need Git Bash, which comes with
[Git for Windows](https://gitforwindows.org). `jq` is used to check settings files if it is installed.

## If something goes wrong

- **Undo everything**: run the `restore.sh` command that the setup printed at the end.
- **A question or a bug**: [open an issue](https://github.com/Y1-Bit/agent-current/issues).
- **A security problem**: [report it privately](https://github.com/Y1-Bit/agent-current/security/advisories/new).

The same skill with a panel that draws the progress is in the
[repository](https://github.com/Y1-Bit/agent-current). To install that one from Claude Code:

```
/plugin install agent-current --marketplace Y1-Bit/agent-current
```

If you have both, Claude Code uses that one.
