---
name: fusion-joinery
description: >-
  Names a Fusion joint as a fork, tang, and cross pin before the solids
  are placed. Use on every Fusion part and assembly, after fusion-section.
  A collar or a butted face is not a clevis.
disable-model-invocation: true
---

# Fusion joinery

Track: Fusion 360. Open this file after `fusion-section` and before any component script. Do not open it for a SolidWorks job. Do not split the fork into plates. That split is only for the SolidWorks runner.

Name the joint from the picture and the motion before placing a solid.

- A clevis is one fork, a tang in the slot, and a cross pin through both lugs and the tang. The slot is wider than the tang. Both diameters are written. A clearance-fit pin cannot overlap hole material. Only a declared press/contact interface may have reviewed interference.
- The tang does not enter the lugs. The lugs do not enter the post.
- A face that only touches, with no pin through the parts, is not a joint.
- A collar on a shaft is not a clevis.
- A pin the picture shows staying in the hole gets a head or a shoulder seated on the outer face. Do not invent a fastener the picture does not show.

Washers butted to the posts, and bars that end on a face, are a failed linkage. Stop before the next component.
