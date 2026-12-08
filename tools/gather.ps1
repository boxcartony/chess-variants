# After a Neon marathon: finds the newest cv_M??_r??.zip in Downloads and shows it in Explorer, ready to upload to Claude.
# Each round zip holds everything Neon changed since the pack, so the newest one is all Claude needs.
#   .\tools\gather.ps1                 newest round zip in Downloads
#   .\tools\gather.ps1 -Zip <path>     one particular zip
param([string]$Zip = '')
. "$PSScriptRoot\_common.ps1"
if ($Zip) { $code = Invoke-Loop @('gather', '--zip', (Resolve-Path $Zip).Path) }
else { $code = Invoke-Loop @('gather', '--downloads', $Downloads) }
if ($code -eq 0) {
  $file = (Get-Content 'work\outbox\last.txt')[0]
  Start-Process explorer.exe -ArgumentList "/select,`"$file`""
  Write-Host 'Drag the selected zip into the Claude project chat. Claude checks it, opens a pull request with screenshots, and you tap merge.' -ForegroundColor Green
}
