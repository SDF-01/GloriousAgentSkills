# Ingest Claude Code template skills into packs/domains/claude-templates for Cursor engage.
[CmdletBinding()]
param(
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$TplSkills = Join-Path $Root 'packs\runtimes\claude\templates\cli-tool\components\skills'
$Owasp = Join-Path $Root 'packs\runtimes\claude\templates\.claude-plugin\skills\owasp-security'
$DestDomain = Join-Path $Root 'packs\domains\claude-templates'
$DestSkills = Join-Path $DestDomain 'skills'
$DestRules = Join-Path $DestDomain 'rules'
$DestAgents = Join-Path $DestDomain 'agents'
$DestCats = Join-Path $DestDomain 'categories'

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
  cmd /c mklink /J "$Link" "$Target" >$null 2>&1
  if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $Link)) { return 'junction' }
  Copy-Item -LiteralPath $Target -Destination $Link -Recurse -Force
  return 'copy'
}

if (-not (Test-Path -LiteralPath $TplSkills)) {
  throw "Claude template skills not found: $TplSkills"
}

Ensure-Dir $DestSkills
Ensure-Dir $DestRules
Ensure-Dir $DestAgents
Ensure-Dir $DestCats

# Existing Cursor pack skill names (skip duplicates)
$existing = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
Get-ChildItem (Join-Path $Root 'packs\canonical\skills') -Directory -ErrorAction SilentlyContinue |
  ForEach-Object { [void]$existing.Add($_.Name) }
Get-ChildItem (Join-Path $Root 'packs\domains') -Directory -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -ne 'claude-templates' } |
  ForEach-Object {
    $sd = Join-Path $_.FullName 'skills'
    if (Test-Path $sd) {
      Get-ChildItem $sd -Directory -ErrorAction SilentlyContinue | ForEach-Object { [void]$existing.Add($_.Name) }
    }
  }

$used = @{}
$stats = @{ junction = 0; copy = 0; skip = 0; skippedExisting = 0; total = 0 }
$byCategory = @{}

$skillFiles = Get-ChildItem -LiteralPath $TplSkills -Recurse -Filter 'SKILL.md' -File -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -notmatch '\\node_modules\\|\\dist\\|\\\.git\\' }

foreach ($sf in $skillFiles) {
  $stats.total++
  $dir = $sf.Directory
  $name = $dir.Name
  $rel = $dir.FullName.Substring($TplSkills.Length).TrimStart('\')
  $category = ($rel -split '\\')[0]
  if (-not $byCategory.ContainsKey($category)) { $byCategory[$category] = New-Object System.Collections.Generic.List[string] }

  if ($existing.Contains($name)) {
    $stats.skippedExisting++
    continue
  }

  $destName = $name
  if ($used.ContainsKey($destName.ToLowerInvariant())) {
    $destName = "$category-$name"
  }
  $n = 2
  while ($used.ContainsKey($destName.ToLowerInvariant())) {
    $destName = "$category-$name-$n"
    $n++
  }
  $used[$destName.ToLowerInvariant()] = $true
  $byCategory[$category].Add($destName) | Out-Null

  $mode = New-JunctionOrCopy (Join-Path $DestSkills $destName) $dir.FullName
  $stats[$mode]++
}

# OWASP skill sitting outside components/skills
if ((Test-Path $Owasp) -and -not $existing.Contains('owasp-security') -and -not $used.ContainsKey('owasp-security')) {
  $mode = New-JunctionOrCopy (Join-Path $DestSkills 'owasp-security') $Owasp
  $stats[$mode]++
  if (-not $byCategory.ContainsKey('security')) { $byCategory['security'] = New-Object System.Collections.Generic.List[string] }
  $byCategory['security'].Add('owasp-security') | Out-Null
}

# Per-category index files
foreach ($cat in ($byCategory.Keys | Sort-Object)) {
  $names = $byCategory[$cat] | Sort-Object
  $lines = @(
    "# Specialist catalog: $cat",
    '',
    "Skills in this category: $($names.Count)",
    '',
    'Open from `packs/domains/claude-templates/skills/<name>/SKILL.md`.',
    '',
    '| Skill |',
    '|---|'
  )
  foreach ($nm in $names) { $lines += "| ``$nm`` |" }
  Set-Content -LiteralPath (Join-Path $DestCats "$cat.md") -Value ($lines -join "`n") -Encoding UTF8
}

# Main ENGAGE.md
$engage = @(
  '# Specialist skill catalog',
  '',
  'LLM- and IDE-agnostic specialty skills indexed under `packs/domains/claude-templates/` (folder name is historical).',
  'Skills harvested from `packs/runtimes/claude/templates` into a flat index.',
  'Duplicates already present in `packs/canonical` or other domains were skipped.',
  '',
  '## Engage when',
  '',
  '- User asks for a specialized catalog skill (research, scientific, marketing, security, development, etc.)',
  '- Need a skill not found in `packs/canonical` or other `packs/domains/*`',
  '- Exploring the specialist catalog from this harness on any supported LLM / IDE',
  '',
  '## Efficiency',
  '',
  '1. Pick a category below.',
  '2. Open `categories/<category>.md`.',
  '3. Load only the matching `skills/<name>/SKILL.md`.',
  '',
  'Do **not** load the entire templates archive into context.',
  '',
  '## Categories',
  '',
  '| Category | Skills | Index |',
  '|---|---:|---|'
)
foreach ($cat in ($byCategory.Keys | Sort-Object)) {
  $engage += "| $cat | $($byCategory[$cat].Count) | ``categories/$cat.md`` |"
}
$engage += @(
  '',
  "## Totals",
  '',
  "- Template skills scanned: $($stats.total)",
  "- Ingested (new): $($stats.junction + $stats.copy)",
  "- Skipped (already in Cursor packs): $($stats.skippedExisting)",
  '',
  '## Layout',
  '',
  '```text',
  'packs/domains/claude-templates/',
  '  ENGAGE.md',
  '  categories/     # per-category indexes',
  '  skills/         # flat junctions into templates archive',
  '  rules/',
  '  agents/',
  '```',
  ''
)
Set-Content -LiteralPath (Join-Path $DestDomain 'ENGAGE.md') -Value ($engage -join "`n") -Encoding UTF8

Write-Host "Ingest complete:" -ForegroundColor Green
$stats.GetEnumerator() | ForEach-Object { "  $($_.Key)=$($_.Value)" }
Write-Host "Categories: $($byCategory.Count)"
Write-Host "ENGAGE: $DestDomain\ENGAGE.md"
