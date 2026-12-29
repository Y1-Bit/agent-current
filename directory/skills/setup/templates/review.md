# Review instructions

## This project

- The worst a bug can do here: {{leak of personal data, wrong charge, lost records…}}. That is always Important.
- High-risk paths:
  - `{{path}}`: {{why}}

## Broke here before

{{Up to ten lines from reverts and fixes in the last 50 merged pull requests or commits: the area, and what to
check there. Leave the section out if the history shows none.}}

<!-- agent-current:begin rules -->
## Risk of a change

The paths decide the level, not the author. The highest level among them counts.

| Level | What the change touches | Approval |
| --- | --- | --- |
| Low | only documentation, comments or texts | none, once the checks pass |
| Ordinary | anything else | one person |
| High | a high-risk path above; data migrations; access and secrets; CI, `.claude/`, `AGENTS.md`, `CLAUDE.md`, this file, the check scripts | {{two people, or one if only one works here}} |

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
