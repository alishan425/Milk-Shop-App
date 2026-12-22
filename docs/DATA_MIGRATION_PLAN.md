# Phase 4E · Future migration and independent reconciliation

Planning only. No importer, schema change or data transfer is authorized. Follow the [inventory](FIREBASE_INVENTORY.md), [detailed mapping](FIREBASE_MIGRATION_MAPPING.md), [approved finance policy](FINANCIAL_BUSINESS_RULES.md) and [backup gates](BACKUP_AND_ROLLBACK.md).

## Execution order

1. Obtain separate approval and contain exposed credentials. Inventory source projects, databases, paths, identities, roles, time ranges, writers and external receipts with a read-only identity. Record unknown names and parentless subcollections before finalizing transformations.
2. Create and restore-test protected snapshots. Establish a cutoff, manifest and evidence owner. Keep raw values, types, timestamp precision, time zone assumptions, source paths, array order, aliases and unknown fields. Never update original evidence.
3. Rehearse in a disposable database with separate credentials and no real development administrator. Load typed staging records first. Require an approved UID roster and case-normalized email collision report. Preserve email, disabled status and role with secure short-lived setup links. Do not import hashes. Do not send rehearsal emails.
4. Load customers, schedules and price revisions, then catalog, attendance, sales and lines, monthly headers, verified payment events and documented corrections. Keep original IDs where possible. Preserve inactive records, including zero balances. Exclude only from new daily attendance. Support collection, history and reactivation. No hard deletes or new soft-delete flag.
5. Commit each posting and its MigrationMapping atomically. Use stable source path, canonical typed digest and part such as line/0001. Keep target IDs and request keys stable. Lock the customer and source key. Exact replay verifies and skips. A changed revision requires review against the same target. Never post a revised receipt as new money.
6. Distinguish IMPORTED, LINKED, EVIDENCE and REVIEW. Compare nested and flat payments by source relationship, receipt, customer, timestamp, amounts, mode and cashier. Similar dates and amounts alone are insufficient. Preserve distinct partial payments. Investigate missing or duplicate receipt IDs before satisfying unique constraints. No guessed cash/change values. Preserve original paid/unpaid statuses as evidence.
7. Exercise restart after interruption, second identical import, revision conflict, duplicate receipt and out-of-order events. Require identical counts, references and financial totals after replay. Quarantine unresolved items. Repeat after the final freeze and delta.

## Independent controls

A reviewer should compute source controls from the archived evidence independently of importer code and target queries. Export a protected comparison per customer and month, including inactive customers. Compare original stored figures, independently reconstructed figures and target results in separate columns. Retain discrepancy, source links, reason, reviewer and approval. Never silently substitute recomputed numbers.

| Control | Required comparison |
|---|---|
| Coverage | Distinct full paths and revisions accounted for, dispositions sum correctly, array lengths, orphan FKs, customer IDs, activation states and UID mappings. |
| Milk | Count by day, morning/evening and variety. Compare zero and absent rows, litres including 0.5, 1.5 and 2.5, historical rates, exact charges and correction history. |
| Sales | Compare sale count, original lines, units, quantities, rates, entered amounts, monthly summary and receipt sections. |
| Monthly history | Compare milk, items, total, cutoff and finalized status separately. Preserve original assignments and fully paid evidence. Closing contributes zero new debt. Include running month activity. |
| Cash | Compare economic payment count, receipt IDs, partial and complete collections, modes, cash received, applied amounts, change, reversals, timestamps and before/after balances. Reconcile against independent cash or bank evidence where available. |
| Liability | Verify original payment remains, correction audit, obligation, one authorized full payout at most, and any remaining obligation. No guessed payouts. |

Aggregate exact Decimal milk and item lines across the account. Round the final payable once to whole PKR with ROUND_HALF_UP. Two charges of 62.2496 total 124.4992 and settle at 124. Rounding daily to paisa would incorrectly produce 125. Never distribute that difference as a refund. Month views do not determine lifetime debt.

Collectible = rounded lifetime charges − applied payments + reversals + all recognized refund obligations. Pending refund = obligations − full payouts. Verify both are nonnegative and their difference equals rounded charges − applied payments + reversals + payouts. Apply cash to combined debt and return excess immediately. For PKR 950 due and 1,000 received, apply 950 and return 50. Do not carry an advance. Never offset pending refunds against new sales.

Require customer-by-customer review for every account, plus independent shop totals and zero unexplained differences. Opposite errors must not cancel. Archive signed exceptions separately. If evidence cannot fit required columns or preserve a verified event, stop for owner review before any schema change.

## Receiver reconciliation

Match the original Firebase receiver to a verified UID mapping and Staff.userId only with adequate evidence. Never infer the receiver from a generic role, name, current administrator, migration operator or most recent employee. Preserve receivedBy verbatim as evidence. Use null cashierId and an explicit Unknown report group for unresolved identities. Keep source timestamps, original method, customer and receipt IDs. Resolve ambiguous dates and unsupported methods before posting.

For each Karachi business day compare independent original payment counts and applied totals by receiver, method and customer against the receipt population. Include inactive staff and unknowns. Compare reversal events and actual refund payouts separately by posting date and actor. Do not rewrite original daily totals after corrections. Flag missing received/change amounts and any discrepancy. Require explicit review of ambiguous attribution without fabricating a link.

## Run 1 offline readiness checklist

Run node --import tsx scripts/test-offline-review.ts with synthetic values only. scripts/offline-review.ts accepts normalized evidence in memory and returns row indices and review reasons. It never opens archives, writes a database, mutates originals or assigns unknown staff. Passing checks does not authorize import.

- [ ] Confirm containment, restore an encrypted backup independently, reconcile manifests, path digests, dates, timestamps and UID mappings.
- [ ] Reconcile roughly 252 households against actual source counts, preserve inactive history and outstanding balances. Verify both shifts, milk components, fractional litres, missing schedules and effective Karachi day prices.
- [ ] Compare product quantities and historical prices, exact milk and item charges and separately named months through the current recorded day. Apply whole-PKR half-up once per customer before settlements. Keep the source calculation alongside it.
- [ ] Reconcile receipt IDs, partial payments, change and corrections. Flag unknown receivers and repeated evidence across paths. Never merge candidates automatically. Compare independent customer totals against source ledgers and receipt printouts.
- [ ] Tie each full payout to one obligation and administrator. Review negative legacy balances, outstanding liabilities and historical differences with the owner. Preserve original values and document resolutions before any future write.
- [ ] Rehearse rollback and obtain separate approval. This sample validator does not implement archive parsing, schedule expansion, invoice correction or final ledger reconciliation.
