# Ingest plugins-mirror into packs/domains with flat skill indexes for efficient engage.
[CmdletBinding()]
param(
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Mirror = Join-Path $Root 'plugins-mirror'
$Domains = Join-Path $Root 'packs\domains'

function Ensure-Dir([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) { New-Item -ItemType Directory -Force -Path $p | Out-Null }
}

function New-JunctionOrCopy([string]$Link, [string]$Target) {
  if (Test-Path -LiteralPath $Link) {
    if (-not $Force) { return 'skip' }
    cmd /c rmdir "$Link" >$null 2>&1
    if (Test-Path -LiteralPath $Link) { Remove-Item -LiteralPath $Link -Recurse -Force }
  }
  Ensure-Dir (Split-Path -Parent $Link)
  $ok = $false
  cmd /c mklink /J "$Link" "$Target" >$null 2>&1
  if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $Link)) { return 'junction' }
  Copy-Item -LiteralPath $Target -Destination $Link -Recurse -Force
  return 'copy'
}

function Find-SkillDirs([string]$Base) {
  Get-ChildItem -LiteralPath $Base -Recurse -Filter 'SKILL.md' -File -ErrorAction SilentlyContinue |
    Where-Object {
      $_.FullName -notmatch '\\node_modules\\|\\dist\\|\\\.git\\|\\tests\\|\\templates\\'
    } |
    ForEach-Object { $_.Directory }
}

function Ingest-Skills([string]$SourceRoot, [string]$DestSkills, [string]$Prefix) {
  Ensure-Dir $DestSkills
  $used = @{}
  $stats = @{ junction = 0; copy = 0; skip = 0; total = 0 }
  foreach ($dir in (Find-SkillDirs $SourceRoot)) {
    $stats.total++
    $baseName = $dir.Name
    $name = $baseName
    if ($used.ContainsKey($name.ToLowerInvariant())) {
      $name = "$Prefix-$baseName"
    }
    $n = 2
    while ($used.ContainsKey($name.ToLowerInvariant())) {
      $name = "$Prefix-$baseName-$n"
      $n++
    }
    $used[$name.ToLowerInvariant()] = $true
    $link = Join-Path $DestSkills $name
    $mode = New-JunctionOrCopy $link $dir.FullName
    $stats[$mode]++
  }
  return $stats
}

Write-Host "Ingest plugins -> packs/domains" -ForegroundColor Cyan
Ensure-Dir $Domains

# --- Move vendor trees from plugins-mirror into domain packs (once) ---
$map = @{
  gamedev     = 'gamedev'
  superpowers = 'superpowers'
  'ui-ux'     = 'ui-ux'
  'user-skills' = 'user-skills'
}

foreach ($key in $map.Keys) {
  $src = Join-Path $Mirror $key
  $vendor = Join-Path $Domains "$($map[$key])\vendor"
  if (-not (Test-Path -LiteralPath $src)) {
    if (Test-Path -LiteralPath $vendor) {
      Write-Host "vendor already present for $($map[$key])" -ForegroundColor DarkGray
      continue
    }
    Write-Host "missing source $src" -ForegroundColor Yellow
    continue
  }
  Ensure-Dir (Split-Path -Parent $vendor)
  if (Test-Path -LiteralPath $vendor) {
    Write-Host "vendor exists, leaving $vendor (source still at plugins-mirror\$key)" -ForegroundColor DarkYellow
  } else {
    Write-Host "Moving plugins-mirror\$key -> packs/domains/$($map[$key])/vendor"
    Move-Item -LiteralPath $src -Destination $vendor
  }
}

# --- Domain skill indexes ---
$results = @{}

# gamedev: all vendor skill trees
$gdVendor = Join-Path $Domains 'gamedev\vendor'
if (Test-Path $gdVendor) {
  Ensure-Dir (Join-Path $Domains 'gamedev\skills')
  Ensure-Dir (Join-Path $Domains 'gamedev\rules')
  Ensure-Dir (Join-Path $Domains 'gamedev\agents')
  $results.gamedev = Ingest-Skills $gdVendor (Join-Path $Domains 'gamedev\skills') 'gd'
}

# superpowers
$spVendor = Join-Path $Domains 'superpowers\vendor'
if (Test-Path $spVendor) {
  Ensure-Dir (Join-Path $Domains 'superpowers\skills')
  Ensure-Dir (Join-Path $Domains 'superpowers\rules')
  Ensure-Dir (Join-Path $Domains 'superpowers\agents')
  $results.superpowers = Ingest-Skills $spVendor (Join-Path $Domains 'superpowers\skills') 'sp'
}

# ui-ux
$uiVendor = Join-Path $Domains 'ui-ux\vendor'
if (Test-Path $uiVendor) {
  Ensure-Dir (Join-Path $Domains 'ui-ux\skills')
  Ensure-Dir (Join-Path $Domains 'ui-ux\rules')
  Ensure-Dir (Join-Path $Domains 'ui-ux\agents')
  $results.'ui-ux' = Ingest-Skills $uiVendor (Join-Path $Domains 'ui-ux\skills') 'ui'
}

# user-skills: only AWS / extras not already in packs/canonical
$usVendor = Join-Path $Domains 'user-skills\vendor'
$canonNames = @{}
Get-ChildItem (Join-Path $Root 'packs\canonical\skills') -Directory -ErrorAction SilentlyContinue |
  ForEach-Object { $canonNames[$_.Name.ToLowerInvariant()] = $true }

if (Test-Path $usVendor) {
  $awsDest = Join-Path $Domains 'aws\skills'
  Ensure-Dir $awsDest
  Ensure-Dir (Join-Path $Domains 'aws\rules')
  Ensure-Dir (Join-Path $Domains 'aws\agents')
  $stats = @{ junction = 0; copy = 0; skip = 0; total = 0; skippedCanonical = 0 }
  foreach ($dir in (Find-SkillDirs $usVendor)) {
    $stats.total++
    if ($canonNames.ContainsKey($dir.Name.ToLowerInvariant())) {
      $stats.skippedCanonical++
      continue
    }
    # also skip if already ingested into ui-ux domain
    if ($dir.Name -match '^(ui-|frontend-)') {
      $stats.skippedCanonical++
      continue
    }
    $link = Join-Path $awsDest $dir.Name
    $mode = New-JunctionOrCopy $link $dir.FullName
    $stats[$mode]++
  }
  $results.aws = $stats
}

Write-Host "`nIngest stats:" -ForegroundColor Green
$results.GetEnumerator() | ForEach-Object {
  $s = $_.Value
  Write-Host ("  {0}: total={1} junction={2} copy={3} skip={4}{5}" -f $_.Key, $s.total, $s.junction, $s.copy, $s.skip, $(if ($s.skippedCanonical) { " skippedCanonical=$($s.skippedCanonical)" } else { '' }))
}

Write-Host "Done." -ForegroundColor Cyan
