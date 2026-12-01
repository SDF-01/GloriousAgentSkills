---
name: fusion-mesh-read
description: >-
  Inspects and measures a 3D scan or mesh file (.ply, .stl, .obj, .3mf),
  aligns it to a deterministic datum coordinate system, extracts planar
  surfaces, interior hole/slot boundary loops, and cross-section stations,
  and emits a structured metrology report before parametric reconstruction.
disable-model-invocation: true
---

# Fusion mesh read

Track: Fusion 360 reverse engineering from a 3D scan or triangle mesh. The scan is reference metrology, not a finished parametric feature tree. Do not approximate the mesh with an unaligned bounding box.

Run the deterministic mesh analyzer with `tools/cad/.venv/Scripts/python.exe` or `tools/fusion_typed/.venv/Scripts/python.exe`:

```powershell
tools/cad/.venv/Scripts/python.exe tools/fusion_typed/mesh_reverse.py "<path-to-mesh.ply>" --output "output/<job>/mesh-inspection-report.json"
```

## Required metrology report sections

Record the following measured outputs in `output/<job>/mesh-inspection-report.json` and summarize them in the job `description` or engineering contract before writing CAD features:

1. **Topology & Health**:
   - File format, vertex count, triangle count, total surface area (`mm^2`), and signed volume (`mm^3` if watertight).
   - Edge counts: manifold interior edges (`count == 2`), boundary edges (`count == 1`), and non-manifold edges (`count > 2`).
   - Watertight vs. single-sided open shell classification and connected boundary loop count.
2. **Canonical Datum Frame (`4x4` Rigid Transform)**:
   - Primary datum normal (`+Z`): fitted from the largest coherent planar surface cluster via area-weighted normal mode + RANSAC plane refinement.
   - Secondary orthogonal axis (`+Y`): fitted from the secondary orthogonal side wall or principal inertia axis projected into the datum plane.
   - Longitudinal axis (`+X`): right-handed cross product `+Y x +Z`.
   - Origin (`0, 0, 0` in datum coordinates): anchored so `Z = 0` lies on the primary datum plateau and `X = 0, Y = 0` sit at the lower-left corner of the datum-aligned oriented bounding box (OBB).
   - Record the rotation matrix `R` (`3x3`), scan-space origin offset, and datum-aligned OBB envelope `(lengthXMm, widthYMm, heightZMm)`.
3. **Segmented Planar & Angled Terraces**:
   - Iterative RANSAC plane table listing each major planar region: `planeId`, vertex count, surface area (`mm^2`), datum-frame unit normal `(nx, ny, nz)`, mean height `zMm` relative to `Z = 0`, tilt angle `tiltDeg` relative to `+Z`, and flatness `rmsMm`.
4. **Boundary Loops & Opening Classification**:
   - Loop `0` (largest perimeter): outer scan silhouette boundary with 2D/3D polygon control points.
   - Interior loops (`1..N`): each loop fitted to a local 3D plane via SVD, then fitted to both an algebraic circle `(centerXMm, centerYMm, centerZMm, diameterMm, radialRmsMm)` and an oriented slot/rectangle `(lengthMm, widthMm, angleDeg)`.
   - Classification rule:
     - `circular_hole`: interior closed loop with circularity `radialRmsMm / diameterMm <= 0.06` and span aspect ratio `<= 1.35`.
     - `elongated_slot`: interior closed loop with aspect ratio `> 1.35` or slot fit residual lower than circle fit.
     - `scan_artifact`: tiny dropout loop (`< 15` vertices or `< 3 mm` span) unless confirmed as a functional pilot hole.
5. **Cross-Section Stations**:
   - Ordered `X` and `Y` section slices across the aligned OBB, capturing upper surface height profile `z_upper(x, y)`, outer span bounds `[y_min(x), y_max(x)]`, and simplified polyline/spline control points for parametric loft or extrude sketches.

## Next step

After `mesh-inspection-report.json` is generated and reviewed, open `fusion-mesh-reconstruct` to build the parametric BRep solid and verify point-to-surface deviation against the aligned mesh.
