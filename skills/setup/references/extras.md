# Extras

These are the parts that check or block something. Deny rules and the Stop hook do not work in the cloud
threads of a Claude Project. The review runs on GitHub or GitLab.

## Deny rules

The test for a rule: if Claude gets this wrong once, can it be taken back? Merge into
`.claude/settings.json`:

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

**Limits to report.** A Bash rule matches the text of the command, so a script or `sh -c '…'` gets
past it, and a `Read` rule does not stop `source .env`. Branch protection, and credentials the agent
does not have, are what hold.

## Missing checks

The review, the Stop hook and the verify skill lean on outside tools: without a linter, a type checker
or tests, nothing but reading finds a mistake before the build. Recommend at most one tool of each
kind, the one that fits what the project already uses. Usual choices, if it uses none:

| Language | Linter and formatter | Types | Tests |
| --- | --- | --- | --- |
| JavaScript, TypeScript | ESLint or Biome | `tsc --noEmit` | Vitest, or `node --test` |
| Python | Ruff | mypy or Pyright | pytest |
| Go | golangci-lint | the compiler: `go vet ./...` | `go test ./...` |
| Rust | Clippy | the compiler: `cargo check` | `cargo test` |

Take the install command from the tool's own page, not from memory. If the person ticked this extra:

1. Install the tool as a development dependency with the project's package manager. A program for the
   whole computer, such as `gh` or `jq`, needs a separate yes: show its command.
2. Start with the tool's recommended rules. Add a stricter rule later, when a mistake repeats.
3. Run it. If the old code fails, do not fix or silence it unasked: show how many findings there are and
   ask whether to fix them now or to check only changed files.
4. Put its command into `AGENTS.md` and `scripts/check.sh`.

Rules for the architecture and for one project's own mistakes are a separate job: `setup-guardrails` in
[Y1-Bit/agent-skills](https://github.com/Y1-Bit/agent-skills).

**Limits to report.** An installed tool blocks nothing until the Stop hook or CI runs it.

## `scripts/check.sh` and the Stop hook

1. If one command already runs the checks (`make check`, `npm run check`), have `scripts/check.sh`
   call it. Otherwise start from `templates/check.sh` and put in the project's own commands. Keep it
   under two minutes; slower tests go to CI.
2. Run it. If something fails already, show the person and ask whether to fix it first or leave
   that step out for now. Do not hide it.
3. Copy `templates/on-stop.sh` to `.claude/hooks/on-stop.sh` and merge into `.claude/settings.json`:

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "bash",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/on-stop.sh"],
            "timeout": 300
          }
        ]
      }
    ]
  }
}
```

4. Add to `permissions.ask`, so that checks are not loosened unseen: `Edit(/scripts/check.sh)`,
   `Edit(/.claude/hooks/**)`, `Edit(/.claude/settings.json)`. Do this last.
5. Prove it: make a check fail, run
   `echo '{"session_id":"try"}' | bash .claude/hooks/on-stop.sh`, see exit code 2, undo the change.

**Limits to report.** The hook sends Claude back three times in a row, then lets it stop and says so. On
Windows it needs Git Bash as `bash` in the PATH.

## Review of every pull or merge request

The line about `/code-review` in `AGENTS.md` is only read by Claude. This runs on the server for every
request, whoever opened it. Say plainly that it does nothing until the person adds the secret.

**GitHub.** Copy `templates/claude-review.yml` to `.github/workflows/claude-review.yml`. The person then:

1. installs the [Claude GitHub App](https://github.com/apps/claude) on the repository;
2. adds one secret: `CLAUDE_CODE_OAUTH_TOKEN` (from `claude setup-token`, uses the subscription) or
   `ANTHROPIC_API_KEY` (paid by use; then change the line in the workflow).

On a Team or Enterprise plan, [Code Review](https://code.claude.com/docs/en/code-review) does the same
without a workflow: name it and let the person choose one of the two.

**GitLab.** Copy `templates/claude-review.gitlab.yml` to `.gitlab/claude-review.yml` and add it to
`.gitlab-ci.yml`, next to includes that are already there:

```yaml
include:
  - local: .gitlab/claude-review.yml
```

If the project lists its own `stages` without `test`, add `stage:` to the job. The person then adds two
CI/CD variables, masked and not protected: `CLAUDE_CODE_OAUTH_TOKEN` (or `ANTHROPIC_API_KEY`), and
`GITLAB_TOKEN`, a project access token with the scope `api`. Tell them that this job follows the docs of
Claude Code and GitLab but was not tried on a real merge request, so the first one is the test.

**Limits to report.** The review comments; it does not stop a merge. Requests from forks get no secret,
so they are not reviewed. Anybody who may push a branch can change the workflow and reach the secret, so
this fits repositories where those people are trusted. Each review uses the subscription or the API key.

## Principles

They let an agent decide without asking: who the product is for and what it does not do
(`docs/PRODUCT.md`), how it looks, behaves and is built (`docs/DESIGN.md`), what must never leak and who
may do what (`docs/SECURITY.md`). Ask the person two or three questions a file and write down only the
answers, under a page each. Never invent a principle; leave a file out if they have nothing for it. Name
the files in `AGENTS.md` under "Good to know", with when to read each.

## A speed target

Ask for the action, the limit and how it is measured, such as "search answers in 200 ms, by
`npm run bench`". Write that one line into `AGENTS.md` under "Good to know" and add the measurement as a
step of the verify skill. Without a way to measure it, leave it out.

## Connections

Not installed here, only recommended in one line each, like a missing linter. Look for services in the
code, the readme and the CI files: an issue tracker, error reports, logs. For each one that Claude cannot
reach, name it, what it would give, and how to connect it: a connector in the person's Claude account if
there is one, otherwise `claude mcp add` with the address from the service's own page. Prefer read-only
access, and never write a token into a file.
