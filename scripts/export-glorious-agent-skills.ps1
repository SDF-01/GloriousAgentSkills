# Export GloriousAgentSkills: full Agent Dev Ops harness minus personal/host-only content.
# Ships the same folder layout (runtimes, packs, scripts, mcp, training, …).
# Excludes: packs/harvested, per-project Cursor rules, CAD machine packs, Engawa,
# domain vendor trees (skills are materialized), secrets, and node_modules.
[CmdletBinding()]
param(
  [string]$OutDir = '',
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

if ([string]::IsNullOrWhiteSpace($OutDir)) {
  $OutDir = Join-Path (Split-Path -Parent $Root) 'GloriousAgentSkills'
}

# Directory names never copied at any depth.
$ExcludeDirNamesAlways = @(
  '.git',
  'node_modules',
  '.habblaud',
  'harvested',
  '_harvested',
  '_user-global',
  'vendor'      # large third-party dumps; skill content is materialized from junctions
)

# Only skip these under .cursor/rules (personal / machine-local Cursor rules).
$ExcludeCursorRulesDirs = @(
  'projects',   # per-app rules
  'cad'         # SolidWorks/Fusion/SolidCraft live rules
)

# Top-level items never copied from the harness root.
$ExcludeRootNames = @(
  '.git',
  'node_modules',
  '.habblaud',
  '.env',
  'GloriousAgentSkills' # never nest
)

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

function Get-ReparseTarget([string]$p) {
  $item = Get-Item -LiteralPath $p -Force
  $t = $item.Target
  if ($t -is [array]) { return [string]$t[0] }
  return [string]$t
}

function Should-SkipDir([string]$name, [string]$fromParent) {
  if ($ExcludeDirNamesAlways -contains $name) { return $true }
  # Personal Cursor rule trees only under .cursor/rules
  $norm = $fromParent -replace '/', '\'
  if ($norm -match '\\.cursor\\rules$' -and ($ExcludeCursorRulesDirs -contains $name)) {
    return $true
  }
  return $false
}

function Copy-TreeMaterialize([string]$From, [string]$To) {
  if (-not (Test-Path -LiteralPath $From)) { return }
  Ensure-Dir $To

  Get-ChildItem -LiteralPath $From -Force -ErrorAction SilentlyContinue | ForEach-Object {
    $name = $_.Name
    if ($_.PSIsContainer -and (Should-SkipDir $name $From)) { return }

    $dest = Join-Path $To $name

    if ($_.PSIsContainer) {
      if (Test-Reparse $_.FullName) {
        $target = Get-ReparseTarget $_.FullName
        if ([string]::IsNullOrWhiteSpace($target) -or -not (Test-Path -LiteralPath $target)) {
          Write-Warning "Skip broken junction: $($_.FullName)"
          return
        }
        # Materialize junction/symlink directory as real files (portable for git).
        Copy-TreeMaterialize $target $dest
      } else {
        Copy-TreeMaterialize $_.FullName $dest
      }
    } else {
      if ($name -like '.env*') { return }
      if ($name -match '\.(pem|key)$') { return }
      if (Test-Reparse $_.FullName) {
        $target = Get-ReparseTarget $_.FullName
        if ([string]::IsNullOrWhiteSpace($target) -or -not (Test-Path -LiteralPath $target)) {
          Write-Warning "Skip broken file link: $($_.FullName)"
          return
        }
        Ensure-Dir (Split-Path -Parent $dest)
        Copy-Item -LiteralPath $target -Destination $dest -Force
      } else {
        Ensure-Dir (Split-Path -Parent $dest)
        Copy-Item -LiteralPath $_.FullName -Destination $dest -Force
      }
    }
  }
}

if (Test-Path -LiteralPath $OutDir) {
  if (-not $Force) {
    throw "OutDir exists: $OutDir. Pass -Force to refresh."
  }
  Write-Host "Refreshing $OutDir ..." -ForegroundColor Yellow
  # Remove tracked content but keep .git if this is the published clone.
  Get-ChildItem -LiteralPath $OutDir -Force | ForEach-Object {
    if ($_.Name -eq '.git') { return }
    if ($_.PSIsContainer) {
      Remove-Item -LiteralPath $_.FullName -Recurse -Force
    } else {
      Remove-Item -LiteralPath $_.FullName -Force
    }
  }
} else {
  New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
}

Write-Host "Exporting full GloriousAgentSkills harness -> $OutDir" -ForegroundColor Cyan

# --- packs (library) ---
$packsOut = Join-Path $OutDir 'packs'
Ensure-Dir $packsOut
Copy-TreeMaterialize (Join-Path $Root 'packs\canonical') (Join-Path $packsOut 'canonical')
Copy-TreeMaterialize (Join-Path $Root 'packs\runtimes') (Join-Path $packsOut 'runtimes')

$domainsSrc = Join-Path $Root 'packs\domains'
$domainsOut = Join-Path $packsOut 'domains'
Ensure-Dir $domainsOut
Get-ChildItem -LiteralPath $domainsSrc -Force -ErrorAction SilentlyContinue | ForEach-Object {
  if (-not $_.PSIsContainer) {
    Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $domainsOut $_.Name) -Force
    return
  }
  # Skip personal / empty staging domains if needed; ship all public domain packs.
  if ($_.Name -eq 'user-skills') {
    # user-skills is mostly a vendor mirror of personal skill installs; skip to avoid dup/bloat.
    return
  }
  Copy-TreeMaterialize $_.FullName (Join-Path $domainsOut $_.Name)
}

