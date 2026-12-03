# Export GloriousAgentSkills: full Agent Dev Ops harness minus personal/host-only content.
# Ships the same folder layout (runtimes, packs, scripts, training, ...).
# Includes reusable CAD / Fritzing / reverse-engineering specialty packs.
# Excludes: personal app harvested packs, per-project Cursor rules, Engawa,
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

# Reusable specialty methodology (not personal app packs).
$SpecialtySkillProjects = @(
  'SolidCraft',
  'SolidWorks Agent',
  'Fritzing',
  'Reverse Engineer Anything'
)
$SpecialtyRuleProjects = @(
  'SolidCraft',
  'SolidWorks Agent'
)
$SpecialtyAgentProjects = @(
  'SolidCraft',
  'SolidWorks Agent'
)

# Personal app agent filename prefixes to strip from .cursor/agents after copy.
$PersonalAgentPrefixPatterns = @(
  '^AFOQT-',
  '^Bill-Tracker-',
  '^Bishop-',
  '^DevAssist-',
  '^Plane-Seat-',
  '^Project-AK-',
  '^Repotia-',
  '^ATAK',
  '^PACAF',
  '^TOEIC-',
  '^Agent-Master-',
  '^ArTO-',
  '^projects-afoqt-',
  '^projects-plane-seat-',
  '^projects-bill-tracker-',
  '^projects-bishop-',
  '^projects-devassist-',
  '^projects-project-ak-',
  '^projects-repotia-',
  '^projects-pacaf',
  '^projects-atak',
  '^projects-toeic-',
  '^projects-agent-master-'
)

# Directory names never copied at any depth (specialty harvested is copied explicitly).
$ExcludeDirNamesAlways = @(
  '.git',
  'node_modules',
  '.habblaud',
  'harvested',
  '_harvested',
  '_user-global',
  'vendor'      # large third-party dumps; skill content is materialized from junctions
)

