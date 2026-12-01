# Ingest pop / viral / bold landing skills into packs/domains/ui-ux.
# Clones live under vendor/; flat skills/ index uses junctions (or copy fallback).
[CmdletBinding()]
param(
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Vendor = Join-Path $Root 'packs\domains\ui-ux\vendor'
$Skills = Join-Path $Root 'packs\domains\ui-ux\skills'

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

# name => relative path under vendor
$map = [ordered]@{
  # Elaya
  'landing-page-design' = 'elayadesign-ai-design-skills\skills\landing-page-design'
  'figma-designer'      = 'elayadesign-ai-design-skills\skills\figma-designer'

  # Awesome Frontend Design
  'awesome-frontend-design' = 'HocVoNgThai-awesome-frontend-design\skills\awesome-frontend-design'
  'afd-app-frontend'        = 'HocVoNgThai-awesome-frontend-design\skills\afd-app-frontend'
  'afd-design-direction'    = 'HocVoNgThai-awesome-frontend-design\skills\afd-design-direction'
  'afd-motion'              = 'HocVoNgThai-awesome-frontend-design\skills\afd-motion'
  'afd-static-sites'        = 'HocVoNgThai-awesome-frontend-design\skills\afd-static-sites'
  'afd-theme-systems'       = 'HocVoNgThai-awesome-frontend-design\skills\afd-theme-systems'
  'afd-ui-review'           = 'HocVoNgThai-awesome-frontend-design\skills\afd-ui-review'

  # Finesse
  'finesse-ui' = 'mouse-lin-finesse-skill\skills\finesse-ui'

  # GOATED / Frontend Atlas
  'frontend-atlas' = 'flash-hero-GOATED-UI-SKILL\skills\frontend-atlas'

  # Tactile (skill at repo root)
  'tactile-ui' = 'jaxels1-tactile-ui'

  # build.host / erphq pop-relevant systems
  'bold-launch'      = 'erphq-design-skills\skills\bold-launch'
  'social-canvas'    = 'erphq-design-skills\skills\social-canvas'
  'warm-commerce'    = 'erphq-design-skills\skills\warm-commerce'
  'narrative-pitch'  = 'erphq-design-skills\skills\narrative-pitch'
  'gallery-focus'    = 'erphq-design-skills\skills\gallery-focus'
  'design-taste'     = 'erphq-design-skills\skills\design-taste'

  # Quegenx (selected web / anti-slop only; not the whole 148-skill catalog)
  'landing-page-ui' = 'Quegenx-agent-skills\skills\web-ui\landing-page-ui'
  'ui-animation'    = 'Quegenx-agent-skills\skills\web-ui\ui-animation'
  'modern-css'      = 'Quegenx-agent-skills\skills\web-ui\modern-css'
  'gsap'            = 'Quegenx-agent-skills\skills\web-ui\gsap'
  'color-system'    = 'Quegenx-agent-skills\skills\web-ui\color-system'
  'anti-slop-ui'    = 'Quegenx-agent-skills\skills\anti-ai-slop\anti-slop-ui'
  'anti-slop-copy'  = 'Quegenx-agent-skills\skills\anti-ai-slop\anti-slop-copy'
  'anti-slop'       = 'Quegenx-agent-skills\skills\anti-ai-slop\anti-slop'

  # ADO authored (TypeUI Bold + Bold Designs reconstruction + viral pop)
  'typeui-bold'       = 'ado-authored\typeui-bold'
  'bold-designs'      = 'ado-authored\bold-designs'
  'viral-pop-landing' = 'ado-authored\viral-pop-landing'
}

Write-Host "Ingest pop UI skills -> packs/domains/ui-ux/skills" -ForegroundColor Cyan
Ensure-Dir $Skills

$stats = @{ junction = 0; copy = 0; skip = 0; missing = 0 }
foreach ($name in $map.Keys) {
  $target = Join-Path $Vendor $map[$name]
  $link = Join-Path $Skills $name
  $mode = New-JunctionOrCopy $link $target
  $stats[$mode]++
  Write-Host ("  [{0}] {1}" -f $mode, $name)
}

Write-Host ("`nDone. junction={0} copy={1} skip={2} missing={3}" -f `
  $stats.junction, $stats.copy, $stats.skip, $stats.missing) -ForegroundColor Green