# packs root docs (overwrite CATEGORIES with public text later)
foreach ($f in @('README.md', 'CATEGORIES.md')) {
  $src = Join-Path $Root "packs\$f"
  if (Test-Path -LiteralPath $src) {
    Copy-Item -LiteralPath $src -Destination (Join-Path $packsOut $f) -Force
  }
}

$publicCategories = @'
# GloriousAgentSkills categories (public)

Source of truth: `packs/`. After clone, generate the live Cursor skill tree:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1 -SkipHarvested
```

| Category | Role |
|---|---|
| `platform/` | Canonical engineering standards |
| `aws/` | AWS domain |
| `superpowers/` | Planning / TDD / debug workflows |
| `ui-ux/` | UI/UX domain (vendor binaries omitted; skills materialized) |
| `gamedev/` | Gamedev domain (vendor binaries omitted; skills materialized) |
| `claude-templates/` | Specialist catalog (usable from Cursor) |

Also shipped: `packs/runtimes/` (adapters + Claude template archive), all IDE live roots (`.cursor`, `.claude`, `.codex`, …), `scripts/`, `mcp/`, `training/`, `reference/`, `plugins-mirror/`.

Excluded on purpose: `packs/harvested/` (per-project), CAD machine runners, `.cursor/rules/projects`, Engawa/Habblaud, domain `vendor/` trees, secrets.
'@
Set-Content -LiteralPath (Join-Path $packsOut 'CATEGORIES.md') -Value $publicCategories -Encoding UTF8

# --- top-level library / docs folders ---
foreach ($dir in @('mcp', 'training', 'reference', 'plugins-mirror', 'scripts')) {
  Copy-TreeMaterialize (Join-Path $Root $dir) (Join-Path $OutDir $dir)
}

# Public install entrypoint name (keep private script too).
$publicInstall = Join-Path $Root 'scripts\install-into-repo-public.ps1'
if (Test-Path -LiteralPath $publicInstall) {
  Copy-Item -LiteralPath $publicInstall -Destination (Join-Path $OutDir 'scripts\install-into-repo-public.ps1') -Force
}

# --- runtime live roots (same layout as the harness) ---
$runtimeDirs = @(
  '.agents',
  '.antigravity-plugin',
  '.claude',
  '.claude-plugin',
  '.codex',
  '.codex-plugin',
  '.devin-plugin',
  '.gemini',
  '.hermes-plugin',
  '.kimi-plugin',
  '.muse-plugin',
  '.opencode'
)
foreach ($d in $runtimeDirs) {
  $src = Join-Path $Root $d
  if (Test-Path -LiteralPath $src) {
    Write-Host "  copy $d" -ForegroundColor DarkGray
    Copy-TreeMaterialize $src (Join-Path $OutDir $d)
  }
}

# Root skills/ (Antigravity): materialize from targets
Copy-TreeMaterialize (Join-Path $Root 'skills') (Join-Path $OutDir 'skills')

# --- .cursor live surface: ship rules/agents/commands; skills via sync after clone ---
$cursorOut = Join-Path $OutDir '.cursor'
Ensure-Dir $cursorOut
foreach ($sub in @('rules', 'agents', 'commands')) {
  $src = Join-Path $Root ".cursor\$sub"
  if (Test-Path -LiteralPath $src) {
    Copy-TreeMaterialize $src (Join-Path $cursorOut $sub)
  }
}
# Ensure public routing / equip docs win when templates exist.
$tplRouting = Join-Path $Root 'scripts\templates\glorious-auto-engage-routing.mdc'
$tplEquip = Join-Path $Root 'scripts\templates\glorious-equip.md'
if (Test-Path -LiteralPath $tplRouting) {
  Ensure-Dir (Join-Path $cursorOut 'rules')
  Copy-Item -LiteralPath $tplRouting -Destination (Join-Path $cursorOut 'rules\auto-engage-routing.mdc') -Force
}
if (Test-Path -LiteralPath $tplEquip) {
  Ensure-Dir (Join-Path $cursorOut 'commands')
  Copy-Item -LiteralPath $tplEquip -Destination (Join-Path $cursorOut 'commands\equip.md') -Force
}
# Drop any personal leftovers that slipped past name filters.
foreach ($dead in @(
  (Join-Path $cursorOut 'rules\projects'),
  (Join-Path $cursorOut 'rules\_harvested'),
  (Join-Path $cursorOut 'rules\_user-global'),
  (Join-Path $cursorOut 'rules\cad'),
  (Join-Path $cursorOut 'skills\_harvested'),
  (Join-Path $cursorOut 'skills\cad')
)) {
  if (Test-Path -LiteralPath $dead) {
    Remove-Item -LiteralPath $dead -Recurse -Force
  }
}

# --- root files ---
Copy-Item -LiteralPath (Join-Path $Root 'LICENSE-GloriousAgentSkills.txt') -Destination (Join-Path $OutDir 'LICENSE') -Force
Copy-Item -LiteralPath (Join-Path $Root 'scripts\templates\glorious-README.md') -Destination (Join-Path $OutDir 'README.md') -Force
Copy-Item -LiteralPath (Join-Path $Root 'scripts\templates\glorious-AGENTS.md') -Destination (Join-Path $OutDir 'AGENTS.md') -Force
Copy-Item -LiteralPath (Join-Path $Root 'RUNTIMES.md') -Destination (Join-Path $OutDir 'RUNTIMES.md') -Force

$startHere = @'
# START HERE: GloriousAgentSkills

Public portable agent harness by SDF-01. **Primary runtime: Cursor.**

## Layout

| Path | Role |
|---|---|
| `packs/` | Source of truth (canonical + domains + runtimes) |
| `.cursor/` | Cursor live rules/agents/commands (run sync for skills) |
| `.claude/`, `.codex/`, … | Secondary IDE / CLI live entrypoints |
| `scripts/` | sync, equip, doctor, report |
| `mcp/GUIDANCE.md` | MCP allow/deny policy |
| `training/` | Auto-engage and inventory notes |
| `docs/` | Engineer HTML/PDF briefing |

## First commands

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\doctor.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1 -SkipHarvested
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\app" -Profile standard
```

