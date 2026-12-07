# What is installed, what passed, what is waiting in Downloads.
. "$PSScriptRoot\_common.ps1"
$code = Invoke-Loop @('status', '--downloads', $Downloads)
