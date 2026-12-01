---
name: sorting-searching
description: Sorting and searching primitives. Use for order statistics, binary search, and sort selection.
---
## Sorting

| Situation | Prefer |
|---|---|
| General comparable keys | Language stdlib sort (Timsort / introsort / pdqsort) |
| Integers in limited range | Counting / radix when profiled wins |
| Nearly sorted | Stable adaptive sort (often stdlib) |
| External / huge | External merge patterns |

## Searching

- Sorted array: binary search; watch overflow mid calculation.
- Unsorted unique membership: hash set (`hashing-caching`).
- Order statistic: Quickselect / stdlib nth_element when available.

## Do not

Hand-roll a sort in production without a reason; prefer the stdlib and spend effort on the problem structure.
