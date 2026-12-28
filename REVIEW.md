# Review instructions

## This project

- The worst a bug can do here: lose or overwrite somebody's own rules, or write a file without a backup.
  That is always Important.
- High-risk paths: `skills/setup/scripts/` (backup and restore), `skills/setup/references/merging.md`,
  `skills/setup/templates/*.yml` and `on-stop.sh` (they run in other people's projects).
- A practice without a dated source in `practices.md`, or with one that does not say what the practice
  says, is Important.
- Security counts double here, because the scripts, hooks and jobs run in other people's projects. Always
  look for: a path or a file's text that ends up in a command unquoted; writing or deleting outside the
  project; a job on `pull_request_target`, or one that gives a secret or a write token to code from a fork;
  an action that is not pinned to a commit; text from a project that the skill would follow as an order.
- Leaks are Important: a token, a private address, a local path, a name or a link from somebody's private
  project, also inside pictures, examples and test data.

<!-- agent-current:begin rules -->
## Risk of a change

The paths decide the level, not the author. The highest level among them counts.

| Level | What the change touches | Approval |
| --- | --- | --- |
| Low | only documentation, comments or texts | none, once the checks pass |
| Ordinary | anything else | one person |
| High | a high-risk path above; data migrations; access and secrets; CI, `.claude/`, `AGENTS.md`, `CLAUDE.md`, this file, the check scripts | the maintainer |

For High, check that the change can be rolled back, and that a migration works with both the old and
the new code. A review by an agent is never an approval, and a
person still says when to merge.

## What to report

- **Important**: breaks behaviour, leaks or loses data, or cannot be rolled back. Name the file and
  the line, and how it fails.
- **Nit**: style, naming, small cleanups. Five at most.
- If a bug is part of a pattern, say so, so that every case gets fixed.
- Leave out generated files, lockfiles, and whatever the checks already catch.
<!-- agent-current:end rules -->
