# Mirror ALL pack skills/rules/agents into categorized live .cursor trees.
# Source of truth: packs/. Safe to re-run. Never deletes real (non-reparse) skill content.
[CmdletBinding()]
param(
  [switch]$SkipClaudeTemplates,
  [switch]$SkipHarvested,
  [switch]$KeepFlatLegacy
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

function Ensure-Dir([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) {
    New-Item -ItemType Directory -Force -Path $p | Out-Null
  }
}

function Test-Reparse([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) { return $false }
  $item = Get-Item -LiteralPath $p -Force
  return [bool]($item.Attributes -band [IO.FileAttributes]::ReparsePoint)
}

function Remove-Reparse([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) { return }
  if (Test-Reparse $p) {
    cmd /c "rmdir `"$p`"" | Out-Null
  }
}

function New-JunctionSafe([string]$Link, [string]$Target) {
  if (-not (Test-Path -LiteralPath $Target)) { return 'missing-target' }
  $targetFull = (Resolve-Path -LiteralPath $Target).Path
  if (Test-Path -LiteralPath $Link) {
    if (Test-Reparse $Link) {
      $cur = $null
      try {
        $t = (Get-Item -LiteralPath $Link -Force).Target
        if ($t -is [array]) { $cur = $t[0] } else { $cur = $t }
      } catch {}
      if ($cur) {
        try {
          if ((Resolve-Path -LiteralPath $cur).Path -eq $targetFull) { return 'exists' }
        } catch {}
      }
      Remove-Reparse $Link
    } else {
      return 'skip-real'
    }
  }
  Ensure-Dir (Split-Path -Parent $Link)
  cmd /c "mklink /J `"$Link`" `"$targetFull`"" | Out-Null
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $Link)) {
    throw "mklink failed: $Link -> $targetFull"
  }
  return 'linked'
}

function Copy-FileSafe([string]$From, [string]$To) {
  Ensure-Dir (Split-Path -Parent $To)
  if (Test-Path -LiteralPath $To) {
    $a = Get-FileHash -LiteralPath $From -Algorithm SHA256
    $b = Get-FileHash -LiteralPath $To -Algorithm SHA256
    if ($a.Hash -eq $b.Hash) { return 'exists' }
  }
  Copy-Item -LiteralPath $From -Destination $To -Force
  return 'copied'
}

function Get-ProjectSlug([string]$name) {
  ($name -replace '[^\w\-]+', '-').Trim('-').ToLowerInvariant()
}

function Get-PlatformArea([string]$skillName) {
  $areas = @(
    'ai', 'backend', 'database', 'deployment', 'documentation',
    'frontend', 'fullstack', 'global', 'project-profile', 'python',
    'security', 'testing', 'ui'
  )
  foreach ($a in $areas) {
    if ($skillName.StartsWith("$a-", [StringComparison]::OrdinalIgnoreCase)) { return $a }
  }
  if ($skillName -eq 'auto-push-github') { return 'deployment' }
  if ($skillName -match '^(ui-design|ui-component)') { return 'frontend' }
  return 'misc'
}

Write-Host "sync-cursor-live (categorized) -> $Root" -ForegroundColor Cyan

$skillDest = Join-Path $Root '.cursor\skills'
$ruleDest = Join-Path $Root '.cursor\rules'
$agentDest = Join-Path $Root '.cursor\agents'
Ensure-Dir $skillDest
Ensure-Dir $ruleDest
Ensure-Dir $agentDest

# --- Clear legacy flat skill junctions (keep real dirs + category trees we will refill) ---
# Do NOT Get-ChildItem -Recurse into skill junctions: that walks entire vendor trees and hangs.
function Clear-CategorySkillReparses([string]$dir, [int]$maxDepth = 6) {
  $queue = [System.Collections.Generic.Queue[object]]::new()
  $queue.Enqueue([pscustomobject]@{ Path = $dir; Depth = 0 })
  $toRemove = [System.Collections.Generic.List[string]]::new()
  while ($queue.Count -gt 0) {
    $cur = $queue.Dequeue()
    Get-ChildItem -LiteralPath $cur.Path -Force -ErrorAction SilentlyContinue | ForEach-Object {
      if (-not $_.PSIsContainer) { return }
      if (Test-Reparse $_.FullName) {
        [void]$toRemove.Add($_.FullName)
      } elseif ($cur.Depth -lt $maxDepth -and -not (Test-Path -LiteralPath (Join-Path $_.FullName 'SKILL.md'))) {
        $queue.Enqueue([pscustomobject]@{ Path = $_.FullName; Depth = ($cur.Depth + 1) })
      }
    }
  }
  $toRemove | Sort-Object { $_.Length } -Descending | ForEach-Object { Remove-Reparse $_ }
}

