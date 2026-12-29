#!/usr/bin/env bash
# directory/, the plugin for Anthropic's directory: what its portal refuses from an organization that is not
# verified is not there, and it holds the same rules as the full plugin.
set -euo pipefail
cd "$(dirname "$0")/.."
bad=0
problem() { echo "FAILED  $1"; bad=1; }
# Lines in directory/ that match, or nothing.
found() { grep -rnIE "$1" directory || true; }

while IFS= read -r path; do
  case "$path" in
    directory/LICENSE | *.md | *.png | directory/.claude-plugin/plugin.json) ;;
    *) problem "$path: only Markdown, the manifest, the license and the icon may be here" ;;
  esac
  case "$(basename "$path" | tr '[:upper:]' '[:lower:]')" in
    agents.md | claude.md | claude.local.md) problem "$path: a file with this name is refused, name it otherwise" ;;
  esac
  [ "$(head -c 2 "$path" | tr -d '\0')" != '#!' ] || problem "$path: a script"
done < <(find directory ! -type d)
[ -z "$(find directory -type l)" ] || problem "a symbolic link"

refuse() { local lines; lines=$(found "$2"); [ -z "$lines" ] || problem "$1:
$lines"; }
refuse "a tool approved in advance" '^allowed-?[tT]ools:'
refuse "a token or a key" 'setup-token|API_KEY|_TOKEN|secrets\.'
refuse "a command that downloads and runs" '(curl|wget|npx|bunx|uvx)[[:space:]]|\|[[:space:]]*(ba)?sh([[:space:]]|$)'
refuse "a script of the full plugin" 'CLAUDE_SKILL_DIR|CLAUDE_PLUGIN_ROOT|[a-z-]+\.sh([^a-z]|$)'
refuse "a line that Claude Code runs by itself" '!`'
refuse "a file attached by an @ before a dot" '(^|[^`])@\.'
# The directory's policy review refused 0.5.3 without naming a line. These are the likely reasons.
refuse "a settings file or a skill for Claude Code" '\.claude/(settings|skills)|permissions'
refuse "an install command" 'install command|package manager|(npm|pnpm|yarn|pip|brew|cargo|gem) (install|add|i)([^a-z]|$)|/plugin|plugin (install|marketplace)'
lines=$(grep -rnE 'https?://' directory/skills || true)
[ -z "$lines" ] || problem "a web address in the skill, which Claude could open for instructions:
$lines"

same() { cmp -s "skills/setup/$1" "directory/skills/setup/$2" || problem "directory/skills/setup/$2: not the same as skills/setup/$1, copy it"; }
for name in review pull-request; do same "templates/$name.md" "templates/$name.md"; done
# The other texts are shorter here, but the rules for agents have to be the same ones.
rules() { grep -oE '^- \*\*[^*]+\*\*' "$1"; }
[ "$(rules skills/setup/templates/agents.md)" = "$(rules directory/skills/setup/templates/project-rules.md)" ] ||
  problem "project-rules.md: not the same rules as skills/setup/templates/agents.md"
cmp -s LICENSE directory/LICENSE || problem "directory/LICENSE: not the same as LICENSE"

version() { sed -n 's/^ *"version": "\(.*\)",*$/\1/p' "$1/.claude-plugin/plugin.json"; }
if [ -z "$(version .)" ] || [ "$(version .)" != "$(version directory)" ]; then problem "the two plugins have different versions"; fi

# Every file that the skill names is there.
for path in $(grep -ohE '(templates|references)/[a-z-]+\.md' directory/skills/setup/SKILL.md | sort -u); do
  [ -f "directory/skills/setup/$path" ] || problem "SKILL.md names $path, which is not there"
done

[ "$bad" = 0 ] || exit 1
echo "OK      the plugin for the directory is text only and up to date"
