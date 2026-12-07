# Check Neon's zips in Downloads (newest first), install the first that passes, push it to the free preview deploy.
#   .\tools\install.ps1                 newest passing build from Downloads
#   .\tools\install.ps1 -Zip <path>     one specific zip (for example the round Neon called its best)
#   .\tools\install.ps1 -Rollback       undo the last install
param([string]$Zip = '', [switch]$Rollback)
. "$PSScriptRoot\_common.ps1"
if ($Rollback) { $code = Invoke-Loop @('rollback') }
elseif ($Zip) { $code = Invoke-Loop @('install', '--zip', (Resolve-Path $Zip).Path) }
else { $code = Invoke-Loop @('install', '--downloads', $Downloads) }
if ($code -eq 0 -and (Test-Path 'work\gate\latest\shots')) { Start-Process (Resolve-Path 'work\gate\latest\shots').Path }
