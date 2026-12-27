#!/usr/bin/env bash
# Copies files to .agent-current/backup/<date-time>/ before the skill changes them.
# Usage, from the root of the project: backup.sh <file>...   Files that do not exist yet are noted,
# so that the restore script can take them away again.
set -euo pipefail

[ $# -gt 0 ] || { echo "Name the files to back up." >&2; exit 2; }
for path in "$@"; do
  case "/$path/" in
    //* | */../*) echo "Not a path inside the project: $path" >&2; exit 2 ;;
  esac
  if [ -d "$path" ] && [ ! -L "$path" ]; then echo "A folder, name its files: $path" >&2; exit 2; fi
done

root=.agent-current/backup
mkdir -p "$root"
echo '*' >"$root/.gitignore" # copies stay out of git
stamp=$(date +%Y-%m-%d-%H%M%S)
dir=$root/$stamp
n=2
until mkdir "$dir" 2>/dev/null; do
  [ "$n" -le 50 ] || { echo "Cannot create $dir" >&2; exit 1; }
  dir=$root/$stamp-$n
  n=$((n + 1))
done

mkdir "$dir/files"
: >"$dir/new-files.txt"
for path in "$@"; do
  if [ -e "$path" ] || [ -L "$path" ]; then
    mkdir -p "$dir/files/$(dirname "$path")"
    cp -pP "$path" "$dir/files/$path"
    # A link is copied as a link. Anything else must be the same byte for byte.
    [ -L "$path" ] || cmp -s "$path" "$dir/files/$path" || { echo "The copy of $path differs" >&2; exit 1; }
    if [ -L "$path" ]; then echo "copied  $path (a link to $(readlink "$path"))"; else echo "copied  $path"; fi
  else
    printf '%s\n' "$path" >>"$dir/new-files.txt"
    folder=$(dirname "$path")
    while [ "$folder" != . ] && [ ! -e "$folder" ]; do
      printf '%s\n' "$folder" >>"$dir/folders.tmp"
      folder=$(dirname "$folder")
    done
    echo "new     $path"
  fi
done

# In reverse order a folder comes after the ones inside it.
touch "$dir/folders.tmp"
sort -ru "$dir/folders.tmp" >"$dir/new-folders.txt"
rm "$dir/folders.tmp"

cat >"$dir/restore.sh" <<'RESTORE'
#!/usr/bin/env bash
# Puts the project's files back as they were before the setup. What is there now is not deleted:
# it moves to replaced-<date-time>/ beside this script.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$here/../../.."
replaced=$here/replaced-$(date +%Y-%m-%d-%H%M%S)

set_aside() {
  if [ -e "$1" ] || [ -L "$1" ]; then
    mkdir -p "$replaced/$(dirname "$1")"
    mv "$1" "$replaced/$1"
  fi
}

while IFS= read -r path; do
  set_aside "$path"
  echo "removed   $path"
done <"$here/new-files.txt"

# Folders that the setup made. One with other files in it stays.
while IFS= read -r folder; do
  rmdir "$folder" 2>/dev/null || true
done <"$here/new-folders.txt"

(cd "$here/files" && find . ! -type d) | while IFS= read -r path; do
  path=${path#./}
  set_aside "$path"
  mkdir -p "$(dirname "$path")"
  cp -pP "$here/files/$path" "$path"
  echo "restored  $path"
done
RESTORE

# Git Bash on Windows prints /c/work, which only it understands; pwd -W gives C:/work.
echo "Project: $(pwd -W 2>/dev/null || pwd)"
echo "Backup: $dir"
echo "To undo everything: bash $dir/restore.sh"
