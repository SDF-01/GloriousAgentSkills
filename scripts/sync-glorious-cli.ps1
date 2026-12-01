# Copy packages/glorious-cli into GloriousAgentSkills so the public repo can
# ship / publish the same npx entrypoint.
[CmdletBinding()]
param(
  [string]$OutDir = '',
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Src = Join-Path $Root 'packages\glorious-cli'

if (-not (Test-Path -LiteralPath (Join-Path $Src 'package.json'))) {
  throw "CLI package missing: $Src"
}

if ([string]::IsNullOrWhiteSpace($OutDir)) {
  $OutDir = Join-Path (Split-Path -Parent $Root) 'GloriousAgentSkills'
}
if (-not (Test-Path -LiteralPath $OutDir)) {
  throw "GloriousAgentSkills out dir not found: $OutDir (run export first, or pass -OutDir)"
}

$Dest = Join-Path $OutDir 'packages\glorious-cli'
Write-Host "Syncing CLI -> $Dest" -ForegroundColor Cyan

if (Test-Path -LiteralPath $Dest) {
  Remove-Item -LiteralPath $Dest -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $Dest | Out-Null

Copy-Item -LiteralPath (Join-Path $Src 'package.json') -Destination (Join-Path $Dest 'package.json') -Force
Copy-Item -LiteralPath (Join-Path $Src 'README.md') -Destination (Join-Path $Dest 'README.md') -Force
Copy-Item -LiteralPath (Join-Path $Src 'LICENSE') -Destination (Join-Path $Dest 'LICENSE') -Force
Copy-Item -LiteralPath (Join-Path $Src 'bin') -Destination (Join-Path $Dest 'bin') -Recurse -Force
Copy-Item -LiteralPath (Join-Path $Src 'src') -Destination (Join-Path $Dest 'src') -Recurse -Force
if (Test-Path -LiteralPath (Join-Path $Src 'test')) {
  Copy-Item -LiteralPath (Join-Path $Src 'test') -Destination (Join-Path $Dest 'test') -Recurse -Force
}

# Root package.json in GloriousAgentSkills: bin entry for `npx github:SDF-01/GloriousAgentSkills`
$rootPkgTemplate = Join-Path $Root 'scripts\templates\glorious-root-package.json'
$rootPkgPath = Join-Path $OutDir 'package.json'
$cliVersion = (Get-Content (Join-Path $Src 'package.json') -Raw | ConvertFrom-Json).version
$rootJson = Get-Content -LiteralPath $rootPkgTemplate -Raw | ConvertFrom-Json
$rootJson.version = $cliVersion
$rootJson | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $rootPkgPath -Encoding utf8
Write-Host "write $rootPkgPath (v$cliVersion)" -ForegroundColor Green

Write-Host "CLI sync complete." -ForegroundColor Green
Write-Host "Publish thin package from: $Dest" -ForegroundColor DarkGray
Write-Host "  cd `"$Dest`"; npm publish --access public" -ForegroundColor DarkGray
