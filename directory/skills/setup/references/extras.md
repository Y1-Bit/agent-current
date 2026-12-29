# Extras

Offered only as ticks. Deny rules work on a computer. Cloud threads of a Claude Project ignore them
([why](https://code.claude.com/docs/en/claude-projects)), so do not offer them for work in the cloud only.

## Deny rules

The test for a rule: if Claude gets this wrong once, can it be taken back? Show the person the rules that you
are about to add, then merge them into `.claude/settings.json`. Add only `deny` and `ask` rules, never `allow`:

```json
{
  "permissions": {
    "deny": [
      "Read(.env)",
      "Read(.env.local)",
      "Bash(git * --hard*)",
      "Bash(git push --force *)",
      "Bash(git push -f *)",
      "Bash(git checkout -- *)",
      "Bash(git restore *)",
      "Bash(git clean *)",
      "Bash(git stash drop *)",
      "Bash(git stash clear *)"
    ],
    "ask": [
      "Bash(gh pr merge *)",
      "Bash(glab mr merge *)"
    ]
  }
}
```

Fit it to the project: a `Read` rule for each secret file that git ignores, by name, without opening
it (`.env.*` would also hide `.env.example`), and an `ask` rule for each command that publishes,
deploys or deletes shared data here.

**Limits to report.** A Bash rule matches the text of the command, so a script that does the same gets past
it, and a `Read` rule does not stop a shell that loads the file. Branch protection, and access that the
agent does not have, are what hold.

## Missing checks

The review and the verify skill lean on outside tools: without a linter, a type checker or tests, nothing
but reading finds a mistake before the build. Recommend at most one tool of each kind, the one that fits
what the project already uses. Usual choices, if it uses none:

| Language | Linter and formatter | Types | Tests |
| --- | --- | --- | --- |
| JavaScript, TypeScript | ESLint or Biome | the TypeScript compiler | Vitest, or Node's own test runner |
| Python | Ruff | mypy or Pyright | pytest |
| Go | golangci-lint | the compiler | Go's own test command |
| Rust | Clippy | the compiler | Cargo's own test command |

Take the install command from the tool's own page, not from memory. If the person ticked this extra:

1. Show the command, then install the tool as a development dependency with the project's package manager.
   A program for the whole computer, such as `gh` or `jq`, needs a separate yes.
2. Start with the tool's recommended rules. Add a stricter rule later, when a mistake repeats.
3. Run it. If the old code fails, do not fix or silence it unasked: show how many findings there are and
   ask whether to fix them now or to check only changed files.
4. Put its command into `AGENTS.md`.

**Limits to report.** An installed tool blocks nothing until CI runs it.

## Principles

They let an agent decide without asking: who the product is for and what it does not do
(`docs/PRODUCT.md`), how it looks, behaves and is built (`docs/DESIGN.md`), what must never leak and who
may do what (`docs/SECURITY.md`). Ask the person two or three questions a file and write down only the
answers, under a page each. Never invent a principle; leave a file out if they have nothing for it. Name
the files in `AGENTS.md` under "Good to know", with when to read each.

## A speed target

Ask for the action, the limit and how it is measured, such as "search answers in 200 ms, by the search
benchmark". Write that one line into `AGENTS.md` under "Good to know" and add the measurement as a
step of the verify skill. Without a way to measure it, leave it out.

## Connections

Not installed here, only recommended in one line each, like a missing linter. Look for services in the
code, the readme and the CI files: an issue tracker, error reports, logs. For each one that Claude cannot
reach, name it, what it would give, and the page of the service that says how to connect it to Claude. Prefer
read-only access, and never write a key into a file.
