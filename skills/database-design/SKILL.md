---
name: database-design
description: Use when designing or reviewing a database schema — tables, relationships, indexes, migrations, and safe changes to production data.
---

# Database Design

Code can be rewritten in a weekend; a schema with two years of client data cannot.
Model the real-world rules first, index for queries you actually run, and treat
every migration as surgery on a live patient.

## When to use this skill

- Starting a project: users, orders, bookings, inventory, payments.
- Queries slow down as tables pass tens of thousands of rows.
- Adding a feature that needs new tables or changes existing ones.
- Reviewing a schema before a client depends on it in production.

## Workflow

1. **Write the nouns and rules in plain sentences.** "A booking belongs to one
   customer and one room; a room cannot have two overlapping bookings." If a rule
   cannot be stated, it cannot be modelled — clarify before creating tables.
2. **Normalise until facts live in one place.** Customer email stored once, in
   `customers`, not copied onto every order. Denormalise later, deliberately,
   for a measured read problem — and write down what keeps copies in sync.
3. **Choose keys you will not regret.** Surrogate primary keys (UUID or
   bigint) for identity; unique constraints for real-world uniqueness
   (email, invoice number). Never use phone number or email as a primary key:
   people change both, and merges become nightmares.
4. **Let the database enforce the rules.** `NOT NULL`, foreign keys, `CHECK`
   constraints (price ≥ 0, end_date > start_date), and unique indexes catch
   bugs from every app, script, and tired developer at 2 a.m. Application
   validation is the friendly layer; constraints are the truth.
5. **Pick types that match reality.** Money as integer minor units (paise/
   cents) or `DECIMAL`, never float. Timestamps as `timestamptz` in UTC.
   Status as a constrained set, not free text — "Paid", "paid ", and "PAID"
   are three statuses to a `GROUP BY`.
6. **Index for named queries, not vibes.** For each frequent query, index its
   filter + sort columns together, e.g. `(customer_id, created_at DESC)` for
   "a customer's recent orders". Verify with `EXPLAIN ANALYZE`; a sequential
   scan on a 500k-row table in a user-facing query is a bug, not a detail.
7. **Plan deletion and history.** Soft-delete (`deleted_at`) where records
   must be recoverable or audited — orders, invoices, bookings. Hard-delete
   only where law or privacy requires it, and know which tables cascade.
8. **Migrate in expand-and-contract steps.** Add the new column nullable,
   backfill in batches, deploy code that writes both, then drop the old. A rename
   in one migration breaks still-running old code. Every migration needs a
   tested rollback or a stated reason it has none.
9. **Back up, then prove restore works.** Automated daily backups minimum,
   point-in-time recovery for anything holding money, and a restore drill on
   a scratch instance at least quarterly. An untested backup is a rumour.
10. **Watch growth before it watches you.** Track table sizes and slowest queries
    monthly. Archive/partition past ~10M rows; index before the Diwali sale.

## Example: bookings that cannot double-book

```sql
CREATE TABLE bookings (
  id          uuid PRIMARY KEY,
  room_id     uuid NOT NULL REFERENCES rooms(id),
  customer_id uuid NOT NULL REFERENCES customers(id),
  starts_at   timestamptz NOT NULL,
  ends_at     timestamptz NOT NULL,
  status      text NOT NULL CHECK (status IN ('held','confirmed','cancelled')),
  total_paise bigint NOT NULL CHECK (total_paise >= 0),
  CHECK (ends_at > starts_at)
);
CREATE INDEX bookings_room_time ON bookings (room_id, starts_at);
CREATE INDEX bookings_customer_recent ON bookings (customer_id, starts_at DESC);
```

## Checklist

- [ ] Business rules written in sentences before tables were created
- [ ] Each fact stored once; any denormalisation documented with sync plan
- [ ] Surrogate primary keys; unique constraints on real-world identifiers
- [ ] NOT NULL, foreign keys, and CHECK constraints enforce core rules
- [ ] Money in minor units/DECIMAL; timestamps UTC; statuses constrained
- [ ] Indexes match named queries and are verified with EXPLAIN ANALYZE
- [ ] Soft vs hard delete decided per table; cascades understood
- [ ] Migrations expand-and-contract, batched backfills, rollback tested
- [ ] Backups automated; a restore has actually been performed and timed
- [ ] Table growth and slow queries reviewed on a schedule

## Quality bar

The database itself rejects impossible data — overlapping bookings, negative totals,
orphan orders — even if buggy code asks nicely. Common queries stay fast at ten
times today's row count, and restore is a rehearsed procedure, not a hope.

## Common mistakes

- **Comma-separated lists in a column.** `tag_ids = '3,7,12'` cannot be joined or
  constrained. Use a join table; future you sends thanks.
- **Floats for money.** 0.1 + 0.2 ≠ 0.3, and invoices must add up to the paisa.
  Integer minor units or DECIMAL, always.
- **Indexing everything "just in case".** Each index slows every write and
  costs disk. Index the queries you run; drop indexes nothing uses.
- **Renaming columns in one deploy.** Old code still running reads the old
  name and crashes. Expand, backfill, contract — in separate steps.
- **No foreign keys because "the app handles it".** A script or race then leaves
  orphans no report can explain.
- **Backups never restored.** The first restore attempt happens during the
  outage, and fails. Drill quarterly on a scratch instance.
