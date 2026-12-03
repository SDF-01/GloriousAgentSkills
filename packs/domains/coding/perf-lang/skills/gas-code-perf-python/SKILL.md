---
name: gas-code-perf-python
description: Use for /gas-code-perf-python. Use when a Python profile shows time in your function or in the interpreter, and you must decide between less Python, a better algorithm, or a native kernel.
---

# Python performance

CPython runs bytecode. A hot pure-Python loop over millions of rows loses to a vectorized library or to not doing the work. Profile before you reach for a new runtime. The right fix is often an algorithm (`gas-code-complexity-audit`) or a library call that already runs in native code. A JIT or a rewrite is for the loop the profile still names after that.

## Measure first

1. Sampling profile: `py-spy top` or Scalene, against the real script. `cProfile` is fine for call counts. It perturbs tight loops more than a sampler.
2. Write the function and whether the time is in Python bytecode, in a C extension, or in I/O (the sampler will show the extension or the syscall).
3. If it is a numeric loop over arrays, time a vectorized NumPy or PyTorch version before you write a Python micro-optimization.
4. If it is allocation, use memray or Scalene's memory view (`gas-code-allocation-reduction`).
5. Re-profile. A 2x claim needs the same command and the same input.

## Techniques

- **Algorithm and library first.** A Python loop that is a masked array operation is NumPy. A loop that is a hash join is a dict or a database. Do not cython a quadratic scan.
- **Stay in arrays.** Crossing the Python/C boundary per element is the cost. Pass a whole array. Pandas apply of a Python function is a loop.
- **Local names.** In a truly hot Python loop, local variables are faster than globals and attribute lookups. This is a small win. The profile says whether it is worth it.
- **Builders.** Accumulating a string with `+=` in a loop, or appending DataFrames, copies. Join a list, or preallocate.
- **Multiprocessing is not free.** Processes avoid the GIL and copy data. Threads do not speed CPU-bound bytecode. Measure the copy. For native code that releases the GIL, threads can work.
- **A new runtime is a measurement.** PyPy, a JIT build, or a compiler toolchain can win on a long-running pure-Python loop and lose on C-extension startup. Bench the real program, including import.

## Worked pass

```bash
py-spy record -o profile.svg -- python app.py
# or
python -m cProfile -o out.prof app.py && python -m pstats out.prof
```

If the SVG is one Python function walking a list of dicts, either change the structure or move the whole walk into NumPy or a database. Re-record the same way. Do not compare a `cProfile` number to a `py-spy` number.

## Pitfalls

- Optimizing a script whose wall time is a network call. The profile will show the client library waiting.
- `timeit` on a function that caches the result after the first call.
- A multiprocessing pool that pickles a huge object each task.
- Global interpreter assumptions from an old article. Check whether the extension releases the GIL on your version.
- Declaring a type-checker speedup. Annotations do not change CPython speed.

## Pair with

`gas-code-cpu-profiling`, `gas-code-complexity-audit`, `gas-code-allocation-reduction`

## Checklist

- [ ] A sampling or deterministic profile names the function
- [ ] Python time is distinguished from extension and I/O time
- [ ] A library or algorithm change was considered before a rewrite
- [ ] The same profiler and input produce the after number
- [ ] Correctness on a small input is checked if you vectorized

## Sources

- [Python profilers](https://docs.python.org/3/library/profile.html). cProfile and profile: call counts and cumulative time.
- [py-spy](https://github.com/benfred/py-spy). A sampling profiler that does not require you to modify the program.
- [Scalene](https://github.com/plasma-umass/scalene). CPU, memory, and copy volume, separating Python from native.
- [NumPy vectorization](https://numpy.org/doc/stable/user/basics.broadcasting.html). Broadcasting is how a whole-array operation replaces a Python loop.
