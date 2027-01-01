#!/usr/bin/env bash
set -euo pipefail

if [ "$CIRCLE_BRANCH" = "main" ]; then
  exit 1
fi

git fetch --quiet origin main
files=$(git diff --name-only --no-renames FETCH_HEAD...HEAD)

echo "Changed files:"
echo "$files"

[ -n "$files" ] && ! grep --quiet --invert-match --extended-regexp '^docs/|\.md$|^\.all-contributorsrc$' <<< "$files"
