---
name: gas-code-sparse-linear-algebra
description: Use for /gas-code-sparse-linear-algebra. Use when a matrix is mostly zeros and a dense algorithm is spending time and memory on those zeros.
---

# Sparse linear algebra

A sparse matrix stores the nonzeros. The format (CSR, CSC, COO, or a blocked variant) has to match the operation. A format that is fast for a matvec can be awful for a construction or a factorization. Measure fill-in and bandwidth. Do not densify a matrix that does not fit.

## Measure first

1. Record dimension, number of nonzeros, and the operation (matvec, triangular solve, factorization).
2. Time a single operation after the matrix is built. Building and solving are different costs. Say which you are optimizing.
3. For a solve, record the residual norm, not only the time (`gas-code-numerical-stability`). A fast wrong factor is not a result.
4. Note symmetry, definiteness, and whether the pattern changes between solves. A preconditioner you rebuild every call can dominate.
5. Change one thing: format, ordering, or the iterative method. Re-measure time and residual.

## Techniques

- **CSR for row-wise matvec.** Compressed sparse row is the default for a product Ax when you walk rows. CSC matches A^T or a column algorithm. COO is for construction, then convert.
- **Do not densify the hot kernel.** A 10^6 by 10^6 matrix with a few nonzeros per row is not a dense GEMM. It is a sparse matvec and a `gas-code-roofline-model` bandwidth problem.
- **Ordering for factorization.** Fill-in decides memory. AMD, nested dissection, or the library's default ordering is part of the method. Record which you used.
- **Iterative methods.** CG for SPD, GMRES or BiCGSTAB otherwise, with a preconditioner. Saad's book is the map. A method that does not reduce the residual is the wrong method or a broken preconditioner.
- **Preconditioner reuse.** If the pattern is fixed, build the preconditioner once. If the values change a little, say whether you still reuse it, and check the residual.
- **Library.** Use a maintained library (Eigen sparse, SciPy, PETSc, SuiteSparse) unless the profile says the library is the wrong algorithm. Then change the call, not the library's internals.

## Worked pass

```python
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import spsolve
A = csr_matrix(A_dense)  # only if A_dense already fits; otherwise build CSR directly
x = spsolve(A, b)
print(np.linalg.norm(A @ x - b))
```

The residual is the correctness check. If construction of `A` is the profile, stop converting from a dense array and assemble CSR or COO from triplets. If the solve is the profile, look at ordering and at whether an iterative method was the right call.

## Pitfalls

- A dense conversion "for convenience" that blows memory.
- Changing values in a structure that assumed a sorted, unique index pattern.
- An iterative method with no residual check and a loose default tolerance.
- A preconditioner that costs more than a direct solve at this size.
- Assuming CSR index width. A matrix past 2^31 nonzeros needs a 64-bit index. The library docs say how.

## Pair with

`gas-code-numerical-stability`, `gas-code-roofline-model`, `gas-code-optimization-solvers`

## Checklist

- [ ] nnz, dimension, and the operation are recorded
- [ ] The format matches the traversal
- [ ] A residual or a known solution is checked
- [ ] Ordering and preconditioner are named if you factor or iterate
- [ ] Time and residual are re-measured after one change

## Sources

- [Saad, Iterative Methods for Sparse Linear Systems](https://www-users.cse.umn.edu/~saad/IterMethBook_2ndEd.pdf). The book, second edition, from the author. Krylov methods and preconditioning.
- [SciPy sparse](https://docs.scipy.org/doc/scipy/reference/sparse.html). Formats and the operations each format supports well.
- [SuiteSparse](https://people.engr.tamu.edu/davis/suitesparse.html). Davis's sparse factorizations and orderings.
- [PETSc](https://petsc.org/release/docs/). Distributed sparse linear algebra. Use it when the matrix no longer fits one machine.
