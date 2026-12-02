# Validates Agent Dev Ops master harness layout.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$failed = 0

function Ok([string]$msg) { Write-Host "OK  $msg" -ForegroundColor Green }
function Bad([string]$msg) { Write-Host "BAD $msg" -ForegroundColor Red; $script:failed++ }
function Info([string]$msg) { Write-Host "..  $msg" -ForegroundColor DarkGray }

Write-Host "Agent Dev Ops doctor" -ForegroundColor Cyan
Write-Host "root: $Root"

$requiredDirs = @(
  '.cursor\rules',
  '.cursor\skills',
  '.cursor\agents',
  '.claude',
  '.claude-plugin',
  '.antigravity-plugin',
  '.codex',
  '.codex-plugin',
  '.devin-plugin',
  '.hermes-plugin',
  '.kimi-plugin',
  '.muse-plugin',
  '.opencode',
  '.gemini',
  '.agents\skills',
  'skills',
  'packs\canonical\skills',
  'packs\canonical\rules',
  'packs\canonical\agents',
  'packs\domains\gamedev\skills',
  'packs\domains\ui-ux\skills',
  'packs\domains\superpowers\skills',
  'packs\domains\aws\skills',
  'packs\domains\claude-templates\skills',
  'packs\runtimes\claude\templates',
  'packs\runtimes\antigravity',
  'packs\runtimes\codex\adapters',
  'packs\runtimes\gemini\adapters',
  'packs\runtimes\antigravity\adapters',
  'packs\runtimes\kimi\adapters',
  'packs\harvested\skills',
  'packs\harvested\rules',
  'packs\harvested\agents',
  'training',
  'scripts'
)
foreach ($rel in $requiredDirs) {
  $p = Join-Path $Root $rel
  if (Test-Path -LiteralPath $p) { Ok $rel } else { Bad "missing $rel" }
}

# Optional: machine-local MCP guidance (Agent Dev Ops laptop trees only; not shipped publicly).
$optionalMcp = @(
  'mcp',
  'mcp\GUIDANCE.md',
  'mcp\allowlist.md'
)
foreach ($rel in $optionalMcp) {
  $p = Join-Path $Root $rel
  if (Test-Path -LiteralPath $p) { Ok "$rel (local)" }
}

$requiredFiles = @(
  'README.md',
  'AGENTS.md',
  'START_HERE.md',
  'packs\README.md',
  '.cursor\rules\master-harness.mdc',
  '.cursor\rules\auto-engage-routing.mdc',
  '.cursor\skills\install-master-pack\SKILL.md',
  '.claude\CLAUDE.md',
  '.antigravity-plugin\plugin.json',
  '.codex-plugin\plugin.json',
  'RUNTIMES.md',
  'scripts\install-into-repo.ps1'
)
foreach ($rel in $requiredFiles) {
  $p = Join-Path $Root $rel
  if (Test-Path -LiteralPath $p) { Ok $rel } else { Bad "missing $rel" }
}

# Old layout must be gone (avoid dual trees).
# Note: root `skills/` is intentional for Antigravity discovery (Windows is case-insensitive,
# so do not treat it as the retired top-level `Skills/` harvest folder).
$legacy = @(
  'cursor-skills-pack',
  'cursor-rules-pack',
  'cursor-agents-pack'
)
foreach ($rel in $legacy) {
  $p = Join-Path $Root $rel
  if (Test-Path -LiteralPath $p) { Bad "legacy path still present: $rel (should live under packs/)" }
  else { Ok "no legacy $rel" }
}
foreach ($retiredHarvest in @('Skills\harvested', 'Rules\harvested', 'agents\harvested')) {
  # Only flag if it looks like the old harvest tree (has project subdirs) AND packs copy is missing.
  $old = Join-Path $Root $retiredHarvest
  if (Test-Path -LiteralPath $old) {
    $kids = @(Get-ChildItem -LiteralPath $old -Directory -ErrorAction SilentlyContinue)
    if ($kids.Count -gt 3) {
      Bad "legacy harvest still present: $retiredHarvest (move under packs/harvested/)"
    }
  }
}

$skillCount = @(Get-ChildItem -LiteralPath (Join-Path $Root 'packs\canonical\skills') -Directory -ErrorAction SilentlyContinue).Count
$ruleCount = @(Get-ChildItem -LiteralPath (Join-Path $Root 'packs\canonical\rules') -Recurse -File -Filter *.mdc -ErrorAction SilentlyContinue).Count
$agentCount = @(Get-ChildItem -LiteralPath (Join-Path $Root 'packs\canonical\agents') -File -ErrorAction SilentlyContinue).Count
Info "canonical skills: $skillCount"
Info "canonical rules (.mdc): $ruleCount"
Info "canonical agents: $agentCount"
Info "gamedev skills: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains\gamedev\skills') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"
Info "ui-ux skills: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains\ui-ux\skills') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"
Info "superpowers skills: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains\superpowers\skills') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"
Info "aws skills: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains\aws\skills') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"
Info "computer-vision skills: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains\computer-vision\skills') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"
Info "computer-vision foundation skills: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains\computer-vision\foundation\skills') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"
Info "claude-templates skills: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\domains\claude-templates\skills') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"
Info "harvested skill projects: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\harvested\skills') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"
Info "harvested rule projects: $((Get-ChildItem -LiteralPath (Join-Path $Root 'packs\harvested\rules') -Directory -ErrorAction SilentlyContinue | Measure-Object).Count)"