if (-not $KeepFlatLegacy) {
  Write-Host "Clearing legacy flat skill junctions..." -ForegroundColor DarkGray
  Get-ChildItem -LiteralPath $skillDest -Force -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.PSIsContainer -and (Test-Reparse $_.FullName)) {
      # Flat skill junction OR old category junction: remove so we rebuild clean
      Remove-Reparse $_.FullName
    } elseif ($_.PSIsContainer -and -not (Test-Path (Join-Path $_.FullName 'SKILL.md'))) {
      Clear-CategorySkillReparses $_.FullName
    }
  }
}

# Build claude-templates skill -> category map from indexes
$claudeCatMap = @{}
$claudeCatDir = Join-Path $Root 'packs\domains\claude-templates\categories'
if (Test-Path -LiteralPath $claudeCatDir) {
  Get-ChildItem -LiteralPath $claudeCatDir -File -Filter *.md | ForEach-Object {
    $cat = [IO.Path]::GetFileNameWithoutExtension($_.Name)
    Select-String -LiteralPath $_.FullName -Pattern '^\| `([^`]+)`' | ForEach-Object {
      $skill = $_.Matches[0].Groups[1].Value
      if (-not $claudeCatMap.ContainsKey($skill)) { $claudeCatMap[$skill] = $cat }
    }
  }
}

$skillStats = [ordered]@{ linked = 0; exists = 0; skip = 0; missing = 0 }
# Key = "categoryPath`tskillName" so same skill name can exist in cad/solidcraft and cad/solidworks
$claimedKeys = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)

function Add-CategorizedSkill([string]$CategoryPath, [string]$SkillName, [string]$Target) {
  if ([string]::IsNullOrWhiteSpace($SkillName)) { return }
  if (-not (Test-Path -LiteralPath (Join-Path $Target 'SKILL.md'))) {
    $script:skillStats.missing++
    return
  }
  $key = "$CategoryPath`t$SkillName"
  if ($claimedKeys.Contains($key)) { return }
  [void]$claimedKeys.Add($key)
  $link = Join-Path $skillDest (Join-Path $CategoryPath $SkillName)
  $r = New-JunctionSafe $link $Target
  switch ($r) {
    'linked' { $script:skillStats.linked++ }
    'exists' { $script:skillStats.exists++ }
    'skip-real' { $script:skillStats.skip++ }
    'missing-target' { $script:skillStats.missing++ }
  }
}

# --- Canonical platform skills ---
$canonSkills = Join-Path $Root 'packs\canonical\skills'
$harnessCanonNames = @('equip-inspect')
if (Test-Path -LiteralPath $canonSkills) {
  Get-ChildItem -LiteralPath $canonSkills -Directory | ForEach-Object {
    if ($harnessCanonNames -contains $_.Name) { return }
    $area = Get-PlatformArea $_.Name
    Add-CategorizedSkill "platform\$area" $_.Name $_.FullName
  }
}

# Harness meta skills (install / equip-inspect)
$install = Join-Path $skillDest 'install-master-pack'
if (Test-Path -LiteralPath $install) {
  if ((Test-Path (Join-Path $install 'SKILL.md')) -and -not (Test-Reparse $install)) {
    Add-CategorizedSkill 'harness' 'install-master-pack' $install
  }
}
$equipInspectCanon = Join-Path $Root 'packs\canonical\skills\equip-inspect'
if (Test-Path -LiteralPath (Join-Path $equipInspectCanon 'SKILL.md')) {
  Add-CategorizedSkill 'harness' 'equip-inspect' $equipInspectCanon
}

# --- Domain packs ---
$domainMap = @{
  'gamedev' = 'gamedev'
  'aws' = 'aws'
  'ui-ux' = 'ui-ux'
  'superpowers' = 'superpowers'
  'coding' = 'coding'
  'robotics' = 'robotics'
  'algorithms' = 'algorithms'
  'computer-vision' = 'computer-vision'
}
foreach ($kv in $domainMap.GetEnumerator()) {
  $src = Join-Path $Root "packs\domains\$($kv.Key)\skills"
  if (-not (Test-Path -LiteralPath $src)) { continue }
  Get-ChildItem -LiteralPath $src -Directory | ForEach-Object {
    Add-CategorizedSkill $kv.Value $_.Name $_.FullName
  }
}

