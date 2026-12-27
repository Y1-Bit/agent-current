# Changelog

Each version holds one set of practices: the current one. When an article replaces a practice, the old
one leaves the templates and stays in the earlier version. Every entry says what was added, replaced
or removed, with the source.

## 0.4.0

Checked against [Boris Cherny's 12 habits](https://news.sulat.com/2026/12/24/boris-cherny-claude-code-workflow/)
of 2026-12-23, as retold there.

- Added: a review job for merge requests on GitLab.
- Changed: the review is local by default, with no token, on GitHub and GitLab. The job on the server is an
  option that states its cost; without a token it passes and says so.
- Added: the setup asks whether Claude works on a computer, in the cloud or both, offers what fits, and
  remembers the answer for the next run. `/agent-current:setup local` and `cloud` answer it at once.
- Added: `/security-review` for a high-risk change ([source](https://code.claude.com/docs/en/commands)).
- Added: the scripts are tested on macOS and Windows too. With a GitLab remote the coordinator file is
  left out, because Claude Projects take code only from github.com.
- Added as options: principles in `docs/`, a speed target.
- Added as one-line recommendations: services that Claude cannot reach, and one recurring chore.
- Fixed: the question waits until the list of files and missing tools was shown; the panel no longer takes
  reading the backup script for running it, and says "is set up" only at the very end.
- Changed: for a complex feature, a short video is offered as well as an interactive page.

## 0.3.0

Sources are now at most six months old, and a test checks it.

- Replaced: the plan of long work in a file. It is now a spec, written with the person before the work
  and built from in a fresh session
  ([source](https://code.claude.com/docs/en/best-practices)).
- Replaced: an HTML file for complex features. It is now an interactive page, published as an artifact, or
  an HTML file where artifacts are not available ([source](https://code.claude.com/docs/en/artifacts)).
- Fresh sources for: text from outside as data; showing that a change works; checks before a build; the
  pull request format. Removed four sources from before the ceiling.
- Fixed after the first live trial: the panel follows files and rules whichever tool reads or writes
  them; the list of files and missing tools comes before the question; a second run with nothing to change
  does not ask; restoring removes the folders that the setup made.

## 0.2.0

- Added: check the code with the linter, the type checker and the tests before a build, and recommend a
  missing tool in one line ([source](https://code.claude.com/docs/en/best-practices)).
- Added as an option: install the missing checks, only after a yes.

## 0.1.0

The first set, for a trial. All sources are in
[practices.md](skills/setup/references/practices.md).

- Added: short instruction files; `/code-review` before a pull request; review rules with at most five
  nits; risk level by path; one pull request format; an HTML document for complex features; showing
  that a change works; plans of long work in the repository; fixing bad examples in the code; text from
  outside as data; instructions for a Claude Project's coordinator.
- Added as options: deny rules, a check script with a Stop hook, review in GitHub Actions.