function Count-LiveSkillDirs([string]$skillsRoot) {
  $n = 0
  if (-not (Test-Path -LiteralPath $skillsRoot)) { return 0 }
  Get-ChildItem -LiteralPath $skillsRoot -Directory -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
    $isReparse = [bool]($_.Attributes -band [IO.FileAttributes]::ReparsePoint)
    if ($isReparse -and (Test-Path -LiteralPath (Join-Path $_.FullName 'SKILL.md'))) { $n++ }
    elseif ((-not $isReparse) -and (Test-Path -LiteralPath (Join-Path $_.FullName 'SKILL.md'))) { $n++ }
  }
  return $n
}
$liveSkillDirs = Count-LiveSkillDirs (Join-Path $Root '.cursor\skills')
$liveAgents = @(Get-ChildItem -LiteralPath (Join-Path $Root '.cursor\agents') -Recurse -File -Filter *.md -ErrorAction SilentlyContinue).Count
Info "live .cursor/skills categorized dirs: $liveSkillDirs"
Info "live .cursor/agents md files: $liveAgents"
if ($liveSkillDirs -lt 1500) {
  Bad "live .cursor/skills too thin ($liveSkillDirs). Run scripts\sync-cursor-live.ps1"
} else {
  Ok "live .cursor/skills categorized mirror present ($liveSkillDirs)"
}
foreach ($cat in @('gamedev', 'cad\solidcraft', 'cad\solidworks', 'cad\fusion', 'aws', 'ui-ux', 'superpowers', 'platform', 'claude-templates')) {
  $p = Join-Path $Root ".cursor\skills\$cat"
  if (Test-Path -LiteralPath $p) { Ok "category .cursor/skills/$cat" }
  else { Bad "missing category .cursor/skills/$cat (run sync-cursor-live.ps1)" }
}
$sc = @(Get-ChildItem -LiteralPath (Join-Path $Root '.cursor\skills\cad\solidcraft') -Directory -ErrorAction SilentlyContinue).Count
$sw = @(Get-ChildItem -LiteralPath (Join-Path $Root '.cursor\skills\cad\solidworks') -Directory -ErrorAction SilentlyContinue).Count
Info "cad solidcraft=$sc solidworks=$sw"
if ($sc -lt 300 -or $sw -lt 300) {
  Bad "CAD skill categories incomplete (solidcraft=$sc solidworks=$sw)"
} else {
  Ok "CAD skill categories complete"
}
if (-not (Test-Path -LiteralPath (Join-Path $Root '.cursor\rules\_user-global'))) {
  Bad "missing .cursor/rules/_user-global (run sync-cursor-live.ps1)"
} else {
  Ok '.cursor/rules/_user-global'
}
if (-not (Test-Path -LiteralPath (Join-Path $Root '.cursor\rules\_harvested'))) {
  Bad "missing .cursor/rules/_harvested (run sync-cursor-live.ps1)"
} else {
  Ok '.cursor/rules/_harvested'
}
if (-not (Test-Path -LiteralPath (Join-Path $Root 'scripts\sync-cursor-live.ps1'))) {
  Bad 'missing scripts\sync-cursor-live.ps1'
} else {
  Ok 'scripts\sync-cursor-live.ps1'
}

foreach ($engage in @(
  'packs\domains\README.md',
  'packs\domains\gamedev\ENGAGE.md',
  'packs\domains\ui-ux\ENGAGE.md',
  'packs\domains\superpowers\ENGAGE.md',
  'packs\domains\aws\ENGAGE.md',
  'packs\domains\computer-vision\ENGAGE.md',
  'packs\domains\computer-vision\GETTING-STARTED.md',
  'packs\domains\computer-vision\AUDIT.md',
  'packs\domains\computer-vision\FRONTIER-RESEARCH.md',
  'packs\domains\computer-vision\validate_pack.py',
  'packs\domains\computer-vision\foundation\ENGAGE.md',
  'packs\domains\computer-vision\improve\ENGAGE.md',
  'packs\domains\computer-vision\effects\ENGAGE.md',
  'packs\domains\computer-vision\evals\ENGAGE.md',
  'packs\domains\computer-vision\video\ENGAGE.md',
  'packs\domains\computer-vision\training\ENGAGE.md',
  'packs\domains\computer-vision\ocr\ENGAGE.md',
  'packs\domains\computer-vision\runtimes\ENGAGE.md',
  'packs\domains\computer-vision\verticals\ENGAGE.md',
  'packs\domains\computer-vision\adapters\ENGAGE.md',
  'packs\domains\computer-vision\data\ENGAGE.md',
  'packs\domains\computer-vision\deploy\ENGAGE.md',
  'packs\domains\computer-vision\spatial\ENGAGE.md',
  'packs\domains\computer-vision\governance\ENGAGE.md',
  'packs\domains\claude-templates\ENGAGE.md',
  'packs\runtimes\ADAPTERS.md'
)) {
  $p = Join-Path $Root $engage
  if (Test-Path -LiteralPath $p) { Ok $engage } else { Bad "missing $engage" }
}

if ($failed -gt 0) {
  Write-Host "FAILED ($failed)" -ForegroundColor Red
  exit 1
}
Write-Host "PASSED" -ForegroundColor Green
exit 0
