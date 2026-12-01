---
name: frontier-harness
description: >-
  State machine for functional CAD: intake, concept, detailed design, build,
  verify, bounded repair, and release on a typed design graph. Use for any new
  part or assembly that must work, not just look right.
disable-model-invocation: true
---

# Frontier harness

The design graph (`jobs/<name>.design.json`, schema v2) is the contract. Prose in a job `description` is not intent the program can check.

Read `registry/cad-capabilities.json` and root `AGENTS.md` before selecting operations. The SolidWorks v1 runner is not a v2 executor. Fusion hole/joint/export stubs are unsupported. For the authorized imported clevis example run `swa.cmd mechanism clevis`; an external build command is recorded explicitly and the artifact is measured in a separate process after STEP reimport.

## States

| State | Required input | Output | Exit gate |
| --- | --- | --- | --- |
| Intake | request, reference, STEP, or 3D scan mesh (`.ply`/`.stl`/`.obj`) | claim register, section list, mesh metrology report (when scan attached) | every claim stated, derived, assumed, missing, or unsupported |
| Concept | claims | function register, component and interface graph | loaded parts name load, direction, and carrying faces |
| Detailed design | function register | parameters, joints, manufacturing plan, verification plan, CAD program | `swa.cmd design validate` passes with no questions |
| Build | CAD program | CAD operations, inspection evidence | one component at a time, inspect before the next |
| Verify | evidence | assertion results, claim statuses | `swa.cmd design verify` error gates pass |
| Repair | failed assertions | one targeted change | at most 3 attempts per gate, full re-verify each time |
| Release | passing verification | release packet | unverified claims are listed, never hidden |

## Rules

- No geometry before the function register validates. A shape must match its function: a plate is not a fork, hinge barrel, snap, seal, gear, or airfoil.
- Every dimension has unit, tolerance, source, and an edit handle. Every interface names connector, fit or clearance, locating role, and load role.
- Typed operations first (`tools/fusion_typed` for Fusion, `swa.cmd` for SolidWorks). Raw scripts are a logged escape hatch and still face the same gates.
- The verifier is independent. A saved file, a successful script, a screenshot, or a created mate is not proof of function.
- Evidence must include matching design/artifact hashes, measured component bodies, explicit feature health, every interference pair including zeros, and full sampled travel. Fixtures, missing claim links and non-finite values fail. Release refuses failed gates.
- A clearance-fit pin cannot overlap hole material. Only declared press interfaces can waive interference.
- Record scope in `intent.limitations`: rigid sampled transforms are not native joints or continuous collision proof; analytical screens are not material strength qualification or simulation results.
- Motion is driven through its stated range and returned home before a mechanism is called functional.
- Missing airfoil, gear module, thread class, load, or material property is one question. Do not fill it from memory.
- Commands: `swa.cmd design validate|plan|inspect|verify|repair|migrate|benchmark|release`, `swa.cmd inventory`, `python tools/registry/build_registry.py`.
