---
name: gas-code-sql-query-tuning
description: Use for /gas-code-sql-query-tuning. Use when a statement is slow and you have its plan, its rows, and the indexes that plan used.
---

# SQL query tuning

A query is fast when the planner can find the rows with an index that matches the predicate and the order, and you only fetch the columns you need. Read the plan. Do not add an index because a column appears in a WHERE clause somewhere. Measure rows examined versus rows returned.

## Measure first

1. Capture the statement as it ran, with parameters. A plan for a different literal is a different plan.
2. Read the actual plan, not only the estimated plan. PostgreSQL: `EXPLAIN (ANALYZE, BUFFERS)`. MySQL: `EXPLAIN ANALYZE` on versions that have it. SQL Server: actual execution plan. Note estimated rows versus actual rows.
3. Record time, shared-buffer hits versus reads, and rows removed by a filter after a scan.
4. Change one thing: a predicate, an index, or a rewrite that preserves the result. Re-run the same ANALYZE.
5. Check the result set, not just the time. A faster query that drops a predicate is a product bug.

## Techniques

- **Index matches the predicate.** Equality columns first, then the range, then the column you sort by, when the planner can use that order. A function wrapped around the column (`lower(email)`, `WHERE date(ts) = ...`) does not use a plain index on the column unless you index the expression.
- **Select the columns.** Avoid `SELECT *` on a wide table in a hot path. You pay I/O and you block index-only scans.
- **Kill N+1.** A query per row is a loop in the application. Join or use a single `WHERE id IN (...)`. Measure both. An enormous IN list has its own plan problem. Batch it.
- **Statistics.** A huge gap between estimated and actual rows means stale stats, a bad type, or a correlated predicate. Analyze before you rewrite.
- **The right join.** A nested loop over a large outer side with an inner sequential scan is the quadratic case (`gas-code-complexity-audit`). An index on the inner key or a hash join changes the slope.
- **Pagination.** A large `OFFSET` scans and discards. Keyset pagination (`WHERE id > $last ORDER BY id`) uses the index. Confirm the order is stable.

## Worked pass

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, status FROM jobs WHERE tenant = $1 AND status = 'queued' ORDER BY id LIMIT 50;
```

Read the node type, actual rows, and buffers. A `Seq Scan` that removes 2 million rows to return 50 is an index candidate on `(tenant, status, id)`. Create it, ANALYZE the table if you are not on a version that does this for you, and run the same EXPLAIN. Compare the result rows, not only the milliseconds.

## Pitfalls

- An index for every column. Write amplification and a planner that picks the wrong one.
- Tuning a query in a session that has different work_mem or a warm cache than production, then shipping the plan as a promise.
- `ANALYZE` of a sample that misses the skew. The plan is stable and still wrong for the heavy tenant.
- A hint or a fixed plan that hides a missing statistic. Prefer the statistic.
- Rewriting into a scalar subquery per row. You reintroduced N+1 inside SQL.

## Pair with

`gas-code-complexity-audit`, `gas-code-tail-latency`, `gas-code-caching-memoization`

## Checklist

- [ ] The actual plan and the row estimates are recorded
- [ ] Rows examined versus rows returned are stated
- [ ] One index or one rewrite is the change
- [ ] The result set is unchanged
- [ ] The same EXPLAIN ANALYZE is the after evidence

## Sources

- [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html). How to read estimated versus actual rows and buffers.
- [PostgreSQL indexes](https://www.postgresql.org/docs/current/indexes.html). Which index types exist and what a multicolumn index can serve.
- [Use The Index, Luke](https://use-the-index-luke.com/). Winand's guide: predicates, order, and why OFFSET is slow.
- [MySQL EXPLAIN](https://dev.mysql.com/doc/refman/8.0/en/explain.html). The plan output for MySQL, including ANALYZE where the version supports it.
