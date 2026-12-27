#!/usr/bin/env bash
# The Stop hook and the starter check script, in a scratch folder.
set -euo pipefail
assets=$(cd "$(dirname "$0")/../skills/setup/templates" && pwd)
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
export TMPDIR="$dir"
mkdir -p "$dir/scripts" "$dir/.claude/hooks"
cp "$assets/on-stop.sh" "$dir/.claude/hooks/"

expect() { # name, expected exit code
  local code=0
  echo '{"session_id":"abc-1"}' | bash "$dir/.claude/hooks/on-stop.sh" >"$dir/out" 2>"$dir/err" || code=$?
  [ "$code" = "$2" ] || { echo "FAILED $1: exit $code, expected $2"; cat "$dir/out" "$dir/err"; exit 1; }
  echo "OK     $1"
}

expect "a missing check script sends Claude back" 2
cp "$assets/check.sh" "$dir/scripts/"
expect "the starter script fails until it is filled in" 2
expect "third failure sends Claude back" 2
expect "fourth failure lets Claude stop" 0
grep -q systemMessage "$dir/out"
expect "the count starts again" 2
grep -q "Attempt 1 of 3" "$dir/err"
sed -i.bak 's/^step "configured" false/step "configured" true/' "$dir/scripts/check.sh"
expect "passing checks let Claude stop" 0
