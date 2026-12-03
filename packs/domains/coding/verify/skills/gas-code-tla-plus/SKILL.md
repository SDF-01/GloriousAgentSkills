---
name: gas-code-tla-plus
description: Use for /gas-code-tla-plus. Use when a concurrent or distributed design needs an invariant checked on a model before you write more code.
---

# TLA+

TLA+ describes a state machine and a property. TLC checks the property on a finite instance. The result is a theorem about that instance, or a counterexample. It is not a test of the implementation. Keep the spec next to the code and recheck it when the protocol changes.

## Measure first

1. Name the state variables and the next-state action. If you cannot, you are not ready to write PlusCal.
2. Write one invariant that would have caught the bug you fear. Type correctness alone is a weak invariant.
3. Pick a small finite bound (messages, processes, queue length) and say it. TLC checks that bound.
4. Run TLC. A counterexample is a trace. Read it. A green run is green only inside the bound.
5. When the protocol changes, change the spec in the same review. A spec that lags the code is fiction.

## Techniques

- **PlusCal when the team thinks in code.** PlusCal translates to TLA+. Use it for an algorithm with a program counter. Raw TLA+ is fine for a short spec.
- **One invariant.** "No two nodes commit different values for the same slot" is checkable. "The system is linearizable" needs the specification of linearizability, not the word.
- **Symmetry and constraints.** Use them to make the bound large enough to be interesting. Do not use a constraint that deletes the only state where the bug exists. If you add a constraint, say what it removes.
- **Liveness separately.** Safety first. A liveness property needs fairness. TLC will wander without it. Do not add fairness to hide a stuck state you have not understood.
- **Model the failure.** Crash, duplicate, reorder. A model that only has happy messages will pass. The interesting faults are the ones the design claims to tolerate.
- **Translate the counterexample.** Map each TLC state back to a sentence about the implementation. If you cannot, the spec and the code have diverged.

## Worked pass

```text
tlc Model -workers 4
```

Use the Toolbox or the CLI the current TLA+ release documents. Start with two processes and a queue of two. If TLC finds a trace, the shortest trace is the one you fix. If it runs out of memory, you have not proved anything. Shrink the state, do not raise the heap and walk away.

## Pitfalls

- A model so small the bug's third message never fits, reported as "TLC passed".
- An invariant that restates the code instead of the property, so it cannot fail.
- Checking a spec and never linking a state variable to a field in the code.
- Liveness properties copied from a talk, with fairness assumptions the network does not provide.
- Editing the code after a green TLC run and not editing the spec.

## Pair with

`gas-code-formal-methods-selection`, `gas-code-consensus`, `gas-code-jepsen-testing`

## Checklist

- [ ] State variables and the next-state action are written
- [ ] One safety invariant is the real property
- [ ] The finite bound is stated
- [ ] Faults the design claims to handle are in the model
- [ ] A counterexample was mapped to the code, or the green run's bound is disclosed

## Sources

- [Lamport, Specifying Systems](https://lamport.azurewebsites.net/tla/book.html). The book. Models, TLC, and what a specification is.
- [The TLA+ home page](https://lamport.azurewebsites.net/tla/tla.html). Tools and papers from Lamport.
- [Practical TLA+](https://link.springer.com/book/10.1007/978-1-4842-3829-5). Wayne's book. A shorter path into PlusCal and TLC.
- [Newcombe et al., How Amazon Web Services Uses Formal Methods](https://doi.org/10.1145/2699417). What TLC found on real distributed designs.
