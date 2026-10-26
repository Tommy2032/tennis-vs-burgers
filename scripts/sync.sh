#!/usr/bin/env bash
# Safe sync with the remote: fetch, pull --rebase only when it is safe, show status.
# Never resolves conflicts, never stashes, never force-pushes.
# Usage (from anywhere inside the repo): ./scripts/sync.sh

set -u

warn() { printf '\033[33m!! %s\033[0m\n' "$*"; }
fail() { printf '\033[31mXX %s\033[0m\n' "$*"; exit 1; }
info() { printf '\033[36m-- %s\033[0m\n' "$*"; }

root=$(git rev-parse --show-toplevel 2>/dev/null) || fail "Not inside a git repository."
cd "$root" || exit 1

git_dir=$(git rev-parse --git-dir)
if [ -d "$git_dir/rebase-merge" ] || [ -d "$git_dir/rebase-apply" ]; then
  fail "A rebase is in progress. Finish it (git rebase --continue) or abort it (git rebase --abort) first."
fi
[ -f "$git_dir/MERGE_HEAD" ] && fail "A merge is in progress. Finish or abort it (git merge --abort) first."

branch=$(git rev-parse --abbrev-ref HEAD)
info "Branch: $branch"

info "git fetch --prune"
git fetch --prune || fail "git fetch failed (network or auth). Nothing was changed."

if [ -n "$(git status --porcelain)" ]; then
  warn "Working tree has uncommitted changes. Not pulling - commit them first (or ask what to do):"
  git status --short
  exit 1
fi

if ! upstream=$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>/dev/null); then
  warn "Branch '$branch' has no upstream. Publish it with: git push -u origin $branch"
  git status --short --branch
  exit 0
fi

read -r ahead behind < <(git rev-list --left-right --count "HEAD...$upstream")
info "Ahead of $upstream: $ahead, behind: $behind"

if [ "$behind" -gt 0 ]; then
  [ "$ahead" -gt 0 ] && warn "Local and remote have both moved; rebasing local commits on top of the remote."
  if ! git pull --rebase; then
    echo
    warn "pull --rebase stopped (most likely a conflict). Nothing was resolved automatically."
    git status
    echo
    warn "Resolve the files, then: git add <file> && git rebase --continue"
    warn "Or go back to the state before the pull: git rebase --abort"
    exit 1
  fi
fi

echo
git status --short --branch
ahead=$(git rev-list --count "$upstream..HEAD")
if [ "$ahead" -gt 0 ]; then
  warn "$ahead local commit(s) not pushed yet. Run: git push"
else
  info "Up to date."
fi
