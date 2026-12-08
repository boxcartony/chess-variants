# RETIRED (Dec 2026): this used to check Neon's zips and push the best one straight to main.
# main now changes only through pull requests: a Claude thread checks Neon's zip, opens a PR with screenshots, you tap merge.
# This script now just runs gather.ps1, which finds Neon's newest zip for you to upload to the Claude project.
param([string]$Zip = '', [switch]$Rollback)
if ($Rollback) {
  Write-Host 'Rollback is retired: ask in the Claude project and a thread opens a revert pull request for you to merge.' -ForegroundColor Yellow
  exit 1
}
Write-Host 'install.ps1 no longer publishes anything. Running gather.ps1 instead.' -ForegroundColor Yellow
if ($Zip) { & "$PSScriptRoot\gather.ps1" -Zip $Zip } else { & "$PSScriptRoot\gather.ps1" }
