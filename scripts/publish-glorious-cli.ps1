# Publish the thin npx package from packages/glorious-cli.
# Requires: npm login (npm whoami must succeed).
[CmdletBinding()]
param(
  [switch]$DryRun,
  [switch]$SyncPublicFirst
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Pkg = Join-Path $Root 'packages\glorious-cli'

if ($SyncPublicFirst) {
  & (Join-Path $Root 'scripts\sync-glorious-cli.ps1')
}

Push-Location $Pkg
try {
  Write-Host "npm whoami..." -ForegroundColor Cyan
  npm whoami
  if ($LASTEXITCODE -ne 0) {
    throw "Not logged into npm. Run: npm login"
  }

  if ($DryRun) {
    Write-Host "Dry run: npm publish --access public --dry-run" -ForegroundColor Yellow
    npm publish --access public --dry-run
  } else {
    Write-Host "Publishing glorious-agent-skills..." -ForegroundColor Cyan
    npm publish --access public
  }
  if ($LASTEXITCODE -ne 0) { throw "npm publish failed" }
  Write-Host "Done. Try: npx glorious-agent-skills@latest doctor" -ForegroundColor Green
} finally {
  Pop-Location
}