# Design domain: top-level skills\ plus every sub-pack skills\ folder (react, shadcn, tailwind, ...).
$designRoot = Join-Path $Root 'packs\domains\design'
if (Test-Path -LiteralPath $designRoot) {
  Get-ChildItem -LiteralPath $designRoot -Recurse -Directory -Filter skills -ErrorAction SilentlyContinue | ForEach-Object {
    Get-ChildItem -LiteralPath $_.FullName -Directory -Filter 'gas-design-*' -ErrorAction SilentlyContinue | ForEach-Object {
      Add-CategorizedSkill 'design' $_.Name $_.FullName
    }
  }
}

# Engineering domain: top-level skills\ plus prompt\ and de-slop\ sub-pack skills\ folders.
$engRoot = Join-Path $Root 'packs\domains\engineering'
if (Test-Path -LiteralPath $engRoot) {
  Get-ChildItem -LiteralPath $engRoot -Recurse -Directory -Filter skills -ErrorAction SilentlyContinue | ForEach-Object {
    Get-ChildItem -LiteralPath $_.FullName -Directory -Filter 'gas-eng-*' -ErrorAction SilentlyContinue | ForEach-Object {
      Add-CategorizedSkill 'engineering' $_.Name $_.FullName
    }
  }
}

# Foundation sub-pack stays beside the applied CV skills in the same live category.
# Every skills/ directory under the domain (foundation, improve, tasks, geometry, recipes, generative).
$cvRoot = Join-Path $Root 'packs\domains\computer-vision'
if (Test-Path -LiteralPath $cvRoot) {
  Get-ChildItem -LiteralPath $cvRoot -Recurse -Directory -Filter skills -ErrorAction SilentlyContinue | ForEach-Object {
    Get-ChildItem -LiteralPath $_.FullName -Directory -ErrorAction SilentlyContinue | ForEach-Object {
      Add-CategorizedSkill 'computer-vision' $_.Name $_.FullName
    }
  }
}

# Coding performance and research sub-packs (perf, perf-lang, build, verify, numerics, ...).
# The top-level coding\skills folder is already handled by the domain map above.
$codingRoot = Join-Path $Root 'packs\domains\coding'
if (Test-Path -LiteralPath $codingRoot) {
  Get-ChildItem -LiteralPath $codingRoot -Recurse -Directory -Filter skills -ErrorAction SilentlyContinue | ForEach-Object {
    Get-ChildItem -LiteralPath $_.FullName -Directory -Filter 'gas-code-*' -ErrorAction SilentlyContinue | ForEach-Object {
      Add-CategorizedSkill 'coding' $_.Name $_.FullName
    }
  }
}

# user-skills vendor -> platform by name prefix
$userVendor = Join-Path $Root 'packs\domains\user-skills\vendor'
if (Test-Path -LiteralPath $userVendor) {
  Get-ChildItem -LiteralPath $userVendor -Directory | ForEach-Object {
    $area = Get-PlatformArea $_.Name
    if ($_.Name -match '^(aws-|amazon-bedrock)') {
      Add-CategorizedSkill 'aws' $_.Name $_.FullName
    } else {
      Add-CategorizedSkill "platform\$area" $_.Name $_.FullName
    }
  }
}

# Claude templates by category index
if (-not $SkipClaudeTemplates) {
  $ctSkills = Join-Path $Root 'packs\domains\claude-templates\skills'
  if (Test-Path -LiteralPath $ctSkills) {
    Get-ChildItem -LiteralPath $ctSkills -Directory | ForEach-Object {
      $cat = 'uncategorized'
      if ($claudeCatMap.ContainsKey($_.Name)) { $cat = $claudeCatMap[$_.Name] }
      Add-CategorizedSkill "claude-templates\$cat" $_.Name $_.FullName
    }
  }
}

