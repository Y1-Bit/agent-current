# agent-current

A Claude Code plugin: one skill (`skills/setup/`) that writes a project's agent files, and a mod
(`hooks/`) that draws its progress.

## Commands

- Test: `bash tests/scripts.sh && bash tests/on-stop.sh && bash tests/sources.sh`
- Test the panel: `claude plugin test`
- Validate: `claude plugin validate .`

## Good to know

- `CONTRIBUTING.md` says when a practice gets in and which four places change together.
- A source older than six months is not allowed. Open a source before you cite it.
- The scripts run in bash 3.2 and in Git Bash: no `declare -A`, `mapfile`, `readlink -f` or GNU-only flags.
- `$` can be passed only to functions declared at the top of `hooks/register.js`; validation fails otherwise.
- The panel shows only what really happened. Do not add steps that are not tied to an event.
- The files in `skills/setup/templates/` are what other projects get. Text about this repository does not
  belong there.

Merging, releasing and changing the repository's settings need the maintainer's word.
