# Look at the site on this PC the way GitHub Pages serves it: http://127.0.0.1:8787/chess-variants/  (Ctrl+C to stop)
. "$PSScriptRoot\_common.ps1"
Start-Process 'http://127.0.0.1:8787/chess-variants/'
& $Py @PyArgs (Join-Path $PSScriptRoot 'serve.py') (Join-Path $Root 'site') 8787
