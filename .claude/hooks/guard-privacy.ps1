# PreToolUse guard for Bash/PowerShell.
# The repo is public, so this blocks (exit 2):
#  - any command that reaches into JobAgent's private/ or data/ folders, and
#  - `git commit` / `git push` when the changes about to be committed or pushed, or the
#    command itself, contain an email address (other than @jonathanjansson.dev or a
#    noreply address), a phone number, or a term from .claude/private-terms.txt
#    (gitignored; holds the real personal details).
# This file must never contain real personal details itself.
$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [Text.Encoding]::UTF8
$payload = [Console]::In.ReadToEnd() | ConvertFrom-Json
$cmd = [string]$payload.tool_input.command

function Block($msg) { [Console]::Error.WriteLine("Blocked by guard-privacy: $msg"); exit 2 }

# JobAgent's private data never comes near this repo.
if ($cmd -match '(?i)jobagent[\\/]+(private|data)\b') {
    Block "the command touches JobAgent's private/ or data/ folder. Nothing from there goes on the site; use made-up data."
}

$isCommit = $cmd -match '\bgit\b[^;|&\n]*\bcommit\b'
$isPush = $cmd -match '\bgit\b[^;|&\n]*\bpush\b'
if (-not ($isCommit -or $isPush)) { exit 0 }

# Project root = two levels up from this script (.claude/hooks/).
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
Set-Location $root

# The terms list: this checkout's, else the main checkout's (worktrees share one list).
$termsFile = Join-Path $root '.claude\private-terms.txt'
if (-not (Test-Path $termsFile)) {
    $common = (git rev-parse --path-format=absolute --git-common-dir 2>$null)
    if ($common) {
        $mainTerms = Join-Path (Split-Path $common -Parent) '.claude\private-terms.txt'
        if (Test-Path $mainTerms) { $termsFile = $mainTerms }
    }
}
if (-not (Test-Path $termsFile)) {
    Block "missing .claude/private-terms.txt (gitignored list of private terms). Create it, even empty, to allow commits."
}
$terms = @(Get-Content -Encoding UTF8 $termsFile | ForEach-Object { $_.Trim() } |
    Where-Object { $_ -and -not $_.StartsWith('#') })

$ErrorActionPreference = 'Continue'
$texts = New-Object System.Collections.Generic.List[string]
$texts.Add($cmd)

if ($isCommit) {
    # Everything that could end up in the commit: staged and unstaged changes to tracked
    # files (covers `git add ... && git commit` and `commit -a`), plus untracked files.
    # Added lines only, without the leading '+', so it isn't read as a phone prefix.
    $diff = @(git diff HEAD -U0 --no-color 2>$null)
    $texts.Add((($diff | Where-Object { $_ -match '^\+' -and $_ -notmatch '^\+\+\+' } |
        ForEach-Object { $_.Substring(1) }) -join "`n"))
    foreach ($f in @(git ls-files --others --exclude-standard 2>$null)) {
        if (Test-Path -LiteralPath $f -PathType Leaf) {
            $texts.Add("$f`n" + (Get-Content -LiteralPath $f -Raw -Encoding UTF8 -ErrorAction SilentlyContinue))
        }
    }
}
if ($isPush) {
    # Every commit that is not on any remote yet: messages and added lines.
    $log = @(git log -p -U0 --no-color --format='%B' HEAD --not --remotes 2>$null)
    $texts.Add((($log | Where-Object { $_ -notmatch '^(\+\+\+|---) ' -and $_ -notmatch '^-' } |
        ForEach-Object { $_ -replace '^\+', '' }) -join "`n"))
}
$all = $texts -join "`n"

$emailRx = '[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}'
foreach ($m in [regex]::Matches($all, $emailRx)) {
    $e = $m.Value
    if ($e -match '(?i)@jonathanjansson\.dev$' -or $e -match '(?i)^([^@]*\+)?noreply@' -or
        $e -match '(?i)@users\.noreply\.github\.com$') { continue }
    Block "an email address would be committed or pushed: '$e'. Only @jonathanjansson.dev addresses may appear."
}

$phone = [regex]::Match($all, '(\+\d{1,3}[\s\-]?\(?\d{1,4}\)?([\s\-]?\d{2,4}){2,4})|(\b07\d[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}\b)')
if ($phone.Success) { Block "a phone number would be committed or pushed: '$($phone.Value)'. Remove it." }

foreach ($t in $terms) {
    if ($all -match ('(?i)(?<![\p{L}\p{N}])' + [regex]::Escape($t) + '(?![\p{L}\p{N}])')) {
        Block "a private term from .claude/private-terms.txt would be committed or pushed (line: '$t'). Remove it."
    }
}
exit 0
