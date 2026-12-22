# Phase 3E · Neon development integrity tests

> Phase 5A supersedes all former fixture instructions below. Never run database-writing tests on development or restart bootstrap. See [testing safeguards](TESTING_SAFEGUARDS.md). The testing baseline is recorded. Require fresh [verification](TESTING_ENVIRONMENT.md) before every suite.

## Read-only checkpoint before deployment

2026-12-21, migration/neon-postgresql at 43c2235. Project milk-shop-management, development branch, AWS us-east-1, database milk_shop. Both URLs matched the owner-confirmed hostname fingerprint, direct/pool pairing and verify-full guard. No inherited URL overrides. Prisma config resolved the same direct URL. Both TLS connections reported PostgreSQL 18.7, public as current schema and read-only transactions. Both saw zero additional application schemas, relations, user types, routines, tables or migration histories. Consequently no existing business rows or failed migrations were present. Project attribution uses the owner-confirmed endpoint, without separate dashboard access.

Recovery baseline is an empty application namespace. No cloud snapshot or resource created. On failure stop writes, preserve logs, inspect partial objects and history, and obtain approval for a clean isolated recovery target or reviewed forward repair. Never reset or mark a failure successful. See [runbook](DATABASE_MIGRATIONS.md).

## Observed deployment and verification

- Deployed only 20261221133059_initial_schema with the installed Prisma 7.10.1 CLI under Node 24.24.0. Repeated both read-only checks immediately before deployment. The committed SQL matched the reviewed generated section and custom checks. Schema validation passed.
- Prisma migrate deploy exited 0. The first status invocation exited 1 without a captured Prisma error code. Cause undetermined. A standalone read-only retry exited 0, found one migration and reported up to date. No repair or second deployment. One _prisma_migrations row, finished, one applied step, no rollback and matching file checksum.
- PostgreSQL 18.7 public catalog contained 20 application tables plus _prisma_migrations. Checked all 170 application columns for type and nullability including NUMERIC(30,7) and (36,10). Six enums, 20 PKs, 24 FKs, 20 unique indexes (nine composite), 23 ordinary indexes and 21 validated CHECKs. PK indexes excluded from explicit index counts. Every FK restricts parent deletes. The refund amount pair restricts updates too. Reviewed names, validity and the live check definitions separately from Prisma.
- Prisma migrate diff from the configured database to schema.prisma with exit-code returned 0. No Prisma-visible drift. This does not compare arbitrary database privileges or every PostgreSQL feature.
- The user, session, account and verification columns and relationships match the intended local Better Auth core design. Staff and Invitation remain shop models. Future work must compare pinned adapter generation, table mappings, ID handling, credential uniqueness, expiry, recovery and restrictive delete semantics. No real user or administrator was created.

## Reproduction and scope

On the confirmed development branch use the [local Node 24 runtime](DATABASE_SETUP.md) from the project root and run `node --import tsx scripts/test-database-integrity.ts`. This is a clean-development fixture suite. Reserve tariff revision 1 on 2026-01-01 for the synthetic test. If real data later occupies that slot, select a free test slot before reuse. Never remove an existing tariff. Both URLs must satisfy the existing development fingerprint and TLS guard. Each direct session checks the database, PostgreSQL major and migration history.

Two rollback-only transactions, random synthetic IDs, explicit negative audit ID to avoid advancing the sequence, and savepoints for deliberate failures. T01 uses an independent synthetic customer to isolate contention on the same global request key. The second insert times out waiting, then succeeds when the first rolls back. P05 covers the separate duplicate-key rejection. T03 counts this run's identifiers across all fixture tables after both rollbacks. There is no committed-winner test. A payment API replay response, two cashiers with different intent keys, and real cash handover are outside this run.

First run had one assertion mismatch. C15 correctly rejected deletion of the referenced synthetic customer with SQLSTATE 23001 (RESTRICT). The initial harness and Phase 3D inventory expected 23503, which applies here to missing parent inserts. Updated only the test expectation. First run T03 returned zero. No migration or database constraint was changed.

