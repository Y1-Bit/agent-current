#!/usr/bin/env bash
# backup.sh, its restore script and check-result.sh, in a scratch project.
set -euo pipefail
scripts=$(cd "$(dirname "$0")/../skills/setup/scripts" && pwd)
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
cd "$dir"
# On Windows, ln -s makes a copy unless it is told to make real links.
export MSYS=winsymlinks:nativestrict

die() { echo "FAILED $1"; exit 1; }
passes() { local name=$1; shift; "$@" >out 2>&1 || { cat out; die "$name"; }; echo "OK     $name"; }
fails() { local name=$1; shift; if "$@" >out 2>&1; then cat out; die "$name"; fi; echo "OK     $name"; }
backup() { bash "$scripts/backup.sh" "$@"; }
check() { bash "$scripts/check-result.sh" "$@"; }

# Backup and restore
printf 'my rules\n' >AGENTS.md
ln -s AGENTS.md CLAUDE.md
mkdir -p "docs/a b"
printf 'spaces\n' >"docs/a b/c.md"
passes "backs up files, a link and a path with spaces" backup AGENTS.md CLAUDE.md "docs/a b/c.md" REVIEW.md .github/x.md .claude/skills/verify/SKILL.md .claude/other/y.md
grep -q '^new     REVIEW.md$' out || die "a missing file is noted as new"
restore=$(sed -n 's/^To undo everything: bash //p' out)
printf 'changed\n' >AGENTS.md
rm CLAUDE.md && printf 'a file now\n' >CLAUDE.md
printf 'x\n' >"docs/a b/c.md"
printf 'ours\n' >REVIEW.md
mkdir -p .github .claude/skills/verify .claude/other
touch .github/x.md .claude/skills/verify/SKILL.md .claude/other/y.md .claude/other/theirs.md
passes "restores" bash "$restore"
[ "$(cat AGENTS.md)" = "my rules" ] || die "the text is back"
[ "$(readlink CLAUDE.md)" = AGENTS.md ] || die "the link is back"
[ "$(cat "docs/a b/c.md")" = spaces ] || die "the path with spaces is back"
[ ! -e REVIEW.md ] || die "the new file is gone"
[ ! -e .github ] && [ ! -e .claude/skills ] || die "empty folders are gone"
[ -e .claude/other/theirs.md ] || die "a folder with other files stays"
[ "$(cat .agent-current/backup/*/replaced-*/REVIEW.md)" = ours ] || die "what was replaced is kept"
passes "a second backup gets its own folder" backup AGENTS.md
[ "$(find .agent-current/backup -mindepth 1 -maxdepth 1 -type d | wc -l)" -eq 2 ] || die "two backups"
git init -q . && [ -z "$(git status --porcelain .agent-current)" ] || die "copies stay out of git"
fails "refuses a path outside the project" backup ../x
fails "refuses an absolute path" backup /etc/hosts
fails "refuses a folder" backup docs
fails "refuses an empty list" backup

# The check
rm CLAUDE.md
rules() { printf '# P\n<!-- agent-current:begin rules -->\n<!-- agent-current:works %s -->\nr\n<!-- agent-current:end rules -->\n' "$1" >AGENTS.md; }
rules somewhere
fails "an unknown place where Claude works" check AGENTS.md
rules cloud
passes "work in the cloud" check AGENTS.md
rules local
printf '@AGENTS.md\n' >CLAUDE.md
passes "good files pass" check AGENTS.md CLAUDE.md
printf '@AGENTS.md\n' >>CLAUDE.md
fails "the include line twice" check CLAUDE.md
printf '<!-- agent-current:begin rules -->\nr\n<!-- agent-current:end rules -->\n' >>AGENTS.md
fails "a second block of rules" check AGENTS.md
printf 'Test: `{{…}}`\n' >verify.md
fails "a gap left in a template" check verify.md
printf 'x: ${{ github.ref }}\n' >w.yml
passes "an expression of GitHub Actions is not a gap" check w.yml
printf '{"permissions":{"deny":["a","a"]}}' >s.json
fails "a rule twice in the settings" check s.json
printf '{"hooks":{}}' >s.json
passes "settings without rules" check s.json
printf '{' >s.json
fails "broken JSON" check s.json
fails "a file that was not written" check nothing.md
rm CLAUDE.md && ln -s AGENTS.md CLAUDE.md
printf '@AGENTS.md\n' >>AGENTS.md
fails "a linked file that includes itself" check CLAUDE.md

# The command: only local and cloud, and the text after it reaches the skill
skill="$scripts/../SKILL.md"
grep -qx 'argument-hint: "\[local | cloud\]"' "$skill" || die "the hint of the command"
grep -qF '"$ARGUMENTS"' "$skill" || die "the word after the command reaches the skill"
echo "OK     the command takes local or cloud"

# This repository uses its own setup
cmp -s "$scripts/../templates/claude-review.yml" "$scripts/../../../.github/workflows/claude-review.yml" || die "our review job is the template"
(cd "$scripts/../../.." && bash "$scripts/check-result.sh" AGENTS.md CLAUDE.md REVIEW.md docs/COORDINATOR.md .claude/skills/verify/SKILL.md .github/pull_request_template.md >"$dir/out") || { cat out; die "our own files pass the check"; }
echo "OK     our own files are the ones the setup writes"

# skills/ is a plugin of its own, for Anthropic's directory
root="$scripts/../../.."
version() { sed -n 's/^ *"version": "\(.*\)",*$/\1/p' "$1/.claude-plugin/plugin.json"; }
[ -n "$(version "$root")" ] && [ "$(version "$root")" = "$(version "$root/skills")" ] || die "both plugins have one version"
cmp -s "$root/LICENSE" "$root/skills/LICENSE" || die "both plugins have one license"
[ -z "$(find "$root/skills" -type l)" ] || die "no links in the directory's plugin"
for part in hooks .mcp.json .lsp.json bin; do
  [ ! -e "$root/skills/$part" ] || die "the directory's plugin has no $part"
done
echo "OK     the plugin for the directory matches this one"
