---
name: fusion-mesh-reconstruct
description: >-
  Reconstructs a measured 3D scan or mesh into an exact, editable parametric
  BRep part using named user parameters, multi-station section lofts/extrudes,
  analytical planar and hole/slot cuts, and independent mesh-to-CAD deviation
  verification.
disable-model-invocation: true
---

# Fusion mesh reconstruct

Track: Fusion 360 parametric reconstruction from a `fusion-mesh-read` metrology report. Open this skill only after `fusion-mesh-read` has produced `mesh-inspection-report.json`.

## Reconstruction architecture

A real 3D scan often combines curved or stepped upper contours with analytical planar terraces, angled ramps, circular holes, and elongated slots. Reconstruct the part in five deterministic layers:

1. **User Parameters**:
   - Define named parameters for the datum-aligned envelope (`obbLengthXMm`, `obbWidthYMm`, `obbHeightZMm`), shell/base thickness (`shellThicknessMm`), terrace heights and ramp angles (`plane1HeightMm`, `plane3TiltDeg`, etc.), and every verified hole/slot callout (`holeLoop2DiaMm`, `holeLoop2XMm`, `holeLoop2YMm`, `slotLoop1LengthMm`, `slotLoop1WidthMm`, etc.).
2. **Primary Contoured Body (Multi-Station Loft or Section Extrude)**:
   - Place offset construction planes along the primary datum axis (`X` or `Y`) at the measured cross-section stations.
   - On each station plane, create a constrained sketch profile driven by the measured upper surface contour `(y, z_upper)` and lower shell offset `z_upper - shellThicknessMm` (or flat base datum when appropriate).
   - Build the base solid via `loftFeatures` across the station profiles and trim to the measured outer XY perimeter polygon.
3. **Analytical Planar Terraces & Angled Ramps**:
   - Where `fusion-mesh-read` identified high-confidence planar plateaus (`rmsMm <= 0.8 mm`), refine or cut those regions with datum planes at their exact measured `zMm` offset and `tiltDeg` angle so functional mounting faces are true analytic planes.
4. **Analytical Holes & Elongated Slots**:
   - For each interior boundary loop classified as `circular_hole`, sketch a circle at `(centerXMm, centerYMm)` with diameter `diameterMm` on its datum or angled plane and cut through the shell.
   - For each loop classified as `elongated_slot`, sketch an oriented slot or rounded rectangle at `(centerXMm, centerYMm)` with `(lengthMm, widthMm, angleDeg)` and cut through the shell.
5. **Independent Surface-Deviation Verification**:
   - Run `verify_reconstruction_deviation` in `tools/fusion_typed/mesh_reverse.py` comparing all aligned scan vertices and interior feature loops against the reconstructed BRep solid:
     - `rmsDeviationMm`: overall root-mean-square surface distance in mm.
     - `medianDeviationMm` and `p95DeviationMm`: robust error percentiles.
     - `inlierRatioWithin2Mm`: fraction of scan vertices within `2.0 mm` of the reconstructed parametric surface.
     - `featureFitSummary`: center and diameter/span residuals for all reconstructed holes, slots, and datum planes.
   - Record all metrics in `output/<job>/reconstruction-verification.json`. Do not claim an exact reconstruction unless the verification report exists and passes its gates.
