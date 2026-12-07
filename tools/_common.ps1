# Shared by the other scripts: finds the project folder, Python and your real Downloads folder.
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
if (Get-Command py -ErrorAction SilentlyContinue) { $Py = 'py'; $PyArgs = @('-3') }
elseif (Get-Command python -ErrorAction SilentlyContinue) { $Py = 'python'; $PyArgs = @() }
else { throw 'Python was not found. Install it from https://www.python.org/downloads/ (tick "Add python.exe to PATH"), then open a new PowerShell window.' }
try { $Downloads = (New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path } catch { $Downloads = Join-Path $env:USERPROFILE 'Downloads' }
function Invoke-Loop { param([string[]]$LoopArgs) & $Py @PyArgs (Join-Path $PSScriptRoot 'loop.py') @LoopArgs | Out-Host; return $LASTEXITCODE }
