$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$bin = Join-Path $root "bin\kaspad.exe"
$logDir = Join-Path $root "logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir "kaspad-tn14.log"

if (-not (Test-Path $bin)) { throw "missing $bin" }

# One node per machine: do not start a second kaspad.
if (Get-Process -Name kaspad -ErrorAction SilentlyContinue) {
  throw "a kaspad process is already running; not starting a second one"
}

$args = @(
  "--testnet",
  "--netsuffix=14",
  "--utxoindex",
  # P2P listen: kaspad default for testnet-14
  "--rpclisten=127.0.0.1:16210",
  "--rpclisten-borsh=127.0.0.1:17210",
  "--rpclisten-json=127.0.0.1:18210",
  "--outpeers=8",
  "--maxinpeers=32",
  "--ram-scale=0.4"
)

Write-Host "starting TN14 kaspad -> $log"
& $bin @args
