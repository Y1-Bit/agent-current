#!/usr/bin/env bash
# Looks at the files the skill wrote for mistakes that are easy to make when merging.
# Usage, from the root of the project: check-result.sh <file>...
set -uo pipefail

[ $# -gt 0 ] || { echo "Name the files to check." >&2; exit 2; }
problems=0
problem() { echo "PROBLEM  $1"; problems=$((problems + 1)); }
count() { grep -cF -- "$1" "$2" || true; }

for path in "$@"; do
  before=$problems
  if [ ! -f "$path" ]; then problem "$path: not written"; continue; fi
  [ -s "$path" ] || problem "$path: empty"

  # GitHub Actions uses ${{ }} itself, so only a {{ without the $ is a gap left in a template.
  if grep -nE '(^|[^$]){{' "$path" >/dev/null; then
    problem "$path: a {{…}} from the template is not filled in, line $(grep -nE '(^|[^$]){{' "$path" | head -n 1 | cut -d: -f1)"
  fi

  case "$path" in
    AGENTS.md | REVIEW.md)
      begin=$(count 'agent-current:begin rules' "$path")
      end=$(count 'agent-current:end rules' "$path")
      [ "$begin" = 1 ] && [ "$end" = 1 ] || problem "$path: expected one block of rules, found $begin begin and $end end markers"
      if [ "$path" = AGENTS.md ]; then
        works=$(grep -cE '<!-- agent-current:works (local|cloud|both) -->' "$path" || true)
        [ "$works" = 1 ] || problem "$path: expected one line agent-current:works with local, cloud or both"
      fi
      ;;
    CLAUDE.md)
      if [ -L CLAUDE.md ] || { [ -L AGENTS.md ] && [ "$(readlink AGENTS.md)" = CLAUDE.md ]; }; then
        grep -qx '@AGENTS.md' "$path" && problem "$path: it is the same file as AGENTS.md and includes itself"
      else
        lines=$(grep -cx '@AGENTS.md' "$path" || true)
        [ "$lines" = 1 ] || problem "$path: expected the line @AGENTS.md once, found it $lines times"
      fi
      ;;
    *pull_request_template.md | *merge_request_templates/*)
      twice=$(grep '^## ' "$path" | sort | uniq -d | head -n 1)
      [ -z "$twice" ] || problem "$path: the section \"$twice\" is there twice"
      ;;
    *.json)
      if command -v jq >/dev/null; then
        if ! jq empty "$path" 2>/dev/null; then
          problem "$path: not valid JSON"
        else
          twice=$(jq -r '[.permissions? // {} | (.deny, .ask, .allow) // [] | group_by(.)[] | select(length > 1)[0]] | first // empty' "$path")
          [ -z "$twice" ] || problem "$path: the rule $twice is there twice"
        fi
      else
        echo "SKIPPED  $path: jq is not installed, so the JSON was not checked"
      fi
      ;;
    *.sh)
      bash -n "$path" 2>/dev/null || problem "$path: does not parse as a shell script"
      ;;
  esac
  [ "$problems" != "$before" ] || echo "OK       $path"
done

if [ -f AGENTS.md ] && [ -f CLAUDE.md ] && [ ! -L AGENTS.md ] && [ ! -L CLAUDE.md ]; then
  total=$(cat AGENTS.md CLAUDE.md | wc -l | tr -d ' ')
  [ "$total" -le 200 ] || echo "NOTE     AGENTS.md and CLAUDE.md have $total lines together; under 200 works better"
fi

[ "$problems" = 0 ] || { echo "Problems: $problems"; exit 1; }
echo "All files are fine"
