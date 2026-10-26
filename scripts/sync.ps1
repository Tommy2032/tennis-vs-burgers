# Safe sync with the remote: fetch, pull --rebase only when it is safe, show status.
# Never resolves conflicts, never stashes, never force-pushes.
# Usage (from anywhere inside the repo):
#   powershell -ExecutionPolicy Bypass -File scripts\sync.ps1

$ErrorActionPreference = 'Continue'

function Warn($msg) { Write-Host "!! $msg" -ForegroundColor Yellow }
function Fail($msg) { Write-Host "XX $msg" -ForegroundColor Red; exit 1 }
function Info($msg) { Write-Host "-- $msg" -ForegroundColor Cyan }

$root = git rev-parse --show-toplevel 2>$null
if (-not $root) { Fail 'Not inside a git repository.' }
Set-Location $root

$gitDir = git rev-parse --git-dir
if ((Test-Path "$gitDir/rebase-merge") -or (Test-Path "$gitDir/rebase-apply")) { Fail 'A rebase is in progress. Finish it (git rebase --continue) or abort it (git rebase --abort) first.' }
if (Test-Path "$gitDir/MERGE_HEAD") { Fail 'A merge is in progress. Finish or abort it (git merge --abort) first.' }

$branch = git rev-parse --abbrev-ref HEAD
Info "Branch: $branch"

Info 'git fetch --prune'
git fetch --prune
if ($LASTEXITCODE -ne 0) { Fail 'git fetch failed (network or auth). Nothing was changed.' }

$dirty = git status --porcelain
if ($dirty) {
    Warn 'Working tree has uncommitted changes. Not pulling - commit them first (or ask what to do):'
    git status --short
    exit 1
}

$upstream = git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>$null
if (-not $upstream) {
    Warn "Branch '$branch' has no upstream. Publish it with: git push -u origin $branch"
    git status --short --branch
    exit 0
}

$counts = (git rev-list --left-right --count "HEAD...$upstream") -split '\s+'
$ahead = [int]$counts[0]; $behind = [int]$counts[1]
Info "Ahead of ${upstream}: $ahead, behind: $behind"

if ($behind -gt 0) {
    if ($ahead -gt 0) { Warn 'Local and remote have both moved; rebasing local commits on top of the remote.' }
    git pull --rebase
    if ($LASTEXITCODE -ne 0) {
        Write-Host ''
        Warn 'pull --rebase stopped (most likely a conflict). Nothing was resolved automatically.'
        git status
        Write-Host ''
        Warn 'Resolve the files, then: git add <file>; git rebase --continue'
        Warn 'Or go back to the state before the pull: git rebase --abort'
        exit 1
    }
}

Write-Host ''
git status --short --branch
$ahead = [int](git rev-list --count "$upstream..HEAD")
if ($ahead -gt 0) { Warn "$ahead local commit(s) not pushed yet. Run: git push" }
else { Info 'Up to date.' }
