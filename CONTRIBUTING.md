# Contributing

## Propose a practice

Open an issue with the "Propose a practice" form, or a pull request. A practice gets in if:

1. **Its source is fresh.** Published in the last month if possible, usually the last three. Six months is
   the ceiling, as an exception. Official documentation counts by the day you checked it. Hands-on
   experience is accepted without an article and is marked "experience": say what you did, how often, and
   what it changed.
2. **You opened the source yourself** and it says what the practice says. A retelling is marked as one.
3. **It belongs to a project**, not to one person's habits: it can be written into a file, a check or a job.
4. **It keeps the set small.** Say which practice it replaces, or why it needs a line of its own. The
   plugin holds only the current set; what is replaced stays in the earlier versions.

In the pull request, change together:

- the template or the extra in `skills/setup/`, and its counterpart in `directory/`;
- its row in `skills/setup/references/practices.md`, with the link and the date;
- the table "Practices in this version" in `README.md`;
- `CHANGELOG.md`: added, replaced or removed.

## Work on the code

```bash
bash tests/scripts.sh     # backup, restore, the check of the result
bash tests/on-stop.sh     # the Stop hook
bash tests/sources.sh     # no source is past six months
bash tests/directory.sh   # the version for Anthropic's directory is text only and up to date
claude plugin test        # the panel
claude plugin validate .
claude plugin validate ./directory --profile directory --strict    # the one for Anthropic's directory
```

To try your copy in a project: `claude --plugin-dir /path/to/agent-current`, then `/agent-current:setup`.
Use a project you can throw away.

The scripts have to run on macOS with its old bash 3.2 and in Git Bash on Windows.

Branch from `main` and open a pull request to `main`. It needs the check `check` to pass, and the
maintainer merges it.

## Release, for the maintainer

1. Raise `version` in `.claude-plugin/plugin.json` and in `directory/.claude-plugin/plugin.json`; without that
   nobody gets the update. A changed set of practices raises the second number, a fix the third.
2. Put the same number into the README, and the changes into `CHANGELOG.md`.
3. Open every source marked "checked" again and update its date.
4. Tag the commit `v<version>` and make a GitHub Release from the tag.
