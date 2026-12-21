# Initial PostgreSQL migration · Phase 3D

**Offline artifact only.** No database was inspected or changed. Source d738150 on migration/neon-postgresql. Read the [constraint register](DATABASE_INTEGRITY_RULES.md), [setup](DATABASE_SETUP.md), [business rules](BUSINESS_RULES.md) and [source reconciliation plan](FIREBASE_MIGRATION_MAPPING.md) together.

## Files and reproducibility

- [Migration](../prisma/migrations/20261221133059_initial_schema/migration.sql) contains the Prisma-generated DDL followed by a clearly marked block of hand-written row checks. Keep both in review. An empty-model diff alone omits these checks.
- [Provider lock](../prisma/migrations/migration_lock.toml) records PostgreSQL. Preserve the directory order and file bytes once applied. Commit both together after authorization.
- Local Node 24.24.0 and Prisma 7.10.1. The installed migrate diff help confirmed the following arguments. The CLI ran with environment-file loading disabled and DIRECT_URL removed from its own process. Neither comparison endpoint was a datasource. Prisma wrote UTF-8 directly, avoiding PowerShell redirection.

```text
prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output prisma/migrations/20261221133059_initial_schema/migration.sql
```

Historical command only. For comparison generate to a fresh scratch destination outside migration history. Review the generated section against schema.prisma and check the hand-written tail independently. Never regenerate over reviewed history. Prisma format, validate and generate cannot prove the SQL will execute.

## Phase 3E runbook · future approval required

1. Independently confirm the project, isolated development branch, direct endpoint, database, role and target schema using the Neon dashboard and read-only database identity checks. Match the approved development endpoint guard in the project configuration. Never log URLs or credentials. Stop on any mismatch. A branch name in Git proves nothing about the database.
2. Inventory schemas, search path, tables, enum types, sequences, indexes, dependencies, data, permissions and any Prisma migration history. Compare with migration status. Expect an empty application namespace with no conflicting objects or history. An existing public namespace alone may be normal. Never assume a Neon branch is empty, including one cloned from production. If occupied, stop and plan an independently verified fresh environment or separate baseline and reconciliation. Do not delete or falsely mark objects as applied.
3. Verify PostgreSQL version, DDL privileges, backup and tested restore point. Use a disposable isolated rehearsal branch with no application traffic. Review the exact migration bytes and all pending directories. Check SQL formatting, enum order, lock provider and source revision. Only after separate approval use the pinned local Prisma CLI with **migrate deploy** against the verified direct development connection. It applies all pending files. Never use a schema push as a substitute.
4. Verify migration status, history checksum and finished timestamp. Inspect actual catalog names, column types, defaults, nullability, constraints, indexes and delete actions against the register. Check the custom predicates explicitly. Run synthetic accepted and rejected cases in isolated transactions, using savepoints for expected failures. Exercise two concurrent sessions for duplicate receipts, overlapping schedules, cash collection, price changes, reversal limits and refunds. Verify exact decimal values on round trips, actor restrictions, historical reprints and inactive-customer collections. Recheck for pending migrations.
5. Detect drift by comparing the verified live schema against a separate clean replay of the same migration files and against the Prisma model. Inspect catalogs for checks, grants and any unsupported features that a Prisma diff can miss. Migration status alone checks history. Investigate discrepancies before further writes.

## Failure and production controls

Do not assume all statements roll back together. Stop writers, preserve migration logs and checksum, and inventory partial changes. Do not blindly retry, reset or drop objects. Prefer returning traffic to the unchanged previous environment and rehearsing a fix on a fresh isolated branch restored from the verified checkpoint. For retained partial state, review a forward repair with the database owner. Resolve failed migration metadata only after the actual state matches the chosen recovery and approval is recorded. An applied migration stays immutable.

Production requires separate approval, a production-safe configuration and role review (the existing development guard must remain intact), independent target inventory, backup/restore rehearsal, deployment window and write freeze. Repeat the tested sequence through one controlled release job. Reconcile Firebase independently before switching traffic. Keep legacy recovery available. Once new writes begin, capture and reconcile their delta before any traffic rollback. Never route traffic to a stale copy.

## Practical SQL guide

| Concept | Shop example |
|---|---|
| SQL migration | A versioned file that changes structure, such as adding the first payment table. |
| DDL | Data definition language describes tables, types, keys and rules. |
| CREATE TABLE | Declares columns and keys. A created Customer table starts without customer rows. |
| CHECK | A test on one row, such as positive payment applied. |
| Foreign key | Payment.customerId must identify an existing customer. |
| Composite foreign key | Refund needs a matching due ID and amount together. |
| Unique constraint | Two payments cannot share a receipt number. Prisma uses a unique index here. |
| Index | An ordered lookup structure, useful for one customer's payment dates. Extra indexes cost writes and space. |
| Transaction | Save the receipt, payment and audit together or cancel all three. |
| Migration history | Ordered files and database execution records show which version ran where. |
| Schema drift | A manual change, such as removing the payment check, can leave the database different from reviewed history. |
| Rollback | Recover a known good state while accounting for every write since the checkpoint. |
| Financial preservation | A customer can dispute last month's receipt even after an attendance correction. |
| Two validation layers | The API explains bad input and checks permissions. The database rejects invalid rows from any writer. |

## Ten interview questions

1. **Does generating SQL create tables?** Only executing DDL changes the database.
2. **Why start from empty?** It describes a complete initial structure. Verify the destination independently.
3. **Can a CHECK cap all reversals?** It sees one row. Lock the payment and sum posted reversals in a transaction.
4. **Why keep contact as text?** A leading zero is meaningful.
5. **Why does a receipt need a unique key?** Two rows must never claim the same receipt.
6. **Why use a composite refund link?** A valid obligation with a smaller payout still fails the amount match.
7. **Does an index guarantee speed?** Measure representative plans and write overhead first.
8. **Why avoid rounding each delivery?** Two sub-rupee fractions can change the aggregate payable.
9. **Why check drift after a successful deployment?** History can agree even when someone changed a live constraint.
10. **How do you recover a failed migration?** Stop writes, inspect partial state, restore or repair under review and verify history and data.
