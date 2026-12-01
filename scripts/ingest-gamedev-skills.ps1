# Ingest net-new gamedev vendor skills into packs/domains/gamedev/skills.
# Seeds occupied names from the existing index so collisions get vendor prefixes.
# Skips the awesome mirror of Skyrant except three unique skills; filters danicat general skills.
[CmdletBinding()]
param(
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Vendor = Join-Path $Root 'packs\domains\gamedev\vendor'
$Skills = Join-Path $Root 'packs\domains\gamedev\skills'

function Ensure-Dir([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) { New-Item -ItemType Directory -Force -Path $p | Out-Null }
}

function New-JunctionOrCopy([string]$Link, [string]$Target) {
  if (-not (Test-Path -LiteralPath $Target)) {
    Write-Host "  MISSING target: $Target" -ForegroundColor Red
    return 'missing'
  }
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

function Find-SkillDirs([string]$Base) {
  if (-not (Test-Path -LiteralPath $Base)) { return @() }
  Get-ChildItem -LiteralPath $Base -Recurse -Filter 'SKILL.md' -File -ErrorAction SilentlyContinue |
    Where-Object {
      $_.FullName -notmatch '\\node_modules\\|\\dist\\|\\\.git\\|\\tests\\|\\templates\\|\\\.claude\\|\\\.agents\\|\\node_modules'
    } |
    ForEach-Object { $_.Directory }
}

# Vendors to fully auto-ingest: name => optional subpath under vendor/<name>
$fullVendors = [ordered]@{
  'Unity-Technologies-skills'           = ''
  'kyh-vibedgames'                      = 'plugins\vibedgames\skills'
  'flxnsee-gamedev-toolkit'             = ''
  'Yakoub-ai-phaser4-gamedev'           = ''
  'danicat-game-dev-starter-kit'        = ''
  'Xyloforge-claude-game-skills'        = ''
  'ityes22-game-design-document'        = ''
  # Pure game-design packs (full)
  'baxatron-claude-game-design-suite'   = ''
  'Muratovnik-gamedesign-skills'        = 'skills'
  'davidbirchall-studio-agent-skills'   = 'plugins\game\skills'
}

# danicat-skills: game / design workflow only
$danicatAllow = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
@(
  'ebitengineer', 'game-design', 'godoctor', 'lyria', 'nano-banana',
  'procedural-music', 'procedural-sfx', 'sprite-design', 'vibe-game-developer',
  'design-docs', 'deslopify', 'brainstorm', 'discovery', 'double-diamond',
  'less-is-more', 'spike', 'swarm-coding', 'procedural-composer',
  'paint-studio', 'playtest-studio', 'procedural-art', 'sprite-animation'
) | ForEach-Object { [void]$danicatAllow.Add($_) }

# awesome = Skyrant + 3 unique
$awesomeOnly = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
@('game-docs', 'roblox-simulator-economy', 'unity-build-size') | ForEach-Object { [void]$awesomeOnly.Add($_) }

# Prefix when the short name is already taken
$prefixByVendor = @{
  'Unity-Technologies-skills'           = 'unity'
  'kyh-vibedgames'                      = 'vg'
  'flxnsee-gamedev-toolkit'             = 'flxn'
  'Yakoub-ai-phaser4-gamedev'           = 'phaser'
  'danicat-game-dev-starter-kit'        = 'danicat'
  'danicat-skills'                      = 'danicat'
  'Xyloforge-claude-game-skills'        = 'xylo'
  'ityes22-game-design-document'        = 'gdd'
  'gamedev-skills-awesome'              = 'awesome'
  'ado-authored'                        = 'ado'
  'baxatron-claude-game-design-suite'   = 'cgds'
  'Muratovnik-gamedesign-skills'        = 'mura'
  'Scouten2-LevelDesignSkill'           = 'scouten'
  'fcsouza-agent-skills'                = 'fcs'
  'edhahn-agent-skills'                 = 'edhahn'
  'ericrisco-rsc-harness'               = 'rsc'
  'miles990-claude-domain-skills'       = 'miles'
  'saschb2b-skills'                     = 'sasch'
  'omer-metin-skills-for-antigravity'   = 'omer'
  'davidbirchall-studio-agent-skills'   = 'studio'
  'Donchitos-Claude-Code-Game-Studios'  = 'studioz'
  'rhino-ty-game-architect'             = 'rhino'
}

# Strict game-design allowlists (folder names under each vendor)
$omerDesignAllow = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
@(
  'board-game-design', 'card-game-design', 'combat-design', 'creature-design',
  'easter-egg-design', 'game-design', 'game-design-core', 'game-monetization',
  'game-ui-design', 'level-design', 'narrative-design', 'progression-systems',
  'puzzle-design', 'streamer-bait-design', 'tabletop-rpg-design', 'weapon-design',
  'character-design'
) | ForEach-Object { [void]$omerDesignAllow.Add($_) }

$fcsDesignAllow = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
@(
  'character-design-narrative', 'game-design-fundamentals', 'game-balance',
  'game-economy-design', 'level-design', 'quest-narrative-coherence',
  'skill-progression-trees'
) | ForEach-Object { [void]$fcsDesignAllow.Add($_) }

$milesDesignAllow = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
@(
  'game-design', 'game-planner', 'deckbuilder-roguelike', 'galgame-master'
) | ForEach-Object { [void]$milesDesignAllow.Add($_) }

$rscDesignAllow = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
@('game-design', 'game-storytelling', 'level-design') | ForEach-Object { [void]$rscDesignAllow.Add($_) }

$donchitosDesignAllow = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
@(
  'balance-check', 'content-audit', 'consistency-check', 'design-review',
  'map-systems', 'playtest-report', 'propagate-design-change', 'prototype',
  'quick-design', 'review-all-gdds', 'scope-check', 'team-combat',
  'team-level', 'team-narrative', 'team-ui', 'ux-design', 'vertical-slice',
  'art-bible'
) | ForEach-Object { [void]$donchitosDesignAllow.Add($_) }

Ensure-Dir $Skills
$used = @{}
Get-ChildItem -LiteralPath $Skills -Directory -ErrorAction SilentlyContinue |
  ForEach-Object { $used[$_.Name.ToLowerInvariant()] = $true }

$stats = @{ junction = 0; copy = 0; skip = 0; missing = 0; total = 0; added = 0 }

function Add-SkillDir([System.IO.DirectoryInfo]$dir, [string]$VendorKey) {
  $script:stats.total++
  $baseName = $dir.Name
  # ityes22 / rhino-ty repo roots are the skill
  if ($baseName -eq 'ityes22-game-design-document') { $baseName = 'game-design-document' }
  if ($baseName -eq 'rhino-ty-game-architect') { $baseName = 'game-architect' }

  $prefix = $prefixByVendor[$VendorKey]
  if (-not $prefix) { $prefix = 'gd' }

  $name = $baseName
  $shortPath = Join-Path $Skills $baseName
  if (Test-Path -LiteralPath $shortPath) {
    $existing = Get-Item -LiteralPath $shortPath
    $target = $null
    if ($existing.Target) {
      if ($existing.Target -is [array]) { $target = [string]$existing.Target[0] }
      else { $target = [string]$existing.Target }
    }
    $src = $dir.FullName.TrimEnd('\')
    if ($target -and ($target.TrimEnd('\') -eq $src)) {
      $stats.skip++
      return
    }
    # Same leaf name, different vendor: prefix
    $name = "$prefix-$baseName"
  }
  $n = 2
  while ($used.ContainsKey($name.ToLowerInvariant())) {
    # Prefer skip over inventing -N clones when that exact prefixed name already points here
    $cand = Join-Path $Skills $name
    if (Test-Path -LiteralPath $cand) {
      $ex = Get-Item -LiteralPath $cand
      $t = $null
      if ($ex.Target) {
        if ($ex.Target -is [array]) { $t = [string]$ex.Target[0] } else { $t = [string]$ex.Target }
      }
      if ($t -and ($t.TrimEnd('\') -eq $dir.FullName.TrimEnd('\'))) {
        $stats.skip++
        return
      }
    }
    $name = "$prefix-$baseName-$n"
    $n++
  }
  $used[$name.ToLowerInvariant()] = $true
  $link = Join-Path $Skills $name
  $mode = New-JunctionOrCopy $link $dir.FullName
  $stats[$mode]++
  if ($mode -eq 'junction' -or $mode -eq 'copy') {
    $stats.added++
    Write-Host "  + $name  ($VendorKey)" -ForegroundColor Green
  }
}

Write-Host "Ingest gamedev vendors -> skills/" -ForegroundColor Cyan

foreach ($v in $fullVendors.Keys) {
  $sub = $fullVendors[$v]
  $root = if ($sub) { Join-Path (Join-Path $Vendor $v) $sub } else { Join-Path $Vendor $v }
  Write-Host "Vendor $v" -ForegroundColor DarkCyan
  foreach ($dir in (Find-SkillDirs $root)) {
    Add-SkillDir $dir $v
  }
}

# danicat-skills allowlist
$daniRoot = Join-Path $Vendor 'danicat-skills'
if (Test-Path $daniRoot) {
  Write-Host "Vendor danicat-skills (allowlist)" -ForegroundColor DarkCyan
  foreach ($dir in (Find-SkillDirs $daniRoot)) {
    if (-not $danicatAllow.Contains($dir.Name)) { continue }
    Add-SkillDir $dir 'danicat-skills'
  }
}

# awesome unique only
$awRoot = Join-Path $Vendor 'gamedev-skills-awesome'
if (Test-Path $awRoot) {
  Write-Host "Vendor gamedev-skills-awesome (unique only)" -ForegroundColor DarkCyan
  foreach ($dir in (Find-SkillDirs $awRoot)) {
    if (-not $awesomeOnly.Contains($dir.Name)) { continue }
    Add-SkillDir $dir 'gamedev-skills-awesome'
  }
}

# ADO authored gap skills (local, not cloned)
$ado = Join-Path $Vendor 'ado-authored'
if (Test-Path $ado) {
  Write-Host "Vendor ado-authored" -ForegroundColor DarkCyan
  foreach ($dir in (Find-SkillDirs $ado)) {
    Add-SkillDir $dir 'ado-authored'
  }
}

function Ingest-Allowlisted([string]$VendorKey, [string]$RelativeRoot, [System.Collections.Generic.HashSet[string]]$Allow) {
  $root = Join-Path $Vendor $RelativeRoot
  if (-not (Test-Path -LiteralPath $root)) { return }
  Write-Host "Vendor $VendorKey (design allowlist)" -ForegroundColor DarkCyan
  foreach ($dir in (Find-SkillDirs $root)) {
    if (-not $Allow.Contains($dir.Name)) { continue }
    Add-SkillDir $dir $VendorKey
  }
}

# Strict game-design vendors (filter non-design skills out of large packs)
Ingest-Allowlisted 'omer-metin-skills-for-antigravity' 'omer-metin-skills-for-antigravity\skills' $omerDesignAllow
Ingest-Allowlisted 'fcsouza-agent-skills' 'fcsouza-agent-skills\skills' $fcsDesignAllow
Ingest-Allowlisted 'miles990-claude-domain-skills' 'miles990-claude-domain-skills' $milesDesignAllow
Ingest-Allowlisted 'ericrisco-rsc-harness' 'ericrisco-rsc-harness\skills' $rscDesignAllow

# Scouten level design (rename collision with existing level-design)
$scoutRoot = Join-Path $Vendor 'Scouten2-LevelDesignSkill\skills'
if (Test-Path $scoutRoot) {
  Write-Host "Vendor Scouten2-LevelDesignSkill" -ForegroundColor DarkCyan
  foreach ($dir in (Find-SkillDirs $scoutRoot)) { Add-SkillDir $dir 'Scouten2-LevelDesignSkill' }
}

# edhahn professional game-designer role
$edhahn = Join-Path $Vendor 'edhahn-agent-skills\game-designer'
if (Test-Path (Join-Path $edhahn 'SKILL.md')) {
  Write-Host "Vendor edhahn-agent-skills (game-designer)" -ForegroundColor DarkCyan
  Add-SkillDir (Get-Item $edhahn) 'edhahn-agent-skills'
}

# saschb2b single game-design skill
$sasch = Join-Path $Vendor 'saschb2b-skills\skills\productivity\game-design'
if (Test-Path (Join-Path $sasch 'SKILL.md')) {
  Write-Host "Vendor saschb2b-skills (game-design)" -ForegroundColor DarkCyan
  Add-SkillDir (Get-Item $sasch) 'saschb2b-skills'
}

# rhino-ty game-architect (SKILL.md at repo root)
$rhino = Join-Path $Vendor 'rhino-ty-game-architect'
if (Test-Path (Join-Path $rhino 'SKILL.md')) {
  Write-Host "Vendor rhino-ty-game-architect" -ForegroundColor DarkCyan
  Add-SkillDir (Get-Item $rhino) 'rhino-ty-game-architect'
}

# Donchitos studio design subset (lives under .claude/skills; Find-SkillDirs skips .claude)
$donRoot = Join-Path $Vendor 'Donchitos-Claude-Code-Game-Studios\.claude\skills'
if (Test-Path $donRoot) {
  Write-Host "Vendor Donchitos-Claude-Code-Game-Studios (design allowlist)" -ForegroundColor DarkCyan
  Get-ChildItem -LiteralPath $donRoot -Directory | ForEach-Object {
    if (-not $donchitosDesignAllow.Contains($_.Name)) { return }
    if (-not (Test-Path (Join-Path $_.FullName 'SKILL.md'))) { return }
    Add-SkillDir $_ 'Donchitos-Claude-Code-Game-Studios'
  }
}

Write-Host ""
Write-Host ("total={0} added={1} junction={2} copy={3} skip={4} missing={5}" -f `
  $stats.total, $stats.added, $stats.junction, $stats.copy, $stats.skip, $stats.missing) -ForegroundColor Cyan
Write-Host ("skills index count: {0}" -f @(Get-ChildItem $Skills -Directory).Count) -ForegroundColor Green
