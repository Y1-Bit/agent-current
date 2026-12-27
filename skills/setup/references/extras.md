# Extras

These are the parts that block something. None of them runs in the cloud threads of a Claude Project,
except the Action, which runs on GitHub.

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

**Limits to report.** The hook sends Claude back three times in a row, then lets it stop and says so.

## Review of every pull request in GitHub Actions

Copy `templates/claude-review.yml` to `.github/workflows/claude-review.yml`. The person then:

1. installs the [Claude GitHub App](https://github.com/apps/claude) on the repository;
2. adds one secret: `CLAUDE_CODE_OAUTH_TOKEN` (from `claude setup-token`, uses the subscription) or
   `ANTHROPIC_API_KEY` (paid by use; then change the line in the workflow).

**Limits to report.** The review comments; it does not stop a merge. Pull requests from forks get no
secret, so they are not reviewed. On GitLab this workflow does not run.

## Linters

Not installed here. `setup-guardrails` in
[Y1-Bit/agent-skills](https://github.com/Y1-Bit/agent-skills) does that.
