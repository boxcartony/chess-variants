# Start a Neon marathon yourself (usually a Claude thread posts the pack zip for you instead).
# Gets the latest main from GitHub, builds the pack zip, puts the prompt on the clipboard, shows the zip in Explorer.
. "$PSScriptRoot\_common.ps1"
git pull --ff-only origin main | Out-Host
if ($LASTEXITCODE -ne 0) { Write-Host 'Could not update from GitHub (see above); packing what is on this PC.' -ForegroundColor Yellow }
$code = Invoke-Loop @('pack')
if ($code -ne 0) { throw 'pack failed (see above).' }
$last = Get-Content 'work\send\last.txt'
$run = $last[0]; $zip = $last[1]; $promptFile = $last[2]
Get-Content -Raw -Encoding UTF8 $promptFile | Set-Clipboard
Start-Process explorer.exe -ArgumentList "/select,`"$zip`""
Write-Host ''
Write-Host "Marathon $run is ready. The prompt is on your clipboard." -ForegroundColor Green
Write-Host '  1. gemini.google.com > New chat > model Gemini Neon, task mode'
Write-Host "  2. Attach $([IO.Path]::GetFileName($zip)) (Explorer has it selected), click in the box, Ctrl+V, send"
Write-Host "  3. Save the cv_$($run)_rNN.zip files Neon posts into Downloads. If it stops early, paste the line in loop\CONTINUE.md"
Write-Host '  4. When it is done: .\tools\gather.ps1, then upload that one zip to the Claude project'
