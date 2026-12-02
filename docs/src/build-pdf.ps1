# Vygeneruje docs/dokumentace.pdf z docs/src/dokumentace.html pomocí Microsoft Edge (headless tisk).
# Spuštění z kořene repozitáře:  powershell -File docs/src/build-pdf.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
node (Join-Path $root "docs/src/er-diagram.mjs")
$html = (Resolve-Path (Join-Path $root "docs/src/dokumentace.html")).Path
$pdf = Join-Path $root "docs/dokumentace.pdf"
$edge = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw "Microsoft Edge nebyl nalezen." }
$url = "file:///" + ($html -replace "\\", "/")
& $edge --headless --disable-gpu --no-pdf-header-footer "--print-to-pdf=$pdf" $url | Out-Null
Start-Sleep -Seconds 3
if (-not (Test-Path $pdf)) { throw "PDF se nepodařilo vytvořit." }
Write-Output "Vytvořeno: $pdf"