# Harvested projects
if (-not $SkipHarvested) {
  $harvSkillsRoot = Join-Path $Root 'packs\harvested\skills'
  if (Test-Path -LiteralPath $harvSkillsRoot) {
    Get-ChildItem -LiteralPath $harvSkillsRoot -Directory | ForEach-Object {
      $proj = $_.Name
      if ($proj -eq '_loose') { return }

      $categoryBase = $null
      switch -Regex ($proj) {
        '^SolidCraft$' { $categoryBase = 'cad\solidcraft'; break }
        '^SolidWorks' { $categoryBase = 'cad\solidworks'; break }
        '^Fritzing$' { $categoryBase = 'electronics\fritzing'; break }
        '^ERD MCP$' { $categoryBase = 'data\erd'; break }
        '^(AFOQT|TOEIC)$' { $categoryBase = "training\$(Get-ProjectSlug $proj)"; break }
        '^(Reverse Engineer Anything)$' { $categoryBase = 'reverse-engineering'; break }
        default { $categoryBase = "projects\$(Get-ProjectSlug $proj)" }
      }

      Get-ChildItem -LiteralPath $_.FullName -Directory -ErrorAction SilentlyContinue | ForEach-Object {
        $skillName = $_.Name
        $cat = $categoryBase
        # Fusion tools under SolidCraft (and SW) go to cad/fusion
        if ($skillName -like 'fusion-*') {
          $cat = 'cad\fusion'
        }
        Add-CategorizedSkill $cat $skillName $_.FullName
      }
    }
  }
  # Whole harvest tree for path-based lookup
  $null = New-JunctionSafe (Join-Path $skillDest '_harvested') $harvSkillsRoot
}

# --- Rules ---
$ruleStats = [ordered]@{ linked = 0; exists = 0; skip = 0; copied = 0 }

# Clear old category junctions under rules that we manage (keep master flat mdc files)
@('ai','backend','database','deployment','documentation','frontend','fullstack','global','project-profile','python','security','testing','_harvested','_user-global','projects','domains','cad','gamedev','aws','ui-ux','superpowers','coding','robotics','algorithms','computer-vision','engineering','harness') | ForEach-Object {
  $p = Join-Path $ruleDest $_
  if ((Test-Path -LiteralPath $p) -and (Test-Reparse $p)) { Remove-Reparse $p }
}

$canonRules = Join-Path $Root 'packs\canonical\rules'
if (Test-Path -LiteralPath $canonRules) {
  Get-ChildItem -LiteralPath $canonRules -Directory | ForEach-Object {
    if ($_.Name -eq 'domains') { return }
    $r = New-JunctionSafe (Join-Path $ruleDest $_.Name) $_.FullName
    switch ($r) {
      'linked' { $ruleStats.linked++ }
      'exists' { $ruleStats.exists++ }
      'skip-real' { $ruleStats.skip++ }
    }
  }
}

# Domain router rules
$domainsRulesDest = Join-Path $ruleDest 'domains'
Ensure-Dir $domainsRulesDest
Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains') -Directory -ErrorAction SilentlyContinue | ForEach-Object {
  $rulesDir = Join-Path $_.FullName 'rules'
  if (-not (Test-Path -LiteralPath $rulesDir)) { return }
  Get-ChildItem -LiteralPath $rulesDir -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Extension -in '.mdc', '.md' } |
    ForEach-Object {
      $r = Copy-FileSafe $_.FullName (Join-Path $domainsRulesDest $_.Name)
      if ($r -eq 'copied') { $ruleStats.copied++ } else { $ruleStats.exists++ }
    }
}

if (-not $SkipHarvested) {
  $harvRules = Join-Path $Root 'packs\harvested\rules'
  if (Test-Path -LiteralPath $harvRules) {
    # Full tree
    $r = New-JunctionSafe (Join-Path $ruleDest '_harvested') $harvRules
    switch ($r) {
      'linked' { $ruleStats.linked++ }
      'exists' { $ruleStats.exists++ }
      'skip-real' { $ruleStats.skip++ }
    }
    # User global
    $userGlobal = Join-Path $harvRules '_user-global'
    if (Test-Path -LiteralPath $userGlobal) {
      $r2 = New-JunctionSafe (Join-Path $ruleDest '_user-global') $userGlobal
      switch ($r2) {
        'linked' { $ruleStats.linked++ }
        'exists' { $ruleStats.exists++ }
        'skip-real' { $ruleStats.skip++ }
      }
    }
    # Per-project rule folders under rules/projects/<slug>
    $projRulesRoot = Join-Path $ruleDest 'projects'
    Ensure-Dir $projRulesRoot
    Get-ChildItem -LiteralPath $harvRules -Directory | ForEach-Object {
      if ($_.Name -in @('_loose', '_user-global')) { return }
      $slug = Get-ProjectSlug $_.Name
      # CAD projects also under rules/cad/<tool>
      $dest = if ($_.Name -eq 'SolidCraft') {
        Join-Path $ruleDest 'cad\solidcraft'
      } elseif ($_.Name -match '^SolidWorks') {
        Join-Path $ruleDest 'cad\solidworks'
      } else {
        Join-Path $projRulesRoot $slug
      }
      $rr = New-JunctionSafe $dest $_.FullName
      switch ($rr) {
        'linked' { $ruleStats.linked++ }
        'exists' { $ruleStats.exists++ }
        'skip-real' { $ruleStats.skip++ }
      }
    }
  }
}

