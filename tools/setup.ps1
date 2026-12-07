# One-time setup. Usage:  .\tools\setup.ps1 -Remote https://github.com/<you>/chess-variants.git -Site <netlify-project-name>
param(
  [Parameter(Mandatory = $true)][string]$Remote,
  [string]$Site = ''
)
. "$PSScriptRoot\_common.ps1"
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw 'Git was not found. Install Git for Windows, then open a new PowerShell window.' }

Write-Host '1/4 Installing Playwright + Chromium for the checker (first time takes a few minutes)...' -ForegroundColor Cyan
& $Py @PyArgs -m pip install --upgrade --quiet playwright
if ($LASTEXITCODE -ne 0) { throw 'pip install playwright failed.' }
& $Py @PyArgs -m playwright install chromium
if ($LASTEXITCODE -ne 0) { throw 'playwright install chromium failed.' }

Write-Host '2/4 Work folders...' -ForegroundColor Cyan
foreach ($d in 'work\inbox\done', 'work\send', 'work\gate', 'work\versions') { New-Item -ItemType Directory -Force -Path $d | Out-Null }
if ($Site) { Set-Content -Path 'loop\config.json' -Value ('{ "site": "' + $Site + '" }') -Encoding UTF8 }

Write-Host '3/4 Git: main and preview branches...' -ForegroundColor Cyan
if (-not (Test-Path '.git')) { git init -b main | Out-Null }
git add -A
git commit -m 'Chess variants loop kit' | Out-Null
$hasOrigin = (git remote) -contains 'origin'
if ($hasOrigin) { git remote set-url origin $Remote } else { git remote add origin $Remote }
git push -u origin main
if ($LASTEXITCODE -ne 0) { throw 'Push to GitHub failed. Check the repo URL and that the repo is empty (no README).' }
git show-ref --verify --quiet refs/heads/preview
if ($LASTEXITCODE -ne 0) { git branch preview }
git push -u origin preview
git checkout preview | Out-Null

Write-Host '4/4 Self-test of the checker on the placeholder (it SHOULD fail: there is no site yet)...' -ForegroundColor Cyan
& $Py @PyArgs (Join-Path $PSScriptRoot 'check.py') $Root --out (Join-Path $Root 'work\gate\selftest') | Out-Null
if (Test-Path 'work\gate\selftest\SCORECARD.md') { Write-Host 'Checker works.' -ForegroundColor Green } else { Write-Host 'Checker did not write a scorecard: send me the output above.' -ForegroundColor Red }
Write-Host "`nSetup done. You are on the preview branch. Next: .\tools\pack.ps1" -ForegroundColor Green
