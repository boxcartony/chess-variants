# Publish what is on the preview branch to the live site (one Netlify production deploy = 15 credits).
. "$PSScriptRoot\_common.ps1"
$answer = Read-Host 'Ship the current preview to the live site? (y/n)'
if ($answer -ne 'y') { Write-Host 'Not shipped.'; return }
$code = Invoke-Loop @('ship')