# --- Agents: nested by category + flat shim for discovery ---
$agentStats = [ordered]@{ copied = 0; exists = 0; nested = 0 }
$flatClaimed = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)

function Add-CategorizedAgent([string]$Category, [string]$FileName, [string]$From) {
  if (-not (Test-Path -LiteralPath $From)) { return }
  if (-not $FileName.EndsWith('.md')) { $FileName = "$FileName.md" }
  $nestedTo = Join-Path $agentDest (Join-Path $Category $FileName)
  $r = Copy-FileSafe $From $nestedTo
  if ($r -eq 'copied') { $script:agentStats.copied++; $script:agentStats.nested++ } else { $script:agentStats.exists++ }

  # Flat shim for Cursor discovery
  $flatName = $FileName
  if ($flatClaimed.Contains($flatName)) {
    $base = [IO.Path]::GetFileNameWithoutExtension($FileName)
    $flatName = "$(Get-ProjectSlug $Category)-$base.md"
    $i = 2
    while ($flatClaimed.Contains($flatName)) {
      $flatName = "$(Get-ProjectSlug $Category)-$base-$i.md"
      $i++
    }
  }
  [void]$flatClaimed.Add($flatName)
  $flatTo = Join-Path $agentDest $flatName
  $r2 = Copy-FileSafe $From $flatTo
  if ($r2 -eq 'copied') { $script:agentStats.copied++ } else { $script:agentStats.exists++ }
}

# Remove previous flat-only harvested agent copies carefully? Keep/overwrite via Copy-FileSafe.

Get-ChildItem -LiteralPath (Join-Path $Root 'packs\canonical\agents') -File -Filter *.md -ErrorAction SilentlyContinue | ForEach-Object {
  $cat = 'harness'
  switch -Regex ($_.BaseName) {
    'gamedev' { $cat = 'gamedev' }
    'aws' { $cat = 'aws' }
    'ui-ux|ui-ux-designer' { $cat = 'ui-ux' }
    'superpowers' { $cat = 'superpowers' }
    'coding' { $cat = 'coding' }
    'robotics' { $cat = 'robotics' }
    'algorithms' { $cat = 'algorithms' }
    'computer-vision' { $cat = 'computer-vision' }
    'claude-templates' { $cat = 'claude-templates' }
    'harness' { $cat = 'harness' }
  }
  Add-CategorizedAgent $cat $_.Name $_.FullName
}

Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains') -Directory -ErrorAction SilentlyContinue | ForEach-Object {
  $dom = $_.Name
  $agentsDir = Join-Path $_.FullName 'agents'
  if (-not (Test-Path -LiteralPath $agentsDir)) { return }
  $cat = switch ($dom) {
    'gamedev' { 'gamedev' }
    'aws' { 'aws' }
    'ui-ux' { 'ui-ux' }
    'superpowers' { 'superpowers' }
    'coding' { 'coding' }
    'robotics' { 'robotics' }
    'algorithms' { 'algorithms' }
    'computer-vision' { 'computer-vision' }
    'claude-templates' { 'claude-templates' }
    default { $dom }
  }
  Get-ChildItem -LiteralPath $agentsDir -File -Filter *.md | ForEach-Object {
    Add-CategorizedAgent $cat $_.Name $_.FullName
  }
}

if (-not $SkipHarvested) {
  $harvAgents = Join-Path $Root 'packs\harvested\agents'
  if (Test-Path -LiteralPath $harvAgents) {
    Get-ChildItem -LiteralPath $harvAgents -Directory | ForEach-Object {
      $proj = $_.Name
      $cat = if ($proj -eq 'SolidCraft') { 'cad\solidcraft' }
        elseif ($proj -match '^SolidWorks') { 'cad\solidworks' }
        elseif ($proj -eq 'Plane Seat') { 'projects\plane-seat' }
        else { "projects\$(Get-ProjectSlug $proj)" }
      Get-ChildItem -LiteralPath $_.FullName -File -Filter *.md | ForEach-Object {
        Add-CategorizedAgent $cat $_.Name $_.FullName
      }
    }
  }
}

