# Changelog

Each version holds one set of practices: the current one. When an article replaces a practice, the old
one leaves the templates and stays in the earlier version. Every entry says what was added, replaced
or removed, with the source.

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
