---
name: gas-cad-scifi-functional-logic
description: Use for /gas-cad-scifi-functional-logic. Use when deciding whether a sci-fi detail belongs on a model by giving each vent, seam, fastener, hatch, light, and cable an engineering job (heat, load, access, power, data, fluid, safety) and placing it where that job happens.
---

# Functional logic: every detail has a job

Plausibility is what separates engineered sci-fi from noise. Before adding anything, write its job. If it has none, it does not go on.

## The seven jobs

| Job | Shows up as | Lives where |
|---|---|---|
| Heat | Vents, fins, radiators, heat sinks, exhaust | Near power sources, motors, barrels, on the leeward or rear faces |
| Load | Ribs, gussets, thick frames, trusses | Along force paths, at joints and mounts |
| Access | Hatches, removable panels, latches, handles | Over anything that wears or needs service |
| Power | Cable runs, connectors, bus bars, glow cores | Between source and consumers, protected under plates |
| Data | Ports, sensor windows, antennas, indicator lights | Facing what is sensed; status lights where an operator looks |
| Fluid | Pipes, hoses, pistons, valves, fill caps | Between pump and actuator; drain points at the low side |
| Safety | Warning labels, chevrons, guards, kill switches | At pinch points, hot surfaces, lifting points, edges |

## Workflow

1. Write a two-line function story: what the object does and what powers it.
2. Draw a quick system map: source, flow paths, consumers, service points.
3. Mark force paths and heat sources on the blockout.
4. Place features by job: heat vents near the source, hatches over serviceables, cables along protected routes.
5. For each tertiary detail keep a one-line reason in the design notes or object name (`vent_motor_L`, `latch_battery_door`).
6. Prune any detail whose reason is "looks cool" and that sits in a rest area.

## Rules

- Detail density follows system density: busy at joints, power, and interfaces; calm on plain structure.
- Flow continuity: a pipe that enters a panel must come out somewhere logical or end at a connector.
- Symmetric machines get symmetric systems, plus one or two asymmetric add-ons with a story (a repair, a sensor, a fuel line).
- Scale: functional parts relate to a human hand (handles 100 to 130 mm grip length, bolt heads relative to plate thickness).

## Pitfalls

- Vents on a passive part that has no heat source.
- Pistons that cannot move because nothing pivots.
- Cables that start and end in mid-panel.

## Checklist

- [ ] Function story written
- [ ] System map: source, flows, consumers, service points
- [ ] Each tertiary detail has a named job
- [ ] No detail floats without a connection or reason

## Sources

- Form follows function: https://en.wikipedia.org/wiki/Form_follows_function
- Dieter Rams, ten principles: https://en.wikipedia.org/wiki/Dieter_Rams
- Heat sink design basics: https://en.wikipedia.org/wiki/Heat_sink
- NASA-STD-3001 human system standards (maintainability, handholds, labeling): https://www.nasa.gov/reference/nasa-std-3001/
