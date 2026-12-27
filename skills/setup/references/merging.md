# Merging with what is already there

## Blocks

In `AGENTS.md` and `REVIEW.md` our text sits between two markers. Claude Code hides such comments
from Claude, so they cost nothing:

```
<!-- agent-current:begin rules -->
<!-- agent-current:end rules -->
```

Everything outside the markers belongs to the project.

## Add

1. Keep every rule of the project, in its words and its place. Put our block after them.
2. If a rule of ours is already there in other words, anywhere the agent reads it (`AGENTS.md`,
   `CLAUDE.md`, `.claude/rules/`), leave ours out.
3. If a rule of ours contradicts the project's, collect all such pairs and ask about them in one
   question, showing both sentences. Until there is an answer, the project's rule stands.
4. If the project already has commands or a description of itself, do not write that section again.

## Overwrite

Write the file from the template. Facts of the project that the template asks for, such as commands
and risky folders, still come from the project. Settings files are merged in both modes.

## Run again

1. If the markers are there, change only what is between them. Never add a second block.
2. Compare the block with the template. A line the person has added or changed there is their
   decision: keep it. Add only rules that are new in the template, and take out a rule of ours that
   the template no longer has.
3. A file without markers that already follows the template (the coordinator file, the pull request
   template, the verify skill): add missing sections only.
4. If nothing differs, do not write the file. Say that it is up to date.
5. The line `agent-current:works` keeps where Claude works on this project. It is an answer of the person:
   use it, and change it only when they ask or type `local` or `cloud` after the command. If a block has no such line, ask once and add it.
6. Text that was fitted to the project, such as a filled-in command or a rule the person chose instead of
   ours, is not a difference.

## `CLAUDE.md` and `AGENTS.md`

- **Neither, or only `AGENTS.md`**: write both. `CLAUDE.md` holds the line `@AGENTS.md`. Once a
  `CLAUDE.md` exists, Claude Code stops reading `AGENTS.md` by itself, so the line is required.
- **Only `CLAUDE.md`**, in Add: leave its rules where they are. Create `AGENTS.md` with our block and
  put `@AGENTS.md` at the top of `CLAUDE.md`.
- **One is a symbolic link to the other**: leave the link. Write once, to the real file, and leave
  out the line `@AGENTS.md`, or the file would include itself.
- Together they stay under 200 lines. If the project's own text is longer, say so in the report and
  suggest `/doctor`; do not shorten it yourself.

## JSON and YAML

Add entries to `permissions` and `hooks` and leave out ones that are already there. Keep every other
key. If the file is not valid JSON to begin with, stop and show the person where.
