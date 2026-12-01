# Algorithms domain (selection research → implementable skills)

Use when choosing or implementing algorithms for performance, planning, estimation, concurrency, or geometry.

## When to open this first

User mentions algorithm, complexity, Big-O, sort, search, pathfinding, A*, Dijkstra, RRT, dynamic programming, Kalman, EKF, UKF, scheduler, hash, cache, numerics, or computational geometry.

## Load order

1. This file.
2. `algorithm-selection` to pick the class.
3. **One** specialized skill from the table below.
4. If shipping code, also open the matching `packs/domains/coding` language skill.
5. If on a robot, also open `packs/domains/robotics/ENGAGE.md`.

## Skills in this domain

| Skill | Use when |
|---|---|
| `algorithm-selection` | Choose approach by constraints |
| `sorting-searching` | Sort, binary search, selection |
| `graph-pathfinding` | Graphs, grids, A*, Dijkstra, D* Lite, sampling planners |
| `dynamic-programming` | Optimal substructure / memoization |
| `state-estimation` | Kalman / EKF / UKF / complementary filters |
| `concurrency-scheduling` | Queues, priorities, work stealing, realtime |
| `hashing-caching` | Hash maps, bloom-ish ideas, cache eviction |
| `numerical-geometry` | Distances, intersections, polygons, basic meshes |

## Research stance

Prefer standard, cited algorithms over novelty. State complexity and failure modes. Do not invent asymptotic claims.
