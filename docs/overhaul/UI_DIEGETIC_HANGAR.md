# Diegetic hangar UI (not cyber neon)

Jet/hangar art sells the world. Neon strokeRect frames, glass panels, and RPG speech bubbles do not. Treat every HUD piece as hangar gear.

## Palette lock

- metal `#4a5248` · metal-hi `#7a8478` · metal-lo `#2a3028`
- paper `#ddd2b8` · ink `#1a1814` · stamp-red `#b02020`
- caution `#e6c200` · phosphor `#8ef0a0` · lcd-amber `#e8a84a`
- Forbidden: cyan neon, purple neon, gold RPG bubbles, translucent glass cards

## 12 rules

1. Materials only, no neon chrome.
2. No floating strokeRect frames; stamped metal bevels only.
3. Job card = Form 781 paper (cream, ink, red X stamp), not a modal.
4. Status row = stamped metal console strip with recessed digits.
5. Fault = caution plate or CRT phosphor; pick one.
6. Radio = physical faceplate (grill, label strip, LCD), not a speech bubble.
7. Selection = recessed invert / painted yellow edge, not a glowing rect.
8. Hierarchy by material weight (paper / metal / CRT), not glow.
9. Leave hangar art full-bleed; dock UI to edges.
10. Use the palette lock above as code consts.
11. Prefer fill layers + dither over outlines; soft alpha only for paper shadow.
12. Sniff test: crop UI only; if it still looks like cyber HUD, reject.

## Status

- [x] `cabinet-ui.ts` Form 781 job card
- [x] `hangar-chrome.ts` aluminum/gunmetal painters
- [x] `hangar-debrief-hud.ts` / `mackey-result-chrome.ts` Phase A consumers (diegetic painters; no cyan glassPanel)
- [ ] Phase B stamped metal modular sprites (header / radio / console)
- [x] Maintenance stand art remapped to `eq_step_platform` (not GPU/flatbed)

See also: `docs/design/HANGAR-UI-REDESIGN.md`
