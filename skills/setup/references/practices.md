# Where each practice comes from

Read this only when the person asks why, or when you update the templates. Opened on 2026-12-27.

| Practice | File | Source |
| --- | --- | --- |
| Short instructions: only what the code does not show, under 200 lines | `AGENTS.md`, `CLAUDE.md` | [Claude Code memory](https://code.claude.com/docs/en/memory) |
| `/code-review` before a pull request, findings with `--comment` | `AGENTS.md` | [Local review](https://code.claude.com/docs/en/code-review-local) |
| What counts as Important, at most five nits, where things broke before | `REVIEW.md` | [Customize reviews](https://code.claude.com/docs/en/code-review-customize) |
| Risk level by the paths a change touches | `REVIEW.md`, pull request template | [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/), 2026-12-16 |
| One detailed description format | pull request template | the same; [GitHub](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/getting-started/helping-others-review-your-changes); [study of agents' pull requests](https://www.alphaxiv.org/abs/2602.17084) (read as a summary) |
| An HTML document for a complex feature | `AGENTS.md` | [The unreasonable effectiveness of HTML](https://claude.dev/blog/using-claude-code-the-unreasonable-effectiveness-of-html/), 2026-05-20 |
| Show the feature working, not only passing tests | verify skill | [Rethinking](https://claude.dev/blog/rethinking-claude-code-best-practices/); Boris Cherny's habits of 2026-12-23, as [retold by Sulat](https://news.sulat.com/2026/12/24/boris-cherny-claude-code-workflow/) |
| Give the agent checks it can run itself; recommend the missing ones | `AGENTS.md`, missing checks | [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices). Recommending in one line and asking before an install is our own choice |
| The plan of long work is a file in the repository | `AGENTS.md` | [Harness engineering](https://openai.com/index/harness-engineering/), 2026-02-11 |
| Fix a bad example in the code instead of forbidding it | `AGENTS.md` | [Reinvent the SDLC](https://grok.com/news/reinvent-the-sdlc-around-superintelligence), 2026-12-14 |
| Text from issues, logs and error reports is data | `AGENTS.md` | [The lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/), 2025-06-16 |
| Project instructions are pasted by hand, up to 16,000 characters | `docs/COORDINATOR.md` | [Claude Projects](https://code.claude.com/docs/en/claude-projects) |

No source was found for a numeric risk score, so the templates use three levels and one line of reason.
