# PLAYABILITY_UI_LOGIC_MATRIX (Wave 1, supervisor-grounded)

Scores are working hypotheses for Freebuff slices. Evidence paths exist in-repo as of 2026-11-22.

| Aspect | Score | Evidence path | Player pain | Fix owner | Test idea |
|---|---|---|---|---|---|
| Front-of-funnel | 3 | src/game/scenes/WelcomeScene.ts, AttractScene.ts, LaunchScene.ts | Mode entry / continue path unclear | T-pacaf-ui-01 | Manual cold-start to LaunchScene |
| Hangar SortieScene | 3 | src/game/scenes/SortieScene.ts, hangar-chrome.ts, hangar-layout.ts | Dense chrome; hard to find next action | T-pacaf-ui-02 | Vitest hangar helpers; manual hangar path |
| Debrief | 3 | src/game/scenes/DebriefScene.ts, hangar-debrief-hud.ts | Feedback not actionable enough | T-pacaf-play-01 | Manual debrief after one sortie |
| Flight arcade | 3 | src/game/scenes/FlightScene.ts, src/rules/flight.ts, scoring.ts | Feel / HUD clutter / fail clarity | T-pacaf-play-01 | Play one arcade pass |
| HUD | 3 | src/game/scenes/HudPreviewScene.ts, hangar-debrief-hud.ts, cabinet-ui.ts | Obstruction vs missing cues | T-pacaf-ui-02 | HudPreviewScene smoke |
| Audio | 3 | src/audio/sfx.ts, src/audio/music.ts | Levels / missing feedback SFX | T-pacaf-audio-01 | Unit tests for audio helpers |
| Progression clarity | 3 | src/content/airframes.ts, docs/airpower-product-locks.md | Unlock / F-15EX-only lock confusion | T-pacaf-prog-01 | Assert isAirframePlayable gate |
| Learning feedback | 3 | src/game/feedback.ts, src/rules/troubleshoot.ts | Weak teach-back after miss | T-pacaf-prog-01 | Manual miss to feedback path |

Product lock: Mackey F-15EX-only playable until humans change docs/airpower-product-locks.md.
