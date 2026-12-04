# Kill the web-card hangar UI (hard redesign)

User verdict (2026-11-22): recover + hub still look like generic cyan boxes on navy. Prior "console well" passes were insufficient.

## Non-negotiables
1. **No twin glass cards** on recover (no DEBRIEF card next to BAY card).
2. **Jet is the stage**, not content inside a bordered panel.
3. **One continuous bottom console** with groove channels; never three separate neon rectangles.
4. **Radio docks** to hangar structure (under header rail or above console), never a floating gold chat bubble over the jet.
5. **Header is an instrument tape**, not three chip boxes.
6. Soft edges / LED channels / metal lips > hard double cyan strokes.
7. Mackey F-15EX only. Training fiction.

## Recover layout (mackey-result-chrome)
```
[ instrument tape header ]
[ CRT log strip LEFT | full-bleed bay: jet + crew + floor wash RIGHT ]
[ single bay console: FAULT channel | ACTIONS keys ]
TRAINING ONLY
```

## Hub layout (hangar-debrief-hud over live Sortie bay)
```
[ instrument tape ]
[ live hangar art unobstructed ]
[ radio plate docked top-right under tape, thin ]
[ single console rail: debrief channel | fault channel | action keys ]
```

## Out of scope
Secrets, TTP PDFs, content dumps, non-Mackey airframes.

## Status (2026-12-01)

- [x] Phase A: hub + recover no longer call `glassPanel` / `GLASS` cyan
- [x] Spec: `docs/design/HANGAR-UI-REDESIGN.md`
- [ ] Phase B stamped metal sprites
- [ ] Playtest sniff: crop UI-only still reads as hangar gear
