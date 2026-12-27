#!/usr/bin/env bash
# Every practice has a dated source, and none is past six months.
# Usage: sources.sh [today, as YYYY-MM-DD]
set -euo pipefail
file=$(cd "$(dirname "$0")/.." && pwd)/skills/setup/references/practices.md
today=${1:-$(date +%F)}

awk -F'|' -v today="$today" '
  # Days since a fixed point, close enough to compare dates.
  function days(date,   part) { split(date, part, "-"); return part[1] * 365.25 + part[2] * 30.44 + part[3] }
  /^\| / && !/^\| Practice / && !/^\| --- / {
    rows++
    if (!match($5, /[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]/)) { print "FAILED  no date:" $2; bad++; next }
    date = substr($5, RSTART, RLENGTH)
    age = days(today) - days(date)
    if (age > 183) { print "FAILED  past six months, " date ":" $2; bad++ }
    else if (age > 92) print "NOTE    past three months, " date ":" $2
  }
  END {
    if (!rows) { print "FAILED  no practices found"; exit 1 }
    if (bad) exit 1
    print "OK      " rows " practices have a source within six months"
  }
' "$file"