function Count-SkillDirs([string]$path) {
  if (-not (Test-Path -LiteralPath $path)) { return 0 }
  $n = 0
  Get-ChildItem -LiteralPath $path -Directory -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
    # Count only the skill folder itself (contains SKILL.md), do not descend into junction targets' children
    if (Test-Reparse $_.FullName) {
      if (Test-Path -LiteralPath (Join-Path $_.FullName 'SKILL.md')) { $n++ }
    } elseif (Test-Path -LiteralPath (Join-Path $_.FullName 'SKILL.md')) {
      $n++
    }
  }
  return $n
}

# Write live category index
$indexPath = Join-Path $skillDest 'CATEGORIES.md'
$catCounts = [ordered]@{}
Get-ChildItem -LiteralPath $skillDest -Directory -ErrorAction SilentlyContinue | ForEach-Object {
  if ($_.Name -in @('_harvested')) { return }
  $catCounts[$_.Name] = Count-SkillDirs $_.FullName
}
$liveSkillDirs = $claimedKeys.Count
$lines = @(
  '# Live skill categories',
  '',
  'Generated by `scripts/sync-cursor-live.ps1`. Source of truth: `packs/`.',
  '',
  '| Category | Skills |',
  '|---|---:|'
)
foreach ($k in $catCounts.Keys) {
  $lines += "| ``$k/`` | $($catCounts[$k]) |"
}
$lines += ''
$lines += "Total categorized skill links: $liveSkillDirs"
Set-Content -LiteralPath $indexPath -Value ($lines -join "`n") -Encoding UTF8

$liveAgentFiles = @(Get-ChildItem -LiteralPath $agentDest -Recurse -File -Filter *.md -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -ne 'CATEGORIES.md' }).Count
$topCats = @($catCounts.Keys)

Write-Host ("skills: linked={0} exists={1} skip-real={2} missing={3} categorized={4}" -f `
  $skillStats.linked, $skillStats.exists, $skillStats.skip, $skillStats.missing, $liveSkillDirs) -ForegroundColor Green
Write-Host ("rules:  linked={0} exists={1} skip={2} copied={3}" -f `
  $ruleStats.linked, $ruleStats.exists, $ruleStats.skip, $ruleStats.copied) -ForegroundColor Green
Write-Host ("agents: copied={0} exists={1} totalMd={2}" -f `
  $agentStats.copied, $agentStats.exists, $liveAgentFiles) -ForegroundColor Green
Write-Host ("categories: {0}" -f ($topCats -join ', ')) -ForegroundColor Cyan

# Restore completeness checks
$scCount = @(Get-ChildItem (Join-Path $skillDest 'cad\solidcraft') -Directory -EA SilentlyContinue).Count
$swCount = @(Get-ChildItem (Join-Path $skillDest 'cad\solidworks') -Directory -EA SilentlyContinue).Count
$fuCount = @(Get-ChildItem (Join-Path $skillDest 'cad\fusion') -Directory -EA SilentlyContinue).Count
$gdCount = @(Get-ChildItem (Join-Path $skillDest 'gamedev') -Directory -EA SilentlyContinue).Count
$codingCount = @(Get-ChildItem (Join-Path $skillDest 'coding') -Directory -EA SilentlyContinue).Count
$roboticsCount = @(Get-ChildItem (Join-Path $skillDest 'robotics') -Directory -EA SilentlyContinue).Count
$algorithmsCount = @(Get-ChildItem (Join-Path $skillDest 'algorithms') -Directory -EA SilentlyContinue).Count
$cvCount = @(Get-ChildItem (Join-Path $skillDest 'computer-vision') -Directory -EA SilentlyContinue).Count
Write-Host "cad/solidcraft=$scCount cad/solidworks=$swCount cad/fusion=$fuCount gamedev=$gdCount coding=$codingCount robotics=$roboticsCount algorithms=$algorithmsCount computer-vision=$cvCount" -ForegroundColor Cyan

if ($liveSkillDirs -lt 1500) {
  Write-Host "WARNING: categorized skill count low ($liveSkillDirs). Expected ~2000+ with SolidCraft+SolidWorks+templates." -ForegroundColor Yellow
  exit 2
}
if ($scCount -lt 300 -or $swCount -lt 300) {
  Write-Host "WARNING: CAD folders incomplete (solidcraft=$scCount solidworks=$swCount)." -ForegroundColor Yellow
  exit 2
}

Write-Host "DONE" -ForegroundColor Green
exit 0