## Final executed test matrix

Accepted means the statement succeeded and any returned assertion was true. Expected failures pass only when their SQLSTATE and any listed constraint match. The cases use independent inputs and do not simulate a single running financial account.

| Test ID | Description | Expected | Actual | Result |
|---|---|---|---|---|
| C01 | Create synthetic customer | accepted | accepted | PASS |
| C02 | Contact retains leading zeros | accepted | accepted | PASS |
| C03 | Publish tariff | accepted | accepted | PASS |
| C04 | Duplicate tariff revision | 23505 MilkPrice_effectiveOn_revision_key | 23505 MilkPrice_effectiveOn_revision_key | PASS |
| C05 | Morning Majah 1.5 litres | accepted | accepted | PASS |
| C06 | Evening Goka 0.5 litres | accepted | accepted | PASS |
| C07 | Duplicate slot | 23505 Attendance_customerId_day_shift_milk_key | 23505 Attendance_customerId_day_shift_milk_key | PASS |
| C08 | Negative milk | 23514 | 23514 | PASS |
| C09 | Charged absence | 23514 Attendance_charge_check | 23514 Attendance_charge_check | PASS |
| C10 | Zero delivery and charge | accepted | accepted | PASS |
| C11 | Missing customer | 23503 Attendance_customerId_fkey | 23503 Attendance_customerId_fkey | PASS |
| C12 | Inactive status | accepted | accepted | PASS |
| C13 | History retained | accepted | accepted | PASS |
| C14 | Reactivate | accepted | accepted | PASS |
| C15 | Restrict synthetic customer deletion | 23001 Attendance_customerId_fkey | 23001 Attendance_customerId_fkey | PASS |
| C16 | Invalid schedule interval | 23514 MilkSchedule_period_check | 23514 MilkSchedule_period_check | PASS |
| P01 | Excess cash 7000 applied 5000 change 2000 | accepted | accepted | PASS |
| P02 | Partial payment | accepted | accepted | PASS |
| P03 | Full settlement | accepted | accepted | PASS |
| P04 | Duplicate receipt | 23505 Payment_receiptNo_key | 23505 Payment_receiptNo_key | PASS |
| P05 | Duplicate request | 23505 Payment_requestKey_key | 23505 Payment_requestKey_key | PASS |
| P06 | Negative applied | 23514 Payment_applied_check | 23514 Payment_applied_check | PASS |
| P07 | Tender arithmetic | 23514 Payment_tender_check | 23514 Payment_tender_check | PASS |
| P08 | Card with change | 23514 Payment_tender_check | 23514 Payment_tender_check | PASS |
| P09 | Incorrect ending balance | 23514 Payment_balances_check | 23514 Payment_balances_check | PASS |
| P10 | Negative change | 23514 Payment_tender_check | 23514 Payment_tender_check | PASS |
| P11 | Reversal relationship | accepted | accepted | PASS |
| P12 | Missing payment | 23503 PaymentReversal_paymentId_fkey | 23503 PaymentReversal_paymentId_fkey | PASS |
| P13 | Zero reversal | 23514 PaymentReversal_amount_check | 23514 PaymentReversal_amount_check | PASS |
| R01 | Refund obligation | accepted | accepted | PASS |
| R02 | Partial payout | 23503 Refund_dueId_amount_fkey | 23503 Refund_dueId_amount_fkey | PASS |
| R03 | Oversized payout | 23503 Refund_dueId_amount_fkey | 23503 Refund_dueId_amount_fkey | PASS |
| R04 | Invalid zero payout | 23514 Refund_amount_check | 23514 Refund_amount_check | PASS |
| R05 | Full payout | accepted | accepted | PASS |
| R06 | Duplicate payout | 23505 | 23505 | PASS |
| D01 | Seven-place milk charge | accepted | accepted | PASS |
| D02 | Ten-place sale charge | accepted | accepted | PASS |
| D03 | Whole PKR 125.10 | 125 | 125 | PASS |
| D04 | Whole PKR 125.49 | 125 | 125 | PASS |
| D05 | Whole PKR 125.50 | 126 | 126 | PASS |
| D06 | Whole PKR 337.50 | 338 | 338 | PASS |
| D07 | Whole PKR 999.99 | 1000 | 1000 | PASS |
| D08 | Aggregate before rounding | accepted | accepted | PASS |
| T01 | Concurrent same request waits on unique key | 55P03 | 55P03 | PASS |
| T02 | Retry after first writer rollback | accepted | accepted | PASS |
| T03 | Synthetic rows after both rollbacks | 0 | 0 | PASS |

