#!/usr/bin/env python3
"""Build GloriousAgentSkills engineer report (HTML + PDF via headless Chrome/Edge)."""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

# Public distribution skill counts (excludes harvested / machine-local trees)
PUBLIC_COUNTS = {
    "platform": ("Platform standards", 93, "#4FC3F7"),
    "aws": ("AWS / Bedrock / CDK", 26, "#FF9900"),
    "superpowers": ("Brainstorm, plans, TDD, debug", 15, "#AB47BC"),
    "ui-ux": ("UI / UX / landing / design tools", 40, "#EC407A"),
    "gamedev": ("Unity, Unreal, Godot, Roblox, web games", 578, "#66BB6A"),
    "claude-templates": ("Specialist catalog (usable in Cursor)", 850, "#FFD54F"),
}

CLAUDE_TEMPLATE_CATEGORIES = [
    ("development", 210),
    ("scientific", 139),
    ("ai-research", 128),
    ("business-marketing", 48),
    ("security", 45),
    ("creative-design", 40),
    ("productivity", 40),
    ("enterprise-communication", 33),
    ("web-development", 30),
    ("workflow-automation", 22),
    ("career", 21),
    ("document-processing", 18),
    ("database", 13),
    ("railway", 12),
    ("utilities", 11),
]

INCLUDED_PUBLIC = [
    "Full harness folder layout: packs/, scripts/, mcp/, training/, reference/, plugins-mirror/",
    "All IDE/CLI live roots: .cursor, .claude, .codex, Antigravity, Gemini, Devin, Hermes, Kimi, Muse, OpenCode",
    "packs/runtimes/ adapters and Claude template archive",
    "1602 public skills across six categories (vendor binaries omitted; skill trees materialized)",
    "Equip / sync / doctor / engineer-report tooling",
]

EXCLUDED_PUBLIC = [
    "Harvested per-project packs (Repotia, AFOQT, ATAK, Plane Seat, etc.)",
    "CAD / SolidWorks / Fusion / SolidCraft machine runners and local MCP paths",
    ".cursor/rules/projects and personal _user-global / _harvested rule trees",
    "Training simulators tied to personal course content",
    "Rules or skills with host-specific paths, credentials, or desktop navigation",
    "Engawa / Habblaud office automation (local-only)",
    "Domain vendor/ trees (large third-party dumps)",
]

RUNTIMES = [
    ("Cursor", ".cursor/", "Primary development engine"),
    ("Claude Code", ".claude/, .claude-plugin/", "Secondary CLI / IDE"),
    ("OpenAI Codex", ".codex/, .codex-plugin/, AGENTS.md", "Secondary"),
    ("Google Antigravity", ".antigravity-plugin/, skills/", "Secondary"),
    ("Gemini CLI", ".gemini/", "Secondary"),
    ("Devin", ".devin-plugin/", "Secondary"),
    ("Hermes", ".hermes-plugin/", "Secondary"),
    ("Kimi Code", ".kimi-plugin/", "Secondary"),
    ("Muse", ".muse-plugin/", "Secondary"),
    ("OpenCode", ".opencode/", "Secondary"),
]


def total_public_skills() -> int:
    return sum(v[1] for v in PUBLIC_COUNTS.values())


def html_report(title: str, brand: str) -> str:
    total = total_public_skills()
    rows = "\n".join(
        f"""<tr>
  <td><span class="badge" style="background:{color}22;border-color:{color};color:{color}">{cat}</span></td>
  <td>{label}</td>
  <td class="num">{count}</td>
  <td><code>packs/</code> → sync → <code>.cursor/skills/</code></td>
</tr>"""
        for cat, (label, count, color) in PUBLIC_COUNTS.items()
    )

    ct_rows = "\n".join(
        f'<tr><td><span class="badge ct">{name}</span></td><td class="num">{n}</td>'
        f"<td>claude-templates/{name}/</td></tr>"
        for name, n in CLAUDE_TEMPLATE_CATEGORIES
    )

    runtime_rows = "\n".join(
        f"<tr><td>{'<strong>' + name + '</strong>' if i == 0 else name}</td>"
        f"<td><code>{folder}</code></td><td>{note}</td></tr>"
        for i, (name, folder, note) in enumerate(RUNTIMES)
    )

    incl = "\n".join(f"<li>{x}</li>" for x in INCLUDED_PUBLIC)
    excl = "\n".join(f"<li>{x}</li>" for x in EXCLUDED_PUBLIC)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>{title}</title>
