# AIRPOWER product locks (Aura Unreal 2D)

Training game. Fictional writeups. Not a technical order. Not for live maintenance.

These locks remove ambiguity before Aura.ai Paper2D development. They match the Nov 8 2026 production overview and AI Collaborator Brief unless leadership reverses them in writing.

Owner decision, 2026-12-02 (Andrew): the F-15EX is the first playable jet. This supersedes the F-22-first vertical-slice lock.

| Decision | Lock |
| --- | --- |
| Vertical slice | **F-15EX first** (2026-12-02; supersedes F-22 first). Ship and verify the F-15EX loop: teaser flight, hangar fix, exceptional release, then fly again, before expanding depth on the other six. Other picker jets stay visible and locked. |
| Strikes | Browser and Unreal v1 use **free retries**. Wrong calls explain and stay on the step. Points only go up. RED FLAG three-strike hung sortie stays a **separate** local trainer. |
| MOC | **No MOC** entity, menu, or gate. Support requests go through the **Flightline Expediter** radio hub. |
| Expediter | Primary maintenance request interface. Organize requests around the problem or desired action, not a shop phone book. |
| Pro Super | Final visual/forms review and **exceptional release (ER)** gate into Mission Mode. Deny with a plain-language reason. DCC does not self-release. |
| JBER | Selectable as a base. Its picker jets stay visible and locked while the F-15EX is the first playable. Jobs remain `smeReview: required`. |
| First-ship picker | The **AIRPOWER checklist seven**: F-22A, F-15EX, C-17A, KC-135R, C-130J, AWACS (E-3 training face), UH-60. Other MDS stay in catalog, out of picker until SME-validated. |
| F-15EX library | Candidate discrepancy and servicing IDs under `Mackey Upgrades/` are not SME-confirmed. Review of content accuracy is open. That review is not a ship blocker for the F-15EX as the first playable. Do not present those IDs as verified facts, and do not mark validation complete without a named review record. |
| Feedback | Required for Unreal/data. Fields: `jobId`, free-text `note`, optional `airframeId` / `baseId`. **No personal name, email, or account.** Phaser may ship a minimal stub that stores locally. |
| SME gate | Every job remains `smeReview: required`. Export `docs/aura-handoff/sme-review.csv` for the review team. Open review of content accuracy is not a ship blocker. Do not mark validation complete without a named record. |
| Scoring | learning-v1: 1,000 per support task, 5,000 final task, 10,000 completion. Hints and retries free. Flight never changes maintenance points. |
| Training boundary | No live repair, weapon-loading, wiring, torque, or coating methods. Orientation fiction only. Never launch a known no-go condition. |
| Art canvas | 64px base-unit convention from the Asset Production Chart (characters 256×320, F-22 side 1024×512, markers 64×64). Rich illustrated arcade look, not crude blocky pixels. |

## Feedback routing (data shape)

```json
{
  "jobId": "f22a-radar-return",
  "airframeId": "f22a",
  "baseId": "jber",
  "note": "Short player note",
  "createdAt": "ISO-8601"
}
```

Route: Airman submits, Prototype Lead triages, SME or developer changes content, SME revalidates, then release.

## Source briefs

- `Mackey Upgrades/AIRPOWER_AI_Collaborator_Brief_v1.md`
- `Mackey Upgrades/f15ex_maintenance_arcade_game_design.md` (creative companion. The 2026-12-02 owner decision makes this the first playable slice and supersedes the earlier plan to deepen the F-15EX after the F-22 slice.)
- `Mackey Upgrades/F15EX_Game_Design_Addendum_Including_Potential_Discrepancy_List.md` (candidate IDs only)
- Overview + Asset Chart PDFs in the collaborator attachment set (Nov 8 2026)
