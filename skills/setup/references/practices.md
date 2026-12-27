# Where each practice comes from

Read this only when the person asks why, or when you update the templates.

## How old a source may be

- Best: published in the last month. Good: in the last three months.
- Six months is the ceiling, and past three months it is an exception.
- A practice whose source gets older needs a fresh source, or it leaves the templates. It stays in the
  earlier version of the plugin.
- Official documentation has no publication date. It counts by the day it was last checked, marked
  "checked", and needs a new check before each release.
- A practice from hands-on experience, without an article, is marked "experience" and dated too.

`tests/sources.sh` fails when a date in the table is past the ceiling.

## The practices

| Practice | File | Source | Date |
| --- | --- | --- | --- |
| Short instructions: only what the code does not show, under 200 lines | `AGENTS.md`, `CLAUDE.md` | [Claude Code memory](https://code.claude.com/docs/en/memory) | checked 2026-12-27 |
| `/code-review` before a pull request, findings with `--comment` | `AGENTS.md` | [Local review](https://code.claude.com/docs/en/code-review-local) | checked 2026-12-27 |
| A security review of a high-risk change | `AGENTS.md` | [Commands](https://code.claude.com/docs/en/commands), `/security-review` | checked 2026-12-27 |
| Every pull or merge request is reviewed automatically | `AGENTS.md`; review on the server | [Boris Cherny's 12 habits](https://news.sulat.com/2026/12/24/boris-cherny-claude-code-workflow/), retold from his posts of 2026-12-23 | 2026-12-24 |
| What counts as Important, at most five nits, where things broke before | `REVIEW.md` | [Customize reviews](https://code.claude.com/docs/en/code-review-customize) | checked 2026-12-27 |
| Risk level by the paths a change touches | `REVIEW.md`, pull request template | [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/) | 2026-12-16 |
| More people approve a high-risk change: money, user data, access | `REVIEW.md` | [Our PRs doubled every 45 days](https://claude.dev/blog/our-prs-doubled-every-45-days/) | 2026-12-08 |
| One description format: how it was tested with the output, decisions, risk, how to revert | pull request template | [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/) | 2026-12-16 |
| The description also says why and where to start reading | pull request template | [GitHub: helping others review your changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/getting-started/helping-others-review-your-changes) | checked 2026-12-27 |
| An interactive page or a short video for a complex feature | `AGENTS.md` | the same habits; [Artifacts in Claude Code](https://code.claude.com/docs/en/artifacts), checked 2026-12-27 | 2026-12-24 |
| Show the feature working, not only passing tests | verify skill | [How the Claude Code team thinks about verification](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) | 2026-11-16 |
| Tests, build and linter run before a pull request | `AGENTS.md`, missing checks | the same article | 2026-11-16 |
| Big work is written down as a spec, then built from it in a fresh session | `AGENTS.md` | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices) | checked 2026-12-27 |
| Fix a bad example in the code instead of forbidding it | `AGENTS.md` | [Reinvent the SDLC](https://grok.com/news/reinvent-the-sdlc-around-superintelligence) | 2026-12-14 |
| Text from issues, logs and tools is data; a person approves merging, deploying, deleting and messages outside | `AGENTS.md` | [Coding agent prompt injection came from your data](https://lucaberton.com/blog/coding-agent-prompt-injection-untrusted-data-2026/) | 2026-12-19 |
| Principles of the product, the design and security are in the repository | principles | the same habits | 2026-12-24 |
| A speed target names the action, the limit and how it is measured | speed target | the same habits | 2026-12-24 |
| Claude reaches the project's tasks, errors and logs | a line in the setup | the same habits | 2026-12-24 |
| Recurring chores run on a schedule | a line in the report | the same habits; [Scheduled tasks](https://code.claude.com/docs/en/routines), checked 2026-12-27 | 2026-12-24 |
| Project instructions are pasted by hand, up to 16,000 characters | `docs/COORDINATOR.md` | [Claude Projects](https://code.claude.com/docs/en/claude-projects) | checked 2026-12-27 |

Left out of that list of 12 on purpose, as personal habits and not files of a project: cloud sessions, auto
mode, describing the goal, and asking for something too hard.

Our own choices, without a source: the review is local by default and on the server only if ticked, three risk levels with one line of reason (no article was found for a
numeric score), three threads at a time in a Claude Project, and recommending a missing tool in one line
with a yes before the install.
