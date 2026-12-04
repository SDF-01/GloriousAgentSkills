# Minigame Proposal: Hangar Troubleshooting Jobs (Among Us Style)

## Design Principle

Each task family maps to one quick, tactile minigame like Among Us tasks. Single mechanic, 3-8 seconds, clear visual feedback, tap or drag only. No reading during the minigame. Fail = retry, no penalty.

## Task Families → Minigame Mechanics

### 1. Access (crew chief) — "Open Panel"
Like Among Us "Open Waterways." Tap the correct panel on the aircraft silhouette. Panel lifts with a hinge animation. Wrong panel shakes and resets.
- Input: tap
- Duration: 3s
- Feedback: panel lift + click sound

### 2. Avionics (HUD, displays, radar) — "Wire Connect"
Like Among Us "Fix Wiring." Match 3 colored wires from left to right by dragging endpoints. One wire is already correct as a hint. All 3 must connect.
- Input: drag
- Duration: 5s
- Feedback: wire snap + spark on complete

### 3. Propulsion (engine, APU, JFS) — "Gauge Align"
Like Among Us "Align Engine Output." A rotating dial shows a target zone. Drag the needle into the green zone and hold 1 second. Overshoot resets.
- Input: drag
- Duration: 4s
- Feedback: needle lock + beep

### 4. Egress (seat, canopy, caution) — "Safety Sequence"
Like Among Us "Start Reactor." Tap 4 buttons in order (pin, handle, strap, canopy). Each lights up green. Wrong order flashes red and resets.
- Input: tap sequence
- Duration: 5s
- Feedback: button glow + ding per step

### 5. Fuels (quantity, tank) — "Swipe to Pump"
Like Among Us "Fuel Engines." Swipe horizontally to fill a fuel bar to the marked target line. Overfill = drain back. Tests comprehension of fuel quantity.
- Input: swipe drag
- Duration: 4s
- Feedback: bar fill + slosh sound

### 6. Hydraulics (leak, ramp, door, gear) — "Find the Leak"
Like Among Us "Empty Garbage." A hydraulic panel with 6 connection points. One drips (animated). Tap it. Zooms in on correct. Wrong tap = "dry" flash.
- Input: tap
- Duration: 5s
- Feedback: drip animation + "isolated" text

### 7. Electrical (light, cool, power, pressure) — "Close the Circuit"
Like Among Us "Calibrate Distributor." Drag a switch to close a circuit. Power flows (animated line). Light turns on. Tests power path understanding.
- Input: drag
- Duration: 3s
- Feedback: flow animation + light on

### 8. NDI (inspect, evaluate finding) — "Spot the Difference"
Like Among Us "Inspect Sample." Two images side by side. Tap the crack/defect in the actual image. Highlights it. Tests visual inspection skill.
- Input: tap
- Duration: 5s
- Feedback: highlight + "documented" text

### 9. Structures (repair, coating, skin) — "Patch the Panel"
Like Among Us "Fix Wiring" (drag). Drag the correct patch shape from 3 options to the damaged area. Snap to fit. Wrong shape bounces off.
- Input: drag and drop
- Duration: 5s
- Feedback: snap + "seated" text

### 10. Backshop (test the box) — "Meter Read"
Like Among Us "Submit Scan." A multimeter shows a value. Tap PASS or FAIL based on whether it's in limits. Green/red light confirms.
- Input: tap
- Duration: 3s
- Feedback: green/red light + "returned" text

### 11. Armament (clear station, light) — "Cycle Station"
Like Among Us "Prime Shields." Tap a pylon station to cycle states (safe → armed → cleared). Match the required state shown. 3 taps max.
- Input: tap
- Duration: 4s
- Feedback: state change + click

### 12. Munitions (account, shape) — "Count and Confirm"
Like Among Us "Empty Garbage" (count). A munitions rack shows N items. Select the count from 3 choices. Tests accountability.
- Input: tap
- Duration: 3s
- Feedback: count lock + "accounted" text

## Integration

- Each minigame is a Phaser scene overlay on the hangar scene
- Triggered when a task node is cleared (correct teammate dispatched)
- Duration: 3-8 seconds, skippable with Enter (no points lost)
- Success: task completes, points awarded
- Failure: hint shown, retry allowed, no penalty
- Reduced motion: static tap, no animation
- All minigames use existing sprite assets (no new art needed)
- Touch-friendly: all interactions are tap or single-finger drag

## Implementation Order

1. Open Panel (access) — validates overlay system, simplest tap
2. Close the Circuit (electrical) — drag mechanic
3. Wire Connect (avionics) — drag-to-match
4. Spot the Difference (NDI) — tap on image
5. Expand to remaining families

## Risk

- Minigames must not slow the learning loop. Keep under 8 seconds.
- Must work on iPad touch. All interactions are tap or drag.
- Must not require reading beyond the existing job card text.
- Among Us tasks succeed because they're instantly legible. Every minigame must be self-explanatory in under 1 second.
