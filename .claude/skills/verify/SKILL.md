---
name: verify
description: Runs agent-current on a scratch project and shows that a change works for a user. Use after a change and before a pull request.
---

# Show that a change works

With a throwaway project only, never with a real one.

1. Checks: `bash tests/scripts.sh && bash tests/on-stop.sh`, then `claude plugin validate .` and
   `claude plugin test`.
2. Test data: `dir=$(mktemp -d) && cd "$dir" && git init -q && printf 'Always use tabs.\n' > CLAUDE.md`, and a
   small `package.json` with a `test` script.
3. Start: `claude --plugin-dir <this repository>` in that folder, in a terminal, and type
   `/agent-current:setup local`. It is ready when the panel appears above the prompt.
4. Look at the changed part: the list before the question, the question, the backup, each file in the panel,
   the report. Then `git diff` and the printed restore command.
5. Clean up: `rm -rf "$dir"`.

Then try to break it: run the command a second time (it must change nothing and ask nothing), cancel at the
question, type an unknown word after the command, start with broken JSON in `.claude/settings.json`.

In a cloud session the panel does not run, and a live run may not be possible. Then do step 1 without
`claude plugin test`, which runs in CI, and say in the pull request that the live run is missing.