# Only skip these under .cursor/rules (personal Cursor rules). CAD rules ship.
$ExcludeCursorRulesDirs = @(
  'projects'   # per-app rules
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

function Copy-SpecialtyProjects([string]$Kind, [string[]]$Names) {
  $srcRoot = Join-Path $Root "packs\harvested\$Kind"
  $dstRoot = Join-Path $OutDir "packs\harvested\$Kind"
  if (-not (Test-Path -LiteralPath $srcRoot)) { return }
  Ensure-Dir $dstRoot
  foreach ($name in $Names) {
    $src = Join-Path $srcRoot $name
    if (-not (Test-Path -LiteralPath $src)) {
      Write-Warning "Specialty missing: packs/harvested/$Kind/$name"
      continue
    }
    Write-Host "  specialty $Kind/$name" -ForegroundColor DarkCyan
    Copy-TreeMaterialize $src (Join-Path $dstRoot $name)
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

# Specialty methodology packs (CAD, Fritzing, reverse engineering).
Write-Host "Copying specialty harvested packs..." -ForegroundColor Cyan
Copy-SpecialtyProjects 'skills' $SpecialtySkillProjects
Copy-SpecialtyProjects 'rules' $SpecialtyRuleProjects
Copy-SpecialtyProjects 'agents' $SpecialtyAgentProjects
$harvReadme = @'
# Specialty harvested packs (public)

These are reusable methodology packs, not personal app configs.

| Project | Role |
|---|---|
| `SolidCraft` | Parametric CAD methodology (SolidCraft + Fusion harness skills) |
| `SolidWorks Agent` | SolidWorks / Fusion design harness, verify, vehicle, print |
| `Fritzing` | Breadboard / electronics harness |
| `Reverse Engineer Anything` | Binary / artifact reverse-engineering workflow |

After clone, run `scripts/sync-cursor-live.ps1` **without** `-SkipHarvested` so CAD lands under `.cursor/skills/cad/`.
'@
Set-Content -LiteralPath (Join-Path $OutDir 'packs\harvested\README.md') -Value $harvReadme -Encoding UTF8

# packs root docs (overwrite CATEGORIES with public text later)
foreach ($f in @('README.md', 'CATEGORIES.md')) {
  $src = Join-Path $Root "packs\$f"
  if (Test-Path -LiteralPath $src) {
    Copy-Item -LiteralPath $src -Destination (Join-Path $packsOut $f) -Force
  }
}

$publicCategories = @'
# GloriousAgentSkills categories (public)

Source of truth: `packs/`. After clone, generate the live Cursor skill tree
(**include specialties**; do not pass `-SkipHarvested`):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
```

| Category | Role |
|---|---|
| `platform/` | Canonical engineering standards |
| `aws/` | AWS domain |
| `superpowers/` | Planning / TDD / debug workflows |
| `ui-ux/` | UI/UX domain (vendor binaries omitted; skills materialized) |
| `gamedev/` | Gamedev domain (vendor binaries omitted; skills materialized) |
| `coding/` | Language optimization, coding loop, speed, stdlib-first |
| `robotics/` | Adafruit, Arduino, Raspberry Pi, generalized robotics |
| `algorithms/` | Algorithm selection, pathfinding, DP, estimation, concurrency |
| `computer-vision/` | OpenCV, detection, training, and an in-house vision foundation loop |
| `claude-templates/` | Specialist catalog (LLM/IDE-agnostic; folder name historical) |
| `cad/` | SolidCraft + SolidWorks + Fusion methodology (from specialty harvested) |
| `electronics/` | Fritzing breadboard harness |
| `reverse-engineering/` | Reverse Engineer Anything workflow |

Also shipped: `packs/runtimes/`, `packs/harvested/` (specialty only), all IDE live roots, `scripts/`, `training/`, `reference/`, `plugins-mirror/`.

Excluded on purpose: personal app packs (AFOQT, Plane Seat, Bill Tracker, ATAK, PACAF, etc.), machine-local `mcp/` allowlists and CAD runners / MCP host paths, `.cursor/rules/projects`, Engawa/Habblaud, domain `vendor/` trees, secrets.
'@
Set-Content -LiteralPath (Join-Path $packsOut 'CATEGORIES.md') -Value $publicCategories -Encoding UTF8

# --- top-level library / docs folders ---
foreach ($dir in @('training', 'reference', 'plugins-mirror', 'scripts')) {
  Copy-TreeMaterialize (Join-Path $Root $dir) (Join-Path $OutDir $dir)
}
# Personal laptop MCP allowlists stay out of the public repo.
$mcpOut = Join-Path $OutDir 'mcp'
if (Test-Path -LiteralPath $mcpOut) {
  Remove-Item -LiteralPath $mcpOut -Recurse -Force
}
# Personal project notes under training (not public).
$trainingProjectDocs = Join-Path $OutDir 'training\project-docs'
if (Test-Path -LiteralPath $trainingProjectDocs) {
  Remove-Item -LiteralPath $trainingProjectDocs -Recurse -Force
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
# Drop personal leftovers. Keep .cursor/rules/cad (specialty CAD methodology).
foreach ($dead in @(
  (Join-Path $cursorOut 'rules\projects'),
  (Join-Path $cursorOut 'rules\_harvested'),
  (Join-Path $cursorOut 'rules\_user-global'),
  (Join-Path $cursorOut 'skills\_harvested')
)) {
  if (Test-Path -LiteralPath $dead) {
    Remove-Item -LiteralPath $dead -Recurse -Force
  }
}

# Strip personal app agents; keep CAD specialists and generic platform agents.
$agentsOut = Join-Path $cursorOut 'agents'
$PersonalAgentProjectDirs = @(
  'afoqt', 'agent-master', 'bill-tracker', 'bishop', 'devassist',
  'plane-seat', 'project-ak', 'repotia', 'pacaf_deathclock', 'ataktaktaktak',
  'toeic', 'arto'
)
if (Test-Path -LiteralPath $agentsOut) {
  Get-ChildItem -LiteralPath $agentsOut -File -ErrorAction SilentlyContinue | ForEach-Object {
    foreach ($pat in $PersonalAgentPrefixPatterns) {
      if ($_.Name -match $pat) {
        Remove-Item -LiteralPath $_.FullName -Force
        break
      }
    }
  }
  # Sync may materialize personal agents under agents/projects/<app>/
  $agentsProjects = Join-Path $agentsOut 'projects'
  if (Test-Path -LiteralPath $agentsProjects) {
    Get-ChildItem -LiteralPath $agentsProjects -Directory -ErrorAction SilentlyContinue | ForEach-Object {
      if ($PersonalAgentProjectDirs -contains $_.Name.ToLowerInvariant()) {
        Remove-Item -LiteralPath $_.FullName -Recurse -Force
      }
    }
    if (-not (Get-ChildItem -LiteralPath $agentsProjects -Recurse -File -ErrorAction SilentlyContinue)) {
      Remove-Item -LiteralPath $agentsProjects -Recurse -Force
    }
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
| `packs/` | Source of truth (canonical + domains + specialty harvested + runtimes) |
| `packs/harvested/` | CAD / Fritzing / reverse-engineering methodology |
| `.cursor/` | Cursor live rules/agents/commands (run sync for skills) |
| `.claude/`, `.codex/`, ... | Secondary IDE / CLI live entrypoints |
| `scripts/` | sync, equip, doctor, report |
| `training/` | Auto-engage and inventory notes |
| `docs/` | Engineer HTML/PDF briefing |

## Easy install (npx)

From any app repo:

```bash
npx glorious-agent-skills equip --profile standard
npx glorious-agent-skills inspect .
npx glorious-agent-skills doctor
```

Local checkout (before/without npm publish):

```bash
node .\packages\glorious-cli\bin\gas.js equip "C:\path\to\app" --profile standard --pack .
```

## First commands (PowerShell)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\doctor.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\sync-cursor-live.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\install-into-repo.ps1 -RepoPath "C:\path\to\app" -Profile standard
```

Do **not** pass `-SkipHarvested` if you want CAD skills under `.cursor/skills/cad/`.

Open the **app repo** in Cursor after equip. Read `README.md` and `packs/domains/cad/ENGAGE.md` for CAD work.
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

# npx / CLI package (thin equip entrypoint)
$cliSrc = Join-Path $Root 'packages\glorious-cli'
if (Test-Path -LiteralPath (Join-Path $cliSrc 'package.json')) {
  & (Join-Path $Root 'scripts\sync-glorious-cli.ps1') -OutDir $OutDir
  if ($LASTEXITCODE -ne 0) {
    Write-Warning "CLI sync failed; continuing export without npx package"
  }
} else {
  Write-Warning "packages/glorious-cli missing; skip npx CLI sync"
}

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
Write-Host ("  packs/harvested skills: {0}" -f (Get-DirCount (Join-Path $OutDir 'packs\harvested\skills')))
Write-Host ("  packs/runtimes:         {0}" -f (Get-DirCount (Join-Path $OutDir 'packs\runtimes')))
Write-Host ("  .cursor/rules/cad:      {0}" -f (Test-Path (Join-Path $OutDir '.cursor\rules\cad')))
Write-Host ("  scripts:                {0}" -f (Get-DirCount (Join-Path $OutDir 'scripts')))
Write-Host ("  runtime roots present:  {0}" -f (($runtimeDirs | Where-Object { Test-Path (Join-Path $OutDir $_) }).Count))
Write-Host "  (specialty CAD included; personal apps / Engawa / vendor excluded)" -ForegroundColor DarkGray
