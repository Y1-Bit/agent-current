#!/usr/bin/env bash
# The fast checks a change must pass. The Stop hook and CI run this same script.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1

failed=()
out=$(mktemp) || exit 1
trap 'rm -f "$out"' EXIT

# Prints a step's output only when it fails, so the agent reads only what to fix.
step() {
  local name=$1; shift
  if "$@" >"$out" 2>&1; then echo "OK      $name"; return; fi
  failed+=("$name")
  echo "FAILED  $name"
  cat "$out"
  echo "To run this step alone: $*"
}

# Replace these with the repository's own commands:
# step "lint"  npm run lint
# step "types" npm run typecheck
# step "tests" npm test
step "configured" false

if [ ${#failed[@]} -gt 0 ]; then echo "Failed: ${failed[*]}"; exit 1; fi
echo "All checks passed"
