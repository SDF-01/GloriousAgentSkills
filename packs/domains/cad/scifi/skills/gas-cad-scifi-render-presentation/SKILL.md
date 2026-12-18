---
name: gas-cad-scifi-render-presentation
description: Use for /gas-cad-scifi-render-presentation. Use when presenting a sci-fi model: hero three-quarter views, dark studio lighting with rim lights, gradient backdrops, turntables, orthographic callout sheets, title and spec text in the presentation, and render settings in Blender and Fusion 360.
---

# Render and presentation: sell the design

Reference: dark seamless backgrounds with a floor reflection (mech), mid-grey gradient with corner crop marks and a spec title (dagger), black backdrop with a studio logo corner (rifle).

## Shots

1. Hero three-quarter, camera slightly low for big objects (mechs, vehicles), slightly high for props.
2. Front and back orthographic pair.
3. Side profile.
4. Detail close-ups of the focal cluster.
5. Turntable 360 (optional, 120 to 240 frames).

## Lighting

- Key: large soft area light 45 degrees front-side.
- Rim: one or two strong lights behind to trace the silhouette and chamfers.
- Fill: low; keep the backdrop dark so emissives pop.
- Chamfers and micro fillets need specular highlights; move lights until edges catch.

## Backdrop and layout

- Seamless curved backdrop (cyclorama) in dark grey or a vertical gradient.
- Layout sheet: title (model code in spaced caps), short spec line, maker mark, thin border or crop marks. Original branding only.

## Blender

- Cycles, 128 to 512 samples with denoise. Filmic or AgX view transform, Look Medium High Contrast.
- Camera focal length 50 to 85 mm for heroes; orthographic camera for callouts.
- Compositor Glare (Fog Glow) for emissives; slight vignette.
- Turntable: parent model to an empty, keyframe Z rotation 0 to 360 degrees with linear interpolation.

## Fusion 360

- Render workspace, Advanced environment dark, ground plane reflections on, In-canvas or Cloud render at final quality.
- Named Views for each shot; Animation workspace for turntables and exploded views.

## Checklist

- [ ] Hero, orthos, side, details
- [ ] Rim lights trace silhouette and edges
- [ ] Dark backdrop and emissives visible
- [ ] Presentation sheet with original title and spec
- [ ] Turntable if requested

## Sources

- Blender cameras: https://docs.blender.org/manual/en/latest/render/cameras.html
- Blender color management: https://docs.blender.org/manual/en/latest/render/color_management.html
- Three-point lighting: https://en.wikipedia.org/wiki/Three-point_lighting
- Autodesk Fusion help (Render, Animation): https://help.autodesk.com/view/fusion360/ENU/
