---
name: fusion-solids
description: >-
  Names each Fusion solid, the face it sits on, and the solids it must not
  enter before that component is created. Use only after the harness has
  chosen Fusion and the assembly has more than one component.
disable-model-invocation: true
---

# Fusion solids

Track: Fusion 360. Open this file only after `fusion-assembly` on a Fusion assembly. Do not open it for a SolidWorks job.

`fusion-section` and `fusion-joinery` name the section and the joint before this file. Before the script that creates a component, write three names in the job description:

- The solid. A cylinder is a pin, a post, or a bar. A ring is a collar. A flat strap is a link. Do not put a clevis name on a collar, or a post name on a second cylinder stuck through the plate.
- The seat. The face or axis it sits on, and which component owns that face.
- The keep-out. The solids it must not enter.

A post that belongs to the base is one body with the base. A second component through the plate is a failed object.

A clearance-fit pin cannot overlap hole material. Both diameters are already written. A radial gap is that pair only. Every other shared volume is a failed object.

Pink bars through green collars, and posts or collars in the same volume as the plate or the pins, are the failed linkage. Do not add the next component on top of that result.
