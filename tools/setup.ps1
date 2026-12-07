# First run, or switching an older (Netlify) copy of the kit over. Safe to run again.
# Usage:  .\tools\setup.ps1 -Remote https://github.com/<you>/chess-variants.git
param([Parameter(Mandatory = $true)][string]$Remote)
. "$PSScriptRoot\_common.ps1"
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Git was not found. Install Git for Windows, then open a new PowerShell window.' }

Write-Host '1/3 Installing Playwright + Chromium for the checker (first time takes a few minutes)...' -ForegroundColor Cyan
& $Py @PyArgs -m pip install --upgrade --quiet playwright
if ($LASTEXITCODE -ne 0) { throw 'pip install playwright failed.' }
& $Py @PyArgs -m playwright install chromium
if ($LASTEXITCODE -ne 0) { throw 'playwright install chromium failed.' }
foreach ($d in 'work\inbox\done', 'work\send', 'work\gate', 'work\versions') { New-Item -ItemType Directory -Force -Path $d | Out-Null }

Write-Host '2/3 Starter files, git main branch, push to GitHub...' -ForegroundColor Cyan
$code = Invoke-Loop @('init', '--remote', $Remote)
if ($code -ne 0) { throw 'Setup stopped (see the message above).' }

Write-Host '3/3 Checker self-test on the placeholder (it SHOULD say FAIL: there is no site yet)...' -ForegroundColor Cyan
& $Py @PyArgs (Join-Path $PSScriptRoot 'check.py') (Join-Path $Root 'starter') --out (Join-Path $Root 'work\gate\selftest') | Out-Host
if (Test-Path 'work\gate\selftest\SCORECARD.md') { Write-Host 'Checker works.' -ForegroundColor Green } else { Write-Host 'Checker did not write a scorecard: send me the output above.' -ForegroundColor Red }
Write-Host "`nSetup done. Next: switch on GitHub Pages (Settings > Pages > Source: GitHub Actions), then .\tools\pack.ps1" -ForegroundColor Green
