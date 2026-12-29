# Changelog

Each version holds one set of practices: the current one. When an article replaces a practice, the old
one leaves the templates and stays in the earlier version. Every entry says what was added, replaced
or removed, with the source.

## 0.5.4

The full plugin did not change. In the version for Anthropic's directory:

- Removed: installing missing tools, deny and ask rules in `.claude/settings.json`, looking up pages, connections
  to services, and links in the files it writes. It now writes Markdown files in the project and nothing else.
- Replaced: the `verify` skill is now a plain file, `docs/VERIFY.md`.
- Changed: nothing is written without a yes, also in an empty project, and the project's tests run only after one.
  The list of files says what Overwrite takes out.
- Fixed: the undo also takes away the empty folders that the setup made. The backup uses only options of `cp` that
  macOS has too.

## 0.5.3

- Replaced: the version for Anthropic's plugin directory is now `directory/`, not `skills/`. The directory takes
  no scripts and no pre-approved commands from an organization that is not verified, so this version is text
  only: Claude makes the backup with copy commands, and there is no Stop hook and no review on the server. The
  full plugin did not change.

## 0.5.2

- Added: `skills/` is also a plugin of its own, without the panel, for Anthropic's plugin directory. It is the
  same skill, not a copy. The directory takes hooks only from verified organizations
  ([source](https://code.claude.com/docs/en/plugins/publish#submit-to-anthropics-directory)).

## 0.5.1

- Fixed: on GitHub the review on the server stopped after its first comment on a pull request. It is now told
  to look again after each push, without repeating a finding.
- Fixed: the command it runs leaves out general security problems unless a project's rules ask for them. It is
  now told that `REVIEW.md` counts as such rules.

## 0.5.0

- Changed: the review is local by default, with no token, on GitHub and GitLab. The job on the server is an
  option that states its cost; without a token it passes and says so.
- Added: the setup asks whether Claude works on a computer, in the cloud or both, offers what fits, and
  remembers the answer for the next run. `/agent-current:setup local` and `cloud` answer it at once.
- Added: `/security-review` for a high-risk change ([source](https://code.claude.com/docs/en/commands)).
- Fixed: the list of files and missing tools is part of the question. Claude Code folds a message before a
  question into a summary, so the list was not seen.
- Fixed: the report warns that the pull request which adds the review on GitHub is not reviewed itself.
- Fixed: the panel no longer takes reading the backup script, or running the project's own one, for the
  backup, says "is set up" only at the very end, and does not tick steps that were not needed.

## 0.4.0

A trial, released together with 0.5.0. Checked against [Boris Cherny's 12 habits](https://news.sulat.com/2026/12/24/boris-cherny-claude-code-workflow/)
of 2026-12-23, as retold there.

- Added: a review job for merge requests on GitLab.
- Added: the scripts are tested on macOS and Windows too. With a GitLab remote the coordinator file is
  left out, because Claude Projects take code only from github.com.
- Added as options: principles in `docs/`, a speed target.
- Added as one-line recommendations: services that Claude cannot reach, and one recurring chore.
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
