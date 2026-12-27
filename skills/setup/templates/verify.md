---
name: verify
description: Runs {{project name}} and shows that a change works for a user. Use after a change and before a pull request.
---

# Show that a change works

From a fresh clone, without a screen, with test data only.

1. Install: `{{…}}`
2. Start: `{{…}}`. It is ready when {{the sign: a line in the log, an answer on a port}}.
3. Test data: `{{…}}`
4. Reach the changed part: {{address, command or call, and test sign-in if there is one}}.
5. Stop and clean up: `{{…}}`

Go through the changed part as a user would, then try to break it: empty input, wrong input, the same
action twice. Report the output or a screenshot, and what you did not check.
