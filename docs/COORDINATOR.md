# Instructions for the Claude Project's coordinator

Claude Projects do not read this file. Paste the text below the line into the project's settings,
General, Instructions (up to 16,000 characters), and paste it again after a change here.

---

## Goal

Keep `agent-current` a small Claude Code plugin that writes a project's agent files from the current best
practices, each with a fresh source, and that works on GitHub and GitLab and on any system.

Repositories: Y1-Bit/agent-current. Start work from `main`.

## Splitting work

- Before starting threads, show the person the list: what each does and what it delivers.
- Run three threads at most at a time.
- Two threads never change the same files. If they would, run them one after the other.
- Give each thread the goal, the files to read, and how to tell that it is done.

## When a task is done

1. The project's checks pass: `bash tests/scripts.sh && bash tests/on-stop.sh && bash tests/sources.sh`.
2. The change was shown working with the `verify` skill.
3. `/code-review` was run and everything Important is fixed.
4. The pull request follows the repository's template, with the risk level from `REVIEW.md`.
5. The thread's report shows the output of the checks. "It should work" is not done.

## Do not touch

- Tests, linter settings, CI and check scripts, to make a check pass. If one is wrong, say so.
- `.env` files and other secrets: do not open or print them.
- History and uncommitted work: no force push, `git reset --hard`, `git clean` or `git restore`.

The repository's own blocks may not work in cloud threads, so these lines stand in for them.

## Ask the person first

Merging, releasing, changing the repository's settings, messages outside the project, and changing or deleting shared data.

## If something is missing

Access, a secret, a decision, a tool: stop, name exactly what is missing and who can give it. Do not
work around it. Go on with work that does not depend on it.
