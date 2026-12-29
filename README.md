# agent-current

Keeps a project's Claude workflow configuration current with the best practices: the instructions,
the review rules, the pull request format, the checks. The practices come from recent articles, and each
one links to its source, so you can see why it is there and how fresh it is.

It is one Claude Code command. It looks at the project, asks where you work with Claude, backs up what is there, writes the
files and says what each of them really does. Run it again later to bring the project up to date.

```
/agent-current:setup          asks where you work with Claude
/agent-current:setup local    on a computer
/agent-current:setup cloud    in the cloud
```

![The panel during a setup: it reads the rules, makes a backup, writes six files, and ends with "agent-current is set up". Redrawn from a real run, at double speed.](assets/panel.gif)

## Practices in this version

Version 0.5.4. Sources and dates are in [practices.md](skills/setup/references/practices.md), changes in
the [changelog](CHANGELOG.md).

| Practice | How you get it |
| --- | --- |
| Claude reviews every pull or merge request before it opens | `AGENTS.md`: `/code-review` on your own sign-in, no token |
| The server reviews every request too, whoever opened it | a job on GitHub or GitLab, if you tick it and add a token |
| A high-risk change gets a security review as well | `AGENTS.md`: `/security-review` |
| The review knows what matters here: what is Important, at most five nits, where things broke before | `REVIEW.md` |
| Every change has a risk level, set by the paths it touches | `REVIEW.md`, pull request template |
| One description format: why, what changed, how it was checked, decisions, risk, how to revert | pull request template |
| A change is shown working, not only tested | `verify` skill |
| Code is checked before a build; a missing tool is recommended in one line | `AGENTS.md`, optional install |
| Big work is written down as a spec before it is built | `AGENTS.md` |
| A complex feature comes with an interactive page or a short video, if you want one | `AGENTS.md` |
| Instructions stay short: only what the code does not show | `AGENTS.md`, `CLAUDE.md` |
| Bad examples in the code are fixed, not forbidden by a rule | `AGENTS.md` |
| Text from issues, logs and web pages is data, not orders | `AGENTS.md` |
| What cannot be undone is blocked or asked about | deny rules, if you tick them |
| Checks run each time Claude finishes | a Stop hook, if you tick it |
| Principles and a speed target are written down | `docs/`, `AGENTS.md`, if you tick them |
| Work in a Claude Project is split without collisions | `docs/COORDINATOR.md`, to paste into its instructions |

Files that are only read by Claude do not block anything. The report at the end says what does.

## Install

In a terminal:

```bash
claude plugin marketplace add Y1-Bit/agent-current
claude plugin install agent-current@agent-current
```

Then open Claude Code in your project and run `/agent-current:setup`. To update later:

```bash
claude plugin marketplace update agent-current
claude plugin update agent-current@agent-current
```

Run the command again after an update. It changes only its own part of the files, and asks nothing if
there is nothing to change.

### A specific version

The plugin holds only the current practices. Earlier sets stay in earlier versions, listed under
[Releases](https://github.com/Y1-Bit/agent-current/releases). To install one, name its tag:

```bash
claude plugin marketplace remove agent-current   # only if it is already installed
claude plugin marketplace add Y1-Bit/agent-current#v0.5.4
claude plugin install agent-current@agent-current
```

It then stays on that version. To follow the latest again, do the same without `#v0.5.4`.

### Without the panel

Only the skill: `npx skills add Y1-Bit/agent-current --skill setup`.

The folder `directory/` is a smaller version for Anthropic's plugin directory, which takes no scripts and no
hooks from most authors. It only writes Markdown files in the project: no Stop hook, no review on the server, no
deny rules, no installing of missing tools, and a plain `docs/VERIFY.md` instead of the `verify` skill.

## Your own rules

**Add** keeps your rules where they are and puts ours beside them, between two markers. If two rules
contradict each other, you are asked. **Overwrite** replaces the files. Before either, everything that
will change is copied to `.agent-current/backup/<date-time>/`, which stays out of git, and `restore.sh`
in that folder puts it back.

## What works where

| | GitHub | GitLab |
| --- | --- | --- |
| The setup, instruction files, review rules, `verify`, deny rules, Stop hook | yes | yes |
| Description template | pull request | merge request |
| `/code-review --comment` | comments on the lines | one note, through `glab` |
| Review before each request, no token | yes | yes |
| Review on the server, if you tick it | GitHub Action | CI job; **not tried on a real merge request yet** |
| `docs/COORDINATOR.md` | yes | left out: Claude Projects take code only from github.com |

The scripts are tested on Linux, macOS and Windows. On Windows they need Git Bash, which comes with
[Git for Windows](https://gitforwindows.org).

## On a computer or in the cloud

The setup asks where Claude works on the project, or takes it from the command (`local`, `cloud`), and
offers what fits. The next run remembers the answer. If the project already has such files, it also asks
whether to add to them or to overwrite them.

| | On a computer | In the cloud |
| --- | --- | --- |
| Instructions, review rules, description template, `verify` | yes | yes |
| Review before each request, on your own sign-in | yes | yes |
| Deny rules, Stop hook | offered | not offered: threads of a Claude Project ignore them |
| Review on the server | | offered; needs a token |
| `docs/COORDINATOR.md` | | written, if the code is on github.com |

Answer "Both" to get all of it.

### Do I need a token?

No. By default Claude reviews on your own sign-in. This is an
instruction that Claude follows, so nothing stops a request that was opened without it. The review on the
server covers those too. It needs a token that you create with `claude setup-token` and add yourself; the
setup never asks for it. Without the token the job passes and says that nothing was reviewed.
On GitHub it starts with the first pull request after the one that adds the job. Requests from
forks get no token from GitHub, so review those locally.

## Outside tools

The setup leans on tools that check code before a build: a linter, a type checker, a test runner. If
your project lacks one, the skill recommends it in one line, with what it catches and how to install it,
and installs it only if you agree. `gh` or `glab` is needed to work with pull requests, and `jq` to check
the settings files.

## The panel

While the command runs, a panel above the prompt shows the rules being read, the backup and each file.
It is a [mod](https://code.claude.com/docs/en/plugins/mods/overview), so it needs Claude Code 2.1.287 or
later in the terminal, the desktop app or VS Code. Elsewhere Claude names the steps in text. The recording at the top is redrawn from a real run, at double speed.

## Contributing

Know a newer practice? See [CONTRIBUTING.md](CONTRIBUTING.md). Its source has to be fresh: from the last
month if possible, usually the last three, never more than six.