<style>
  :root {{
    --bg: #0a0a0f;
    --panel: #12121a;
    --text: #e8e8ef;
    --muted: #9aa0b4;
    --line: #2a2a38;
  }}
  /* Full-bleed black: Chrome print defaults leave white page margins unless @page is zeroed. */
  @page {{
    margin: 0;
    size: letter;
  }}
  * {{ box-sizing: border-box; }}
  html {{
    background: var(--bg);
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  body {{
    margin: 0;
    padding: 0;
    background: var(--bg);
    color: var(--text);
    font-family: "Segoe UI", system-ui, sans-serif;
    font-size: 11pt;
    line-height: 1.45;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  .page {{
    min-height: 100vh;
    padding: 36px 40px 52px;
    background: var(--bg);
  }}
  h1, h2, h3 {{ color: #fff; margin: 0 0 12px; }}
  h1 {{ font-size: 26pt; letter-spacing: 0.02em; }}
  h2 {{ font-size: 14pt; margin-top: 28px; border-bottom: 1px solid var(--line); padding-bottom: 6px; }}
  .subtitle {{ color: var(--muted); margin-bottom: 24px; }}
  .hero {{
    background: linear-gradient(135deg, #0d1a2e, #0a0a0f 55%, #12101c);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 24px 28px;
    margin-bottom: 24px;
  }}
  .pill {{
    display: inline-block;
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #7dd3fc;
    border: 1px solid #38bdf8;
    border-radius: 999px;
    padding: 3px 10px;
    margin-bottom: 12px;
  }}
  .metric {{ display: inline-block; margin-right: 28px; }}
  .metric b {{ display: block; font-size: 22pt; color: #7dd3fc; }}
  table {{ width: 100%; border-collapse: collapse; margin: 12px 0 20px; font-size: 10pt; }}
  th, td {{ border: 1px solid var(--line); padding: 8px 10px; text-align: left; vertical-align: top; }}
  th {{ background: #181824; color: #cbd5e1; }}
  tr:nth-child(even) td {{ background: #0f0f16; }}
  .num {{ text-align: right; font-variant-numeric: tabular-nums; color: #a5f3fc; }}
  code {{ background: #1e1e2a; padding: 2px 5px; border-radius: 4px; font-size: 9pt; }}
  .badge {{
    display: inline-block;
    padding: 2px 8px;
    border-radius: 6px;
    border: 1px solid;
    font-size: 9pt;
    font-weight: 600;
  }}
  .badge.ct {{ background: #3d3210; border-color: #ffd54f; color: #ffd54f; }}
  .diagram {{
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 16px;
    margin: 16px 0;
    overflow-x: auto;
  }}
  .mermaid {{ background: transparent; }}
  ul {{ margin: 8px 0; padding-left: 20px; color: var(--muted); }}
  ol {{ color: var(--muted); }}
  li {{ margin: 4px 0; }}
  p {{ color: var(--muted); }}
  .legend span {{
    display: inline-block;
    width: 14px;
    height: 14px;
    border-radius: 3px;
    margin-right: 6px;
    vertical-align: middle;
  }}
  .use-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }}
  .use-card {{
    background: var(--panel);
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 12px 14px;
  }}
  .use-card h3 {{ font-size: 11pt; margin-bottom: 6px; }}
  @media print {{
    html, body, .page {{
      background: #0a0a0f !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }}
    .page {{ padding: 28px 32px 40px; min-height: auto; }}
    .diagram, .use-card, .hero, table {{ break-inside: avoid; }}
  }}
</style>
</head>
<body>
<div class="page">
<div class="hero">
  <div class="pill">Primary runtime · Cursor</div>
  <h1>{title}</h1>
  <p class="subtitle">{brand} · Portable agent skills, rules, and routing for engineers</p>
  <div class="metric"><b>{total:,}</b>public skills</div>
  <div class="metric"><b>6</b>domain packs</div>
  <div class="metric"><b>10</b>runtimes mapped</div>
  <div class="metric"><b>7</b>equip profiles</div>
</div>

<h2>What this system provides</h2>
<p><strong style="color:#e8e8ef">Cursor is the primary development engine.</strong>
This public package ships the <strong style="color:#e8e8ef">full harness folder layout</strong>
(the same shape as the private Agent Dev Ops control plane), minus personal-only content.
Source of truth lives under <code>packs/</code>. Cursor skills under <code>.cursor/skills/</code>
are generated after clone via <code>sync-cursor-live.ps1 -SkipHarvested</code>.
This package is a git library, not a hosted web app.</p>
<ul>{incl}</ul>
<p style="color:#e8e8ef;margin-top:16px"><strong>Excluded on purpose (personal / machine-local)</strong></p>
<ul>{excl}</ul>

<h2>Supported runtimes (IDEs / agent CLIs)</h2>
<table>
  <tr><th>Runtime</th><th>Live folder(s)</th><th>Role</th></tr>
  {runtime_rows}
</table>
<p>Shared skill markdown in <code>packs/canonical/</code> and <code>packs/domains/</code> is Cursor-compatible.
Non-Cursor tool maps (when present) live under <code>packs/runtimes/*/adapters/</code> and are not Cursor tool instructions.
The folder name <code>claude-templates/</code> is a specialist catalog category usable from Cursor; it does not make Claude the primary engine.</p>

<h2>Color legend (categories)</h2>
<p class="legend">
  <span style="background:#4FC3F7"></span> platform &nbsp;
  <span style="background:#FF9900"></span> aws &nbsp;
  <span style="background:#AB47BC"></span> superpowers &nbsp;
  <span style="background:#EC407A"></span> ui-ux &nbsp;
  <span style="background:#66BB6A"></span> gamedev &nbsp;
  <span style="background:#FFD54F"></span> claude-templates catalog
</p>

<h2>Public distribution map</h2>
<table>
  <tr><th>Category</th><th>Use when</th><th>Skills</th><th>Path</th></tr>
  {rows}
</table>

<h2>Architecture</h2>
<div class="diagram">
<pre class="mermaid">
flowchart TB
  subgraph intent [User intent]
    U[Task or question]
  end
  subgraph route [Auto-engage]
    R[auto-engage-routing.mdc]
    E[ENGAGE.md domain playbook]
  end
  subgraph load [Load minimal context]
    S[One SKILL.md]
    RULE[Targeted rules]
  end
  subgraph act [Implement in Cursor]
    W[Code + verify]
  end
  U --> R --> E --> S
  R --> RULE
  S --> W
  RULE --> W
</pre>
</div>

<h2>Pack layout → Cursor live tree</h2>
<div class="diagram">
<pre class="mermaid">
flowchart LR
  subgraph packs [packs source of truth]
    C[canonical rules and skills]
    D[domains aws ui-ux gamedev superpowers catalog]
  end
  subgraph live [Generated Cursor layer]
    CS[.cursor/skills by category]
    CR[.cursor/rules]
    CA[.cursor/agents]
  end
  SYNC[sync-cursor-live.ps1]
  C --> SYNC
  D --> SYNC
  SYNC --> CS
  SYNC --> CR
  SYNC --> CA
</pre>
</div>

<h2>Equip into an application repo</h2>
<div class="diagram">
<pre class="mermaid">
sequenceDiagram
  participant Dev as Engineer
  participant GA as GloriousAgentSkills clone
  participant App as Target app repo
  Dev->>GA: sync-cursor-live.ps1 -SkipHarvested
  Dev->>GA: install-into-repo.ps1 -Profile standard
  GA->>App: Copy thin .cursor slice
  Dev->>App: Open in Cursor and build
</pre>
</div>

<h2>Install profiles (thin equip)</h2>
<table>
  <tr><th>Profile</th><th>Copies</th><th>When</th></tr>
  <tr><td><code>minimal</code></td><td>Pointer rule only</td><td>Manual skill picks</td></tr>
  <tr><td><code>standard</code></td><td>Platform hygiene + security + git + testing rules/skills</td><td>Most repos</td></tr>
  <tr><td><code>frontend</code></td><td>standard + UI/UX skills + ui-ux-domain rule</td><td>Web UI work</td></tr>
  <tr><td><code>fullstack</code></td><td>frontend + API contract skills</td><td>Full stack apps</td></tr>
  <tr><td><code>gamedev</code></td><td>Starter game skills + gamedev specialist agent</td><td>Game projects</td></tr>
  <tr><td><code>aws</code></td><td>AWS starter skills + aws specialist agent</td><td>Cloud / IaC</td></tr>
</table>

<h2>Specialist catalog top categories</h2>
<p>Open <code>packs/domains/claude-templates/ENGAGE.md</code> from Cursor, pick a category index, load one skill only.</p>
<table>
  <tr><th>Category</th><th>Skills</th><th>Path</th></tr>
  {ct_rows}
</table>

<h2>Typical engineer workflows (Cursor)</h2>
<div class="use-grid">
  <div class="use-card"><h3 style="color:#AB47BC">Plan then build</h3>superpowers: brainstorming → writing-plans → test-driven-development</div>
  <div class="use-card"><h3 style="color:#EC407A">UI feature</h3>ui-ux ENGAGE → mobbin/figma skills → frontend-* rules</div>
  <div class="use-card"><h3 style="color:#FF9900">AWS change</h3>aws ENGAGE → iam/compute/serverless skill row → deploy rules</div>
  <div class="use-card"><h3 style="color:#66BB6A">Gameplay</h3>gamedev ENGAGE → engine-specific skill (Unity/Godot/…)</div>
  <div class="use-card"><h3 style="color:#FFD54F">Specialist catalog</h3>claude-templates ENGAGE → one SKILL.md</div>
  <div class="use-card"><h3 style="color:#4FC3F7">Ship safely</h3>testing-test-before-complete + deployment-* + security-*</div>
</div>

<h2>Quick commands</h2>
<ol>
  <li>Clone this repo next to your projects.</li>
  <li><code>powershell -File .\\scripts\\sync-cursor-live.ps1 -SkipHarvested</code></li>
  <li><code>powershell -File .\\scripts\\install-into-repo.ps1 -RepoPath &lt;app&gt; -Profile standard</code></li>
  <li>Open the <strong style="color:#e8e8ef">app repo in Cursor</strong>. Use @ skills or auto-engage rules.</li>
</ol>
</div>

<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';
  mermaid.initialize({{ startOnLoad: true, theme: 'dark', securityLevel: 'loose' }});
</script>
</body>
</html>
"""


def find_browser() -> Path | None:
    candidates = [
        Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
        Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
        Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
    ]
    for p in candidates:
        if p.is_file():
            return p
    return None


def print_pdf_node_cdp(html_path: Path, pdf_path: Path) -> bool:
    """Zero-margin PDF via Node CDP helper (avoids Chrome CLI white paper margins)."""
    helper = Path(__file__).resolve().parent / "print-html-to-pdf.mjs"
    if not helper.is_file():
        return False
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    try:
        proc = subprocess.run(
            ["node", str(helper), str(html_path.resolve()), str(pdf_path.resolve())],
            capture_output=True,
            text=True,
            timeout=180,
        )
        if proc.returncode != 0:
            if proc.stderr:
                print(proc.stderr, file=sys.stderr)
            return False
        return pdf_path.is_file() and pdf_path.stat().st_size > 1000
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, OSError, FileNotFoundError):
        return False


def print_pdf_chrome_cli(html_path: Path, pdf_path: Path) -> bool:
    """Last-resort CLI print (may still show white margins on some Chrome builds)."""
    browser = find_browser()
    if not browser:
        return False
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    url = html_path.resolve().as_uri()
    cmd = [
        str(browser),
        "--headless=new",
        "--disable-gpu",
        "--no-pdf-header-footer",
        "--no-first-run",
        "--no-default-browser-check",
        f"--print-to-pdf={pdf_path.resolve()}",
        url,
    ]
    try:
        subprocess.run(cmd, check=True, capture_output=True, timeout=120)
        return pdf_path.is_file() and pdf_path.stat().st_size > 1000
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, OSError):
        return False


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out-dir", type=Path, required=True, help="Directory for HTML/PDF output")
    parser.add_argument("--title", default="GloriousAgentSkills Engineer Report")
    parser.add_argument("--brand", default="GloriousAgentSkills by SDF-01")
    args = parser.parse_args()

    args.out_dir.mkdir(parents=True, exist_ok=True)
    html_path = args.out_dir / "GloriousAgentSkills-Engineer-Report.html"
    pdf_path = args.out_dir / "GloriousAgentSkills-Engineer-Report.pdf"

    html_path.write_text(html_report(args.title, args.brand), encoding="utf-8")
    manifest = {
        "title": args.title,
        "brand": args.brand,
        "primary_runtime": "Cursor",
        "public_skill_total": total_public_skills(),
        "categories": {k: v[1] for k, v in PUBLIC_COUNTS.items()},
        "runtimes": [r[0] for r in RUNTIMES],
        "html": str(html_path),
        "pdf": str(pdf_path),
    }
    (args.out_dir / "report-manifest.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8"
    )

    pdf_ok = print_pdf_node_cdp(html_path, pdf_path)
    if not pdf_ok:
        pdf_ok = print_pdf_chrome_cli(html_path, pdf_path)
    print(f"Wrote {html_path}")
    if pdf_ok:
        print(f"Wrote {pdf_path} ({pdf_path.stat().st_size} bytes)")
    else:
        print("PDF not generated (open HTML in browser → Print → Save as PDF)", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