Open the **app repo** in Cursor after equip. Read `README.md` and `RUNTIMES.md` for the full briefing.
'@
Set-Content -LiteralPath (Join-Path $OutDir 'START_HERE.md') -Value $startHere -Encoding UTF8

$gi = @'
.DS_Store
Thumbs.db
__pycache__/
*.pyc
.env
.env.*
*.pem
*.key
node_modules/
.habblaud/
.cursor/skills/
'@
Set-Content -LiteralPath (Join-Path $OutDir '.gitignore') -Value $gi -Encoding UTF8

# Engineer report
$docs = Join-Path $OutDir 'docs'
Ensure-Dir $docs
python (Join-Path $Root 'scripts\build-glorious-report.py') --out-dir $docs
if ($LASTEXITCODE -ne 0) {
  Write-Warning "PDF step failed; HTML report may still be in docs/"
}

# Summarize
function Get-DirCount([string]$p) {
  if (-not (Test-Path -LiteralPath $p)) { return 0 }
  return @(Get-ChildItem -LiteralPath $p -Force -ErrorAction SilentlyContinue).Count
}

Write-Host ""
Write-Host "Export complete: $OutDir" -ForegroundColor Green
Write-Host ("  packs/domains children: {0}" -f (Get-DirCount (Join-Path $OutDir 'packs\domains')))
Write-Host ("  packs/runtimes:         {0}" -f (Get-DirCount (Join-Path $OutDir 'packs\runtimes')))
Write-Host ("  scripts:                {0}" -f (Get-DirCount (Join-Path $OutDir 'scripts')))
Write-Host ("  runtime roots present:  {0}" -f (($runtimeDirs | Where-Object { Test-Path (Join-Path $OutDir $_) }).Count))
Write-Host "  (personal harvested/CAD/projects excluded; vendor skipped; skills materialized)" -ForegroundColor DarkGray
