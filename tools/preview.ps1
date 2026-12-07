# Look at the site on this PC: http://127.0.0.1:8787  (Ctrl+C to stop)
. "$PSScriptRoot\_common.ps1"
Start-Process 'http://127.0.0.1:8787/'
& $Py @PyArgs (Join-Path $PSScriptRoot 'serve.py') (Join-Path $Root 'site') 8787
