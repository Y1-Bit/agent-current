#!/usr/bin/env bash
# Claude Code runs this when Claude tries to finish. Exit 2 sends Claude back with the failures.
# After three failures in a row it lets Claude stop, so a check that cannot pass does not loop forever.
set -uo pipefail
cd "$(dirname "$0")/../.." || exit 2

session=$(sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([A-Za-z0-9_-]*\)".*/\1/p' | head -n 1)
count_file="${TMPDIR:-/tmp}/on-stop-${session:-unknown}"

if output=$(bash scripts/check.sh 2>&1); then
  rm -f "$count_file"
  exit 0
fi

count=$(($(cat "$count_file" 2>/dev/null || echo 0) + 1))
if [ "$count" -gt 3 ]; then
  rm -f "$count_file"
  echo '{"systemMessage":"scripts/check.sh still fails after 3 attempts; Claude was allowed to stop."}'
  exit 0
fi
# Without the count the cap cannot work, so do not send Claude back.
echo "$count" >"$count_file" || exit 1

# A line on stdout too: without one, Claude Code may take the script for missing.
echo "Checks failed"
{ printf '%s\n' "$output" | tail -n 80; echo "Fix the cause, then finish. Attempt $count of 3."; } >&2
exit 2
