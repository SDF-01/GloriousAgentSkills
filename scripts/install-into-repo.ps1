# Thin-install curated Agent Dev Ops packs into a target Git/app repo.
# Defaults to the current directory when -RepoPath is omitted (easy /equip trigger).
# -ExtraSkills: comma-separated skill folder names beyond the profile set (/equip-inspect).
[CmdletBinding()]
param(
  [string]$RepoPath = '',
  [ValidateSet('minimal', 'standard', 'frontend', 'fullstack', 'gamedev', 'aws', 'cad', 'computer-vision', 'engineer')]
  [string]$Profile = 'standard',
  [string]$ExtraSkills = '',
  [switch]$Force,
  [switch]$AllComputerVision
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

if ([string]::IsNullOrWhiteSpace($RepoPath)) {
  $RepoPath = (Get-Location).Path
  Write-Host "RepoPath defaulted to current directory: $RepoPath" -ForegroundColor DarkGray
}
if (-not (Test-Path -LiteralPath $RepoPath)) {
  throw "RepoPath not found: $RepoPath"
}
$RepoPath = (Resolve-Path -LiteralPath $RepoPath).Path

if ($RepoPath -eq $Root) {
  throw "Refusing to install into the harness itself ($RepoPath)."
}

function Copy-FileSafe([string]$From, [string]$To) {
  if (-not (Test-Path -LiteralPath $From)) { return $false }
  $dir = Split-Path -Parent $To
  if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  if ((Test-Path -LiteralPath $To) -and -not $Force) {
    Write-Host "skip exists $To" -ForegroundColor DarkYellow
    return $false
  }
  Copy-Item -LiteralPath $From -Destination $To -Force
  Write-Host "copy $To" -ForegroundColor Green
  return $true
}

function Copy-Skill([string]$SkillName, [string]$SourceRoot) {
  $from = Join-Path $SourceRoot $SkillName
  if (-not (Test-Path -LiteralPath $from)) {
    $hit = Get-ChildItem -LiteralPath $SourceRoot -Recurse -Directory -Filter $SkillName -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($hit) { $from = $hit.FullName } else { Write-Host "missing skill $SkillName" -ForegroundColor DarkYellow; return }
  }
  $to = Join-Path $RepoPath ".cursor\skills\$SkillName"
  Get-ChildItem -LiteralPath $from -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object { $_.Extension -match '\.(md|mdc|json|yml|yaml|txt|py)$' } |
    ForEach-Object {
      $rel = $_.FullName.Substring($from.Length).TrimStart('\')
      Copy-FileSafe $_.FullName (Join-Path $to $rel) | Out-Null
    }
  $cmd = Join-Path $Root ".cursor\commands\$SkillName.md"
  if (($SkillName.StartsWith('gas-cv-') -or $SkillName.StartsWith('gas-code-') -or $SkillName.StartsWith('gas-design-') -or $SkillName.StartsWith('gas-eng-')) -and (Test-Path -LiteralPath $cmd)) {
    Copy-FileSafe $cmd (Join-Path $RepoPath ".cursor\commands\$SkillName.md") | Out-Null
  }
}

function Copy-NamedSkills([string[]]$Names, [string[]]$Roots) {
  foreach ($s in $Names) {
    $done = $false
    foreach ($rootDir in $Roots) {
      if (-not (Test-Path -LiteralPath $rootDir)) { continue }
      $direct = Join-Path $rootDir $s
      if (Test-Path -LiteralPath $direct) {
        Copy-Skill $s $rootDir
        $done = $true
        break
      }
    }
    if (-not $done) {
      foreach ($rootDir in $Roots) {
        if (-not (Test-Path -LiteralPath $rootDir)) { continue }
        $hit = Get-ChildItem -LiteralPath $rootDir -Recurse -Directory -Filter $s -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($hit) {
          Copy-Skill $s $rootDir
          $done = $true
          break
        }
      }
    }
    if (-not $done) { Write-Host "missing skill $s" -ForegroundColor DarkYellow }
  }
}

Write-Host "Installing profile='$Profile' into $RepoPath" -ForegroundColor Cyan

$pointer = @"
---
description: Rules/skills installed from Agent Dev Ops master harness
alwaysApply: true
---

This project's agent config was installed from Agent Dev Ops.
Prefer updating the master harness, then re-running install-into-repo.ps1.
"@
$pointerPath = Join-Path $RepoPath '.cursor\rules\from-agent-dev-ops.mdc'
if ((Test-Path -LiteralPath $pointerPath) -and -not $Force) {
  Write-Host "skip exists $pointerPath" -ForegroundColor DarkYellow
} else {
  $dir = Split-Path -Parent $pointerPath
  if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
  Set-Content -LiteralPath $pointerPath -Value $pointer -Encoding UTF8
  Write-Host "write $pointerPath" -ForegroundColor Green
}

$canonicalSkills = Join-Path $Root 'packs\canonical\skills'
$uiSkills = Join-Path $Root 'packs\domains\ui-ux\skills'
$gameSkills = Join-Path $Root 'packs\domains\gamedev\skills'
$awsSkills = Join-Path $Root 'packs\domains\aws\skills'
$spSkills = Join-Path $Root 'packs\domains\superpowers\skills'
$designDomain = Join-Path $Root 'packs\domains\design'
$cvSkills = Join-Path $Root 'packs\domains\computer-vision\skills'
$cvFoundationSkills = Join-Path $Root 'packs\domains\computer-vision\foundation\skills'
$codingDomain = Join-Path $Root 'packs\domains\coding'
$cvDomain = Join-Path $Root 'packs\domains\computer-vision'
$engDomain = Join-Path $Root 'packs\domains\engineering'

$standardSkills = @(
  'global-task-completion-checklist',
  'global-project-structure-awareness',
  'global-no-duplicate-implementations',
  'security-sensitive-data-handling',
  'security-no-destructive-commands',
  'testing-test-before-complete',
  'deployment-git-hygiene',
  'deployment-project-connections-required'
)
$frontendSkills = @(
  'ui-ux-pro-max',
  'ui-design',
  'ui-component-design',
  'frontend-accessibility-standard',
  'frontend-responsive-design-standard'
)
$fullstackSkills = @(
  'backend-api-contract-standard',
  'backend-error-handling-standard',
  'fullstack-environment-config-standard'
)
# Representative gamedev starter set (not all 355)
$gamedevSkills = @(
  'godot-gdscript',
  'godot-2d-movement',
  'unity-csharp-scripting',
  'game-feel',
  'create-game-assets',
  'phaser-core'
)
$awsStarter = @(
  'aws-auth',
  'aws-iam',
  'aws-compute',
  'aws-serverless',
  'aws-security',
  'signing-in-to-aws'
)
$computerVisionStarter = @(
  'gas-cv-assess-existing',
  'gas-cv-improve-loop',
  'gas-cv-framework-map',
  'gas-cv-metrics',
  'gas-cv-model-selection',
  'gas-cv-foundation-flywheel',
  'gas-cv-fm-router'
)

switch ($Profile) {
  'minimal' { }
  'standard' {
    Copy-NamedSkills $standardSkills @($canonicalSkills)
  }
  'frontend' {
    Copy-NamedSkills ($standardSkills + $frontendSkills) @($uiSkills, $canonicalSkills)
  }
  'fullstack' {
    Copy-NamedSkills ($standardSkills + $frontendSkills + $fullstackSkills) @($uiSkills, $canonicalSkills)
  }
  'gamedev' {
    Copy-NamedSkills ($standardSkills + $gamedevSkills) @($gameSkills, $canonicalSkills)
    $rule = Join-Path $Root 'packs\domains\gamedev\rules\gamedev-domain.mdc'
    Copy-FileSafe $rule (Join-Path $RepoPath '.cursor\rules\gamedev-domain.mdc') | Out-Null
    $agent = Join-Path $Root 'packs\domains\gamedev\agents\gamedev-specialist.md'
    Copy-FileSafe $agent (Join-Path $RepoPath '.cursor\agents\gamedev-specialist.md') | Out-Null
  }
  'aws' {
    Copy-NamedSkills ($standardSkills + $awsStarter) @($awsSkills, $canonicalSkills)
    $rule = Join-Path $Root 'packs\domains\aws\rules\aws-domain.mdc'
    Copy-FileSafe $rule (Join-Path $RepoPath '.cursor\rules\aws-domain.mdc') | Out-Null
    $agent = Join-Path $Root 'packs\domains\aws\agents\aws-specialist.md'
    Copy-FileSafe $agent (Join-Path $RepoPath '.cursor\agents\aws-specialist.md') | Out-Null
  }
  'cad' {
    Copy-NamedSkills $standardSkills @($canonicalSkills)
    $cadBridge = @"
---
description: CAD work should use Agent Dev Ops CAD skill categories
alwaysApply: true
---

For SolidCraft / SolidWorks / Fusion work, open skills under Agent Dev Ops:
- ``.cursor/skills/cad/solidcraft/``
- ``.cursor/skills/cad/solidworks/``
- ``.cursor/skills/cad/fusion/``

Harness root: ``$Root``
Do not copy the full CAD skill trees into this app.
"@
    $cadRulePath = Join-Path $RepoPath '.cursor\rules\cad-domain.mdc'
    $cadRuleDir = Split-Path -Parent $cadRulePath
    if (-not (Test-Path -LiteralPath $cadRuleDir)) { New-Item -ItemType Directory -Force -Path $cadRuleDir | Out-Null }
    if ((Test-Path -LiteralPath $cadRulePath) -and -not $Force) {
      Write-Host "skip exists $cadRulePath" -ForegroundColor DarkYellow
    } else {
      Set-Content -LiteralPath $cadRulePath -Value $cadBridge -Encoding UTF8
      Write-Host "write $cadRulePath" -ForegroundColor Green
    }
    # Prefer SolidCraft chief-engineer agent if present
    $chief = Join-Path $Root 'packs\harvested\agents\SolidCraft\chief-engineer.md'
    if (Test-Path -LiteralPath $chief) {
      Copy-FileSafe $chief (Join-Path $RepoPath '.cursor\agents\chief-engineer.md') | Out-Null
    }
  }
  'engineer' {
    Copy-NamedSkills $standardSkills @($canonicalSkills)
    $engNames = @(
      Get-ChildItem -LiteralPath $engDomain -Recurse -File -Filter SKILL.md -ErrorAction SilentlyContinue |
        ForEach-Object { $_.Directory.Name } |
        Select-Object -Unique
    )
    Copy-NamedSkills $engNames @($engDomain)
    # Always-on: alwaysApply rules for Cursor, UserPromptSubmit hook for Claude Code.
    foreach ($rule in @('gas-eng-prompt-refiner.mdc', 'gas-eng-de-slop.mdc', 'engineering-domain.mdc')) {
      Copy-FileSafe (Join-Path $engDomain "rules\$rule") (Join-Path $RepoPath ".cursor\rules\$rule") | Out-Null
    }
    Copy-FileSafe (Join-Path $engDomain 'agents\engineer-specialist.md') (Join-Path $RepoPath '.cursor\agents\engineer-specialist.md') | Out-Null
    Copy-FileSafe (Join-Path $engDomain 'hooks\gas-eng-always-on.js') (Join-Path $RepoPath '.claude\hooks\gas-eng-always-on.js') | Out-Null
    $snippet = Join-Path $engDomain 'hooks\claude-settings.snippet.json'
    Copy-FileSafe $snippet (Join-Path $RepoPath '.claude\hooks\claude-settings.snippet.json') | Out-Null
    $claudeSettings = Join-Path $RepoPath '.claude\settings.json'
    if (Test-Path -LiteralPath $claudeSettings) {
      Write-Host "keep $claudeSettings : merge .claude\hooks\claude-settings.snippet.json into it to run the hook" -ForegroundColor DarkYellow
    } else {
      Copy-Item -LiteralPath $snippet -Destination $claudeSettings
      Write-Host "write $claudeSettings" -ForegroundColor Green
    }
  }
  'computer-vision' {
    Copy-NamedSkills ($standardSkills + $computerVisionStarter) @($cvDomain, $canonicalSkills)
    $rule = Join-Path $Root 'packs\domains\computer-vision\rules\computer-vision-domain.mdc'
    Copy-FileSafe $rule (Join-Path $RepoPath '.cursor\rules\computer-vision-domain.mdc') | Out-Null
    $agent = Join-Path $Root 'packs\domains\computer-vision\agents\computer-vision-specialist.md'
    Copy-FileSafe $agent (Join-Path $RepoPath '.cursor\agents\computer-vision-specialist.md') | Out-Null
    Copy-FileSafe (Join-Path $cvDomain 'GETTING-STARTED.md') (Join-Path $RepoPath '.cursor\computer-vision\GETTING-STARTED.md') | Out-Null
  }
}

if ($AllComputerVision) {
  if (-not (Test-Path -LiteralPath $cvDomain)) { throw "Computer vision domain not found: $cvDomain" }
  $cvNames = @(
    Get-ChildItem -LiteralPath $cvDomain -Recurse -File -Filter SKILL.md -ErrorAction SilentlyContinue |
      ForEach-Object { $_.Directory.Name } |
      Select-Object -Unique
  )
  Write-Host "All computer-vision skills ($($cvNames.Count))" -ForegroundColor Cyan
  Copy-NamedSkills $cvNames @($cvDomain)
  Copy-FileSafe (Join-Path $cvDomain 'GETTING-STARTED.md') (Join-Path $RepoPath '.cursor\computer-vision\GETTING-STARTED.md') | Out-Null
}

if ($Profile -eq 'frontend' -or $Profile -eq 'fullstack') {
  $rule = Join-Path $Root 'packs\domains\ui-ux\rules\ui-ux-domain.mdc'
  Copy-FileSafe $rule (Join-Path $RepoPath '.cursor\rules\ui-ux-domain.mdc') | Out-Null
  $agent = Join-Path $Root 'packs\domains\ui-ux\agents\ui-ux-specialist.md'
  Copy-FileSafe $agent (Join-Path $RepoPath '.cursor\agents\ui-ux-specialist.md') | Out-Null
}

# Optional extras from /equip-inspect (thin add-ons on top of the profile)
$extraList = @()
if (-not [string]::IsNullOrWhiteSpace($ExtraSkills)) {
  $extraList = $ExtraSkills.Split(',') |
    ForEach-Object { $_.Trim() } |
    Where-Object { $_ -ne '' } |
    Select-Object -Unique
}
if ($extraList.Count -gt 0) {
  Write-Host "Extra skills ($($extraList.Count)): $($extraList -join ', ')" -ForegroundColor Cyan
  $extraRoots = @(
    $canonicalSkills,
    $uiSkills,
    $gameSkills,
    $awsSkills,
    $spSkills,
    $designDomain,
    $cvDomain,
    $cvSkills,
    $cvFoundationSkills,
    $codingDomain,
    $engDomain,
    (Join-Path $Root 'packs\domains\claude-templates\skills'),
    (Join-Path $Root '.cursor\skills')
  )
  Copy-NamedSkills $extraList $extraRoots
}

# High-value always-apply rules from user-global harvest
$userGlobal = Join-Path $Root 'packs\harvested\rules\_user-global'
if (($Profile -ne 'minimal') -and (Test-Path -LiteralPath $userGlobal)) {
  $ruleNames = @(
    'task-completion-checklist.mdc',
    'no-destructive-commands.mdc',
    'sensitive-data-handling.mdc',
    'project-structure-awareness.mdc',
    'git-hygiene.mdc'
  )
  Get-ChildItem -LiteralPath $userGlobal -Recurse -File -Filter *.mdc -ErrorAction SilentlyContinue |
    Where-Object { $ruleNames -contains $_.Name } |
    ForEach-Object {
      Copy-FileSafe $_.FullName (Join-Path $RepoPath ".cursor\rules\$($_.Name)") | Out-Null
    }
}

Write-Host "Done. Review $RepoPath\.cursor then reload the Cursor window if the target is open." -ForegroundColor Cyan
Write-Host "Full domain catalogs stay in Agent Dev Ops packs/domains/*/ENGAGE.md" -ForegroundColor DarkGray
