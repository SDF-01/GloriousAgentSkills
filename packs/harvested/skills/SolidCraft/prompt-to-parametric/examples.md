# Translation examples

Sizes in example 1 and example 3 are stated by the imaginary user. Example 2 stops because the image states none.

## 1. Plate sentence

User: "100 by 60 by 8 mm steel plate, four M6 clearance holes, 15 mm from the vertical edges and 12 mm from the horizontal edges, 0.5 mm edge break."

Register:

- stated: `plateWidth` 100, `plateHeight` 60, `plateThickness` 8, insets 15 and 12, chamfer 0.5, material steel, four holes
- derived: four centers
- stated from `solidworks-holes`: M6 normal clearance `holeDiameter` 6.6
- missing: none
- tree: one part

```json
{
  "name": "Clearance Plate",
  "units": "mm",
  "description": "Source: user sentence. Stated: 100 x 60 x 8 plate, four M6 normal clearance holes, insets 15 and 12, chamfer 0.5, steel. Derived: hole centers. Tree: Plate/Body, Plate/BoltHoles, Plate/EdgeBreak.",
  "parameters": {
    "plateWidth": 100,
    "plateHeight": 60,
    "plateThickness": 8,
    "holeDiameter": 6.6,
    "holeInsetX": 15,
    "holeInsetY": 12,
    "chamfer": 0.5
  },
  "parts": [
    {
      "name": "Plate",
      "fileName": "Plate.sldprt",
      "description": "Four M6 clearance holes. ISO 273 normal, 6.6 mm.",
      "material": "Plain Carbon Steel",
      "features": [
        {
          "type": "extrude",
          "name": "Body",
          "plane": "Front",
          "depth": "plateThickness",
          "profile": {
            "shape": "rectangle",
            "width": "plateWidth",
            "height": "plateHeight",
            "centered": true
          }
        },
        {
          "type": "cut",
          "name": "BoltHoles",
          "plane": "Front",
          "end": "throughAll",
          "profiles": [
            { "shape": "circle", "diameter": "holeDiameter", "x": "plateWidth / 2 - holeInsetX", "y": "plateHeight / 2 - holeInsetY" },
            { "shape": "circle", "diameter": "holeDiameter", "x": "-(plateWidth / 2 - holeInsetX)", "y": "plateHeight / 2 - holeInsetY" },
            { "shape": "circle", "diameter": "holeDiameter", "x": "plateWidth / 2 - holeInsetX", "y": "-(plateHeight / 2 - holeInsetY)" },
            { "shape": "circle", "diameter": "holeDiameter", "x": "-(plateWidth / 2 - holeInsetX)", "y": "-(plateHeight / 2 - holeInsetY)" }
          ]
        },
        {
          "type": "chamfer",
          "name": "EdgeBreak",
          "distance": "chamfer",
          "features": ["Body"]
        }
      ]
    }
  ]
}
```

Edit handle: `holeInsetX` moves the vertical-edge distance of all four holes. `holeDiameter` resizes the pattern. `plateThickness` changes only `Body`.

Audit: 6.6 appears only as `holeDiameter`. 15 and 12 are not copied into the four centers.

## 2. Photo with no callouts

User attaches a bench photo of a bracket and says "model this."

Visible observations to write before any geometry:

- One photo, perspective, front-ish.
- A flat plate and a second plate that appears to meet it at an angle.
- Several dark circles on the front plate. Count only the circles fully in frame.
- No dimension text, no unit, no ruler the user asked to read.
- Back faces and thickness are hidden.

Register class for every size: missing.

Question, once: "What are the units and the plate width, height, thickness, leg length, hole diameter, and hole insets?"

Do not write `jobs/*.json` feature values in this turn. Do not export an STL of a guessed bracket.

## 3. L sentence, split tree

User: "L-bracket, 80 mm upright, 50 mm foot, 40 mm wide, 6 mm thick, aluminum."

The outline is a polygon, which this runner rejects. The parametric tree is two plates.

Ask nothing else if those four sizes and the material are the whole request. The split is required by the builder. State it in the description as the tree choice, and build it. The user asked for an L, and two mated plates are that L in this runner.

Parameters: `uprightLength` 80, `footLength` 50, `width` 40, `thickness` 6.

Parts:

- `Upright`: Front rectangle, width `width`, height `uprightLength`, depth `thickness`.
- `Foot`: Front rectangle, width `width`, height `footLength`, depth `thickness`.

Assembly: `Upright` fixed. `Foot` coincident to the upright face at the shared corner, then a second mate so the 50 mm leg lies in the perpendicular direction. Exact mate entities follow `solidworks-assemblies` after the parts exist. Do not lock the foot in place of those mates.

Edit handle: `uprightLength` changes only the upright. `thickness` is shared, so both plates update together.

Unsupported if they later ask for a bend radius: a sheet-metal bend is not a job feature. Record it and ask before approximating the corner with the existing square plates.
