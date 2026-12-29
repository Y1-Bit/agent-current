# Agent Current

Sets up a project for Claude Code and other coding agents. One command looks at the project, asks where you
work with Claude, backs up what is there, writes the files and says what each of them really does. The
practices come from recent articles, and each one links to its source with a date:
[practices.md](https://github.com/Y1-Bit/agent-current/blob/main/skills/setup/references/practices.md).

## Use it

Open your project in Claude Code and type one of these, or ask in your own words:

- `/agent-current:setup`: asks where Claude works on the project, then sets it up.
- `/agent-current:setup local`: for work on a computer.
- `/agent-current:setup cloud`: for work in a Claude Project. Also writes a text for its instructions.
- "Set up this project for Claude Code and keep the rules I already have."
- "Undo the setup of agent-current."

Run it again after an update of the plugin. It changes only its own part of the files, and asks nothing if
there is nothing to change.

## What it writes

Before anything is written you see the list of files and say yes or no. If some of them exist already, you
choose: **Add** keeps your rules and puts these beside them, **Overwrite** replaces the files, **Cancel**
writes nothing.

| File | What it is for |
| --- | --- |
| `AGENTS.md`, `CLAUDE.md` | the project's commands and how agents work here |
| `REVIEW.md` | risk levels and what a review looks for |
| Pull or merge request template | one format for every description |
| `docs/VERIFY.md` | how to show that a change works |
| `docs/COORDINATOR.md` | text for a Claude Project, only for work in the cloud with GitHub |

If you ask for them, it also writes down the project's principles (`docs/PRODUCT.md`, `docs/DESIGN.md`,
`docs/SECURITY.md`) or a speed target.

**These files stay.** Claude Code reads `AGENTS.md` and `CLAUDE.md` in later sessions in this project, which is
what they are for. They are ordinary Markdown in your repository: read them in the diff, edit them, or undo the
setup. Nothing is written outside the project, so other projects do not change.

## What it does not do

The plugin is text only: instructions and templates. It has no scripts, hooks or servers, and it approves no
tool for itself, so Claude Code asks you as usual. It installs nothing, changes no settings and opens no web pages.

During a setup Claude uses plain copy commands to put every file that will change into `.agent-current/backup/`
in your project. If you say yes, it runs your project's own test and lint commands once, to see that they are
written down right.

## Privacy

The plugin collects nothing, has no server and sends nothing to its author. Everything it writes stays in
your project. Claude reads the project's files as in any other session.

## What it needs

Claude Code and git.

## If something goes wrong

- **Undo everything**: ask Claude to undo the setup. It puts the copies back and deletes no file: what was
  there moves into the folder of the backup.
- **A question or a bug**: [open an issue](https://github.com/Y1-Bit/agent-current/issues).
- **A security problem**: [report it privately](https://github.com/Y1-Bit/agent-current/security/advisories/new).
