---
name: reverse-vehicle
description: >-
  Turns a car photo, drawing, or scan note into a coordinate frame and a claim
  list before any solid. Use when the user asks to reverse engineer a vehicle
  or a Formula 1 style part.
  When the harness chose Fusion, follow the Fusion section.
disable-model-invocation: true
---

# Reverse a vehicle

Track: Brief, then a native layout. Read `prompt-to-parametric/image-reading.md` when a picture is attached. This skill writes the frame and the claims. It does not extrude the picture.

## Frame

Write this in the job description unless the user already named a frame:

- Origin on the ground, on the centerline, at the front axle.
- Car forward is model +Z. Car right is model +X. Car up is model +Y.
- Front plane: front axle. Top plane: ground. Right plane: centerline.

## From the reference

Record, before features:

- What was counted: wheels, links, wings, and body volumes that are actually visible.
- Which length, if any, is a known millimeter. That length is the only scale.
- Each hard point as stated, derived, assumed, or missing. A missing point is one question.
- Left and right. Mirror only when the user says the car is symmetric.
- Notes and arrows. A rotation arrow is not a solid. A livery mark is not a surface.

A pixel span stays a pixel span. Do not convert it.

## Then

Open `vehicle-layout` for the wheelbase and tracks. Open `vehicle-corner` only for the one corner they asked to build. Open `vehicle-aero` only after they accept a STEP body for that surface.

Do not open all three.

## Fusion

Write the frame and the claim register before any sketch. A photo is not a millimeter. One known length is the only scale. A Fusion wing then opens `fusion-loft`. A missing hard point is one question.