**Final execution: 46 passed, 0 failed, 0 skipped.** Both rollbacks completed. Zero matching synthetic rows remained.

## Application boundaries and next work

The disabled synthetic employee satisfies the staff FK in this test. R05 demonstrates why server-side authorization is essential. No login, role enforcement or administrator-only payout policy was tested. The database permits historical evidence gaps. Future services must require complete live receipts, exclude inactive customers from new attendance only, resolve historical tariffs, serialize schedule edits, calculate aggregate whole-rupee debt, validate amount-entry sales and enforce immutable history. Lock customers, then original payments or obligations, cap total reversals, reject stale requests, audit corrections and reconcile physical payouts. Test these separately once services exist. No Firebase access, production access or business-data migration.

## Practical guide

| Term | Example from this run |
|---|---|
| Prisma migration | A reviewed SQL file changes the target and leaves a history record. The local schema file alone cannot change Neon. |
| Table creation | PostgreSQL processes CREATE TABLE, records column definitions in catalogs and builds indexes for primary keys. A new table starts empty. |
| _prisma_migrations | Prisma tracks the migration name, checksum, start, finish, rollback state, steps and failure logs. Compare it with the actual catalog. |
| Schema and instance | A schema describes structure or names a namespace like public. The instance is the running PostgreSQL service holding databases. |
| Deploy and push | migrate deploy runs pending versioned files including custom SQL. db push synchronizes the model directly without the reviewed history. |
| Keys | The Customer primary key identifies one person. An Attendance foreign key requires that person to exist. |
| Constraints | A row check can reject invalid change. A unique index rejects a second receipt. Neither establishes who is allowed to collect. |
| Rollback | Cancels uncommitted writes, so test payments never become shop transactions. |
| Savepoint | Marks a place to rewind after a deliberate constraint error while retaining earlier fixtures. |
| ACID | Atomicity groups writes. Consistency preserves invariants. Isolation coordinates simultaneous cashiers. Durability preserves committed results after recovery. |
| Concurrency | Two connections can compete for a request key. A timeout means waiting was bounded. It does not certify that a payment committed. |
| Integrity testing | Try a valid full payout and an invalid partial payout, then check the exact outcome and SQLSTATE. |
| Idempotency | Retrying one collection intent must return the same result. A unique key helps, and the API must compare the payload and retrieve the receipt. |
| Synthetic data | Randomly scoped fixtures avoid touching identifiable customer information or existing records. |

## Ten interview questions

1. **Why verify both URLs?** A pooled app connection and direct migration connection could otherwise target different branches.
2. **How did we establish an empty target?** We inspected catalogs inside read-only transactions before deployment.
3. **What does the checksum prove?** The recorded migration bytes match the reviewed file. Catalog inspection tests the resulting structure.
4. **Why count the Prisma table separately?** It stores deployment history and has no shop transactions.
5. **Why inspect CHECKs separately?** A model comparison can omit custom SQL.
6. **How does the refund FK work?** Both obligation ID and amount must match the same parent row.
7. **Why use savepoints?** PostgreSQL blocks further commands after an error until the transaction or relevant savepoint is rolled back.
8. **Why preserve a phone number as text?** Leading zeroes are part of the identifier.
9. **Why use decimal arithmetic?** Fractional daily charges can change the final payable if rounded too soon.
10. **Does a staff FK authorize a refund?** It establishes identity only. The server must check role, activation and authority.
