---
name: gas-cad-scifi-printable
description: Use for /gas-cad-scifi-printable. Use when a sci-fi model will be 3D printed (FDM or resin): minimum detail sizes, gap and emboss depths, splitting into printable parts along panel seams, orientation for clean chamfers, overhang rules for vents and recesses, keys and pins for assembly, and paint-friendly separation.
---

# Printable sci-fi: detail that survives the printer

## Minimums (state the printer and nozzle; adjust)

| Feature | FDM 0.4 mm nozzle | Resin |
|---|---|---|
| Panel gap (groove) width | 0.6 to 0.8 mm | 0.3 mm |
| Groove depth | 0.4 to 0.6 mm | 0.2 to 0.3 mm |
| Embossed text height | 0.4 mm, stroke 0.5 mm min | 0.2 mm, stroke 0.25 mm |
| Raised detail width | 0.8 mm | 0.3 mm |
| Vent slot width | 1.0 mm | 0.5 mm |
| Micro edge break | 0.3 to 0.5 mm chamfer | 0.2 mm |

## Design for the process

- **Split on seams.** Use the panel seams as part boundaries (`gas-cad-scifi-panel-splitting`). Each part prints flat or with chamfers that self-support.
- **Chamfer over fillet** helps here too: 45 degree chamfers print without supports; overhanging fillets do not.
- **Orientation.** Put the hero face up or vertical; layer lines along long panel lines hide them.
- **Recesses and vents** open upward or sideways with 45 degree roofs; teardrop or clipped tops on horizontal holes.
- **Assembly.** Alignment keys, pins (with 0.2 to 0.3 mm FDM clearance), or magnets; hide joints in seams.
- **Separate colors.** Accent trims and lenses as separate parts so they print or paint in their color.
- **Lights.** Channels for LED strips and wires; lens pockets for clear parts (`gas-cad-scifi-emissive-lights`).
- **Fits.** Clearance-fit pins must not overlap hole material; check with an interference test.

## Fusion 360

- Export each body as 3MF; Inspect > Interference on assembled parts; Mesh workspace for checks.

## Blender

- 3D Print Toolbox extension: check manifold, thickness, overhang. Apply modifiers on a copy before export.

## Checklist

- [ ] Printer and nozzle stated; minimums met
- [ ] Parts split on seams, each printable with few supports
- [ ] Orientation chosen for the hero face
- [ ] Keys, pins, or magnets with clearance
- [ ] Manifold, thickness, and interference checks pass

## Sources

- Prusa knowledge base: https://help.prusa3d.com/
- Blender 3D Print Toolbox extension: https://extensions.blender.org/add-ons/print3d-toolbox/
- Fused filament fabrication: https://en.wikipedia.org/wiki/Fused_filament_fabrication
- Autodesk Fusion help (Export, Interference, Mesh): https://help.autodesk.com/view/fusion360/ENU/
