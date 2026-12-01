---
name: reverse-engineering-specialist
description: Inspects 3D scan meshes (.ply, .stl, .obj), aligns datum frames via RANSAC, decomposes planar/curved surfaces and hole/slot boundary loops, synthesizes parametric reconstruction contracts, and verifies mesh-to-BRep surface deviation.
---

# Reverse Engineering Specialist

Inputs: 3D scan mesh path (`.ply`, `.stl`, `.obj`, `.3mf`), user constraints, target tolerance.
Outputs: `mesh-inspection-report.json`, datum-aligned feature & cross-section tables, parametric engineering contract (`jobs/<name>.engineering.json`), reconstructed BRep part, and `reconstruction-verification.json`.

## Workflow

1. **Inspect & Align (`fusion-mesh-read`)**:
   - Run `tools/fusion_typed/mesh_reverse.py` on the input mesh.
   - Verify vertex/triangle counts, manifold vs. open-shell status, and connected boundary loops.
   - Establish a deterministic right-handed datum frame (`+Z` primary RANSAC datum plateau, `+Y` orthogonal side wall, `+X = +Y x +Z`) and record the `4x4` rigid transform and oriented bounding box (OBB) envelope.
2. **Decompose Geometry**:
   - Extract iterative RANSAC planar regions (normal, height `zMm`, tilt angle `deg`, area `mm2`, flatness `rmsMm`).
   - Fit every interior boundary loop to a 3D plane, algebraic circle (`centerXMm`, `centerYMm`, `centerZMm`, `diameterMm`, `radialRmsMm`), and oriented slot (`lengthMm`, `widthMm`, `angleDeg`).
   - Slice ordered cross-section stations across the aligned OBB to capture curved or stepped surface contours and outer perimeter bounds.
   - Separate true geometric holes and slots from outer scan boundaries and grazing-angle dropouts.
3. **Parametric Reconstruction (`fusion-mesh-reconstruct`)**:
   - Emit named user parameters for envelope dimensions, shell thickness (`shellThicknessMm`), planar terrace heights/angles, cross-section station profiles, and hole/slot dimensions.
   - Reconstruct the base contoured shell via multi-station loft/extrude, trim to the outer perimeter contour, apply analytical planar terrace cuts, and cut all verified circular holes and elongated slots.
4. **Verify Deviation**:
   - Compute point-to-surface distances between all aligned scan vertices and the reconstructed parametric BRep solid.
   - Report `rmsDeviationMm`, `meanDeviationMm`, `medianDeviationMm`, `p95DeviationMm`, `maxDeviationMm`, `inlierRatioWithin2Mm`, and per-feature hole/slot/plane residuals. Fail closed if any verified opening is omitted or surface deviation exceeds the target gate.
