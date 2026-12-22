# Copies the local MySQL data to the PostgreSQL database (Aiven).
# Takes the Service URI from the clipboard (Aiven's copy button), or asks for it. It is never printed or saved.
$url = (Get-Clipboard -Raw)
if (-not $url -or -not $url.Trim().StartsWith('postgres')) { $url = Read-Host 'Paste the Aiven Service URI (postgres://...) and press Enter' }
$url = $url.Trim()
if (-not $url.StartsWith('postgres')) { Write-Host 'This is not a postgres:// link.'; exit 1 }
Set-Clipboard -Value ' '
$env:DATABASE_URL = $url
& 'C:\xampp\php\php.exe' -d extension_dir=C:\xampp\php\ext -d extension=pdo_pgsql (Join-Path $PSScriptRoot 'to-postgres.php')
Remove-Item Env:DATABASE_URL
