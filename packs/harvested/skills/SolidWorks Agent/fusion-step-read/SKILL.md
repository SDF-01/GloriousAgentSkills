---
name: fusion-step-read
description: >-
  Reads a STEP assembly of plates and holes, then reports unique solids,
  diameters, cone angles, and instance transforms. Use when the user supplies
  a STEP file of a machined assembly.
disable-model-invocation: true
---

# Fusion STEP read

Track: Fusion 360, after a STEP file the user supplied. The file is the body. It is not the feature tree. `swa.cmd` does not open it. Do not use `uvx`.

Run the script with `tools/cad/.venv`. Set `step_path` to the file the user gave.

## Ask

One diameter under 1 mm, or one cone angle that is not 45 degrees on a shared cylinder axis, is one question. Do not call a 0.3 mm cylinder a drilled hole.

## Report

For each unique solid, write the envelope in mm, the volume, and the counts of plane, cylinder, and cone faces. Group cylinder diameters. Group cone semi-angles. A 45 degree semi-angle is a 90 degree countersink only when a cylinder shares that axis. Any other angle stays a question.

One row per repeated instance: translation and rotation from the first copy. Call it a mirror only when the transform is a reflection. A rotated copy is a placement.

Put that report in the job `description`.

```python
import sys
from collections import Counter
from pathlib import Path

import numpy

for parent in Path(__file__).resolve().parents:
    site = parent / "tools" / "cad" / ".venv" / "Lib" / "site-packages"
    if site.exists():
        sys.path.insert(0, str(site))
        break

from OCP.Bnd import Bnd_Box
from OCP.BRepAdaptor import BRepAdaptor_Surface
from OCP.BRepBndLib import BRepBndLib
from OCP.BRepGProp import BRepGProp
from OCP.GeomAbs import GeomAbs_Cone, GeomAbs_Cylinder, GeomAbs_Plane
from OCP.GProp import GProp_GProps
from OCP.STEPControl import STEPControl_Reader
from OCP.TopAbs import TopAbs_FACE, TopAbs_SOLID
from OCP.TopExp import TopExp_Explorer
from OCP.TopoDS import TopoDS

step_path = r""


def line_gap(origin_a, direction_a, origin_b, direction_b):
    ax, ay, az = direction_a
    bx, by, bz = [origin_b[i] - origin_a[i] for i in range(3)]
    cx = ay * bz - az * by
    cy = az * bx - ax * bz
    cz = ax * by - ay * bx
    return (cx * cx + cy * cy + cz * cz) ** 0.5


def inertia_axes(solid):
    props = GProp_GProps()
    BRepGProp.VolumeProperties_s(solid, props)
    centre = props.CentreOfMass()
    matrix = props.MatrixOfInertia()
    values = numpy.array(
        [[matrix.Value(row, col) for col in range(1, 4)] for row in range(1, 4)],
        dtype=float,
    )
    _eigenvalues, vectors = numpy.linalg.eigh(values)
    if numpy.linalg.det(vectors) < 0:
        vectors[:, 0] *= -1
    return (centre.X(), centre.Y(), centre.Z()), vectors


def read_solids(path):
    reader = STEPControl_Reader()
    status = reader.ReadFile(str(path))
    if int(status) != 1:
        raise RuntimeError("The STEP file did not load.")
    reader.TransferRoots()
    shape = reader.OneShape()
    found = []
    explorer = TopExp_Explorer(shape, TopAbs_SOLID)
    while explorer.More():
        solid = TopoDS.Solid_s(explorer.Current())
        box = Bnd_Box()
        BRepBndLib.Add_s(solid, box)
        xmin, ymin, zmin, xmax, ymax, zmax = box.Get()
        props = GProp_GProps()
        BRepGProp.VolumeProperties_s(solid, props)
        faces = Counter()
        diameters = Counter()
        cones = Counter()
        cylinder_axes = []
        cone_axes = []
        face_explorer = TopExp_Explorer(solid, TopAbs_FACE)
        while face_explorer.More():
            face = TopoDS.Face_s(face_explorer.Current())
            surface = BRepAdaptor_Surface(face)
            kind = surface.GetType()
            if kind == GeomAbs_Plane:
                faces["plane"] += 1
            elif kind == GeomAbs_Cylinder:
                faces["cylinder"] += 1
                radius = surface.Cylinder().Radius()
                diameters[round(radius * 2.0, 2)] += 1
                gp_axis = surface.Cylinder().Axis()
                loc = gp_axis.Location()
                direction = gp_axis.Direction()
                cylinder_axes.append(
                    ((loc.X(), loc.Y(), loc.Z()), (direction.X(), direction.Y(), direction.Z()), round(radius * 2.0, 2))
                )
            elif kind == GeomAbs_Cone:
                faces["cone"] += 1
                degrees = round(surface.Cone().SemiAngle() * 57.2957795, 1)
                cones[degrees] += 1
                gp_axis = surface.Cone().Axis()
                loc = gp_axis.Location()
                direction = gp_axis.Direction()
                cone_axes.append(
                    ((loc.X(), loc.Y(), loc.Z()), (direction.X(), direction.Y(), direction.Z()), degrees)
                )
            face_explorer.Next()
        shared = 0
        for origin, direction, degrees in cone_axes:
            if abs(degrees - 45.0) > 0.6:
                continue
            for other_origin, other_direction, diameter in cylinder_axes:
                if diameter < 1.0:
                    continue
                dot = abs(sum(direction[i] * other_direction[i] for i in range(3)))
                if dot > 0.99 and line_gap(origin, direction, other_origin, other_direction) < 0.5:
                    shared += 1
                    break
        centre, axes = inertia_axes(solid)
        found.append(
            {
                "size": (round(xmax - xmin, 2), round(ymax - ymin, 2), round(zmax - zmin, 2)),
                "volume": round(props.Mass(), 1),
                "faces": dict(faces),
                "diameters": dict(diameters),
                "cones": dict(cones),
                "countersinks": shared,
                "centre": centre,
                "axes": axes,
            }
        )
        explorer.Next()
    return found


def signature(solid):
    drills = tuple(sorted((dia, count) for dia, count in solid["diameters"].items() if dia >= 1.0))
    cones = tuple(sorted(solid["cones"].items()))
    return (round(solid["volume"], 0), drills, cones)


def main():
    if not step_path:
        raise RuntimeError("Set step_path to the STEP file before reading it.")
    solids = read_solids(step_path)
    groups = {}
    for index, solid in enumerate(solids):
        groups.setdefault(signature(solid), []).append(index)
    questions = []
    for index, solid in enumerate(solids):
        if index != groups[signature(solid)][0]:
            continue
        print("unique", index, "size_mm", solid["size"], "volume", solid["volume"], "faces", solid["faces"])
        print("  diameters_mm", solid["diameters"])
        print("  cone_semi_deg", solid["cones"], "countersink_axes", solid["countersinks"])
        for dia, count in solid["diameters"].items():
            if dia < 1.0:
                questions.append("diameter " + str(dia) + " mm x" + str(count) + " on solid " + str(index))
        for angle, count in solid["cones"].items():
            if abs(angle - 45.0) > 0.6:
                questions.append("cone " + str(angle) + " deg x" + str(count) + " on solid " + str(index))
    for key, indexes in groups.items():
        source = solids[indexes[0]]
        for index in indexes[1:]:
            copy = solids[index]
            translation = tuple(round(copy["centre"][axis] - source["centre"][axis], 2) for axis in range(3))
            rotation = copy["axes"].T @ source["axes"]
            kind = "mirror" if numpy.linalg.det(rotation) < 0 else "placement"
            print("instance", index, "of", indexes[0], kind, "translation_mm", translation)
    if questions:
        print("questions", len(questions))
        for item in questions:
            print("  question", item)
    else:
        print("questions 0")


if __name__ == "__main__":
    main()
```

Copy the script to a `.py` file inside the repository before running it, so it can find `tools/cad/.venv`. Set `step_path` to the STEP file.

## Rebuild

After the report is in the job description:

1. Extrude the larger plate to its envelope. That is one solid.
2. Open `fusion-hole`. A cylinder the report marked as a drill is the hole diameter. A 45 degree cone that shares that axis is the countersink. Leave every questioned diameter out.
3. Open `fusion-pattern` when equal drills repeat on one grid.
4. Place the second copy at the measured translation and rotation. Use `fusion-mirror` only when the report says `mirror`. A rotated copy is a placement.
5. Open `fusion-capture`. Body count and envelope must match within 1 mm.

Do not remodel every face of a 308 face solid in one script. The first rebuild is the larger plate's envelope and the drill diameters. The 0.3 mm cylinders wait.
