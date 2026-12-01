---
name: fusion-section
description: >-
  Names the section a Fusion solid must use before that solid is created.
  Use on every Fusion part and assembly, after fusion-design and before
  geometry. A cylinder or a ring cannot replace a pictured strap or fork.
disable-model-invocation: true
---

# Fusion section

Track: Fusion 360. Open this file after `fusion-design` and before any component script. Do not open it for a SolidWorks job.

Before the solid exists, name the section the picture shows.

- A flat link is a rectangular section, wider than it is thick, with a radiused eye. A cylinder is not that link.
- A fork is one U profile: two lugs and a slot. A ring is not a fork.
- A shaft may be a cylinder. A head or a shoulder is a second diameter on that shaft when the picture shows the pin staying in the joint.
- A pictured kink is a bend in that section, or two sections and a joint. It is not a round pipe routed over the posts.
- A barrel row is interleaved knuckles and a molded axle. A rod in a notch is not that hinge.
- A snap is a cantilever with a barb and a return into a strike. A block on a pin is not that snap.
- A lip, a rib, and a living-hinge web are those profiles. A second rectangle is not a stand-in.

A box with a rod, a block latch, or a pile of plates is a failed section when the reference shows the real profile. A clearance pass does not rescue the wrong section. Zero interference does not pass a wrong profile. Round bars and washers standing in for a pink strap and green forks are a failed linkage. Stop and name the section that was skipped.
