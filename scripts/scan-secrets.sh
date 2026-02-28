#!/usr/bin/env bash
set -euo pipefail

PATTERN='(ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|Bearer[[:space:]]+[A-Za-z0-9._-]{24,})'

TARGETS=(src tests scripts examples)

if rg -n --hidden --glob '!node_modules/**' --glob '!.git/**' --glob '!dist/**' -e "$PATTERN" "${TARGETS[@]}"; then
  echo "Potential secrets detected. Remove or replace them with fixtures."
  exit 1
fi

echo "No hardcoded secrets detected."
