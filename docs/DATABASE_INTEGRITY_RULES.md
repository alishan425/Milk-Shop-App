# Database integrity rules · Phase 3D

[Migration and test runbook](DATABASE_MIGRATIONS.md) · [Owner decisions](BUSINESS_RULES.md) · [Ledger](FINANCIAL_BUSINESS_RULES.md) · [Migration mapping](FIREBASE_MIGRATION_MAPPING.md)

## Static review

Offline only. The generated portion has one conditional public schema creation, six enum types, 20 tables, 170 columns, 20 primary keys, 20 unique indexes (nine composite), 23 ordinary indexes and 24 foreign keys. Expect 63 indexes including implicit primary key indexes, excluding Prisma bookkeeping. The 21 additional named CHECKs are migration-only. No extension, trigger, data mutation or destructive DDL is included. Actual enforcement awaits Phase 3E.

Compared every generated statement with the schema, including ordered enum labels, table mappings, quoted names, field types, nullability, defaults, PK column order, index definitions and FK actions. No missing model or material mismatch found. SaleLine and MigrationMapping have composite primary keys. All deletes restrict. Updates cascade on 23 links and restrict on the refund amount pair. Keep IDs immutable. The database supplies current timestamps where declared and the AuditLog sequence. Prisma supplies cuid values and updatedAt updates. Non-Prisma writers must set required client-managed values. DATE represents a Karachi calendar day. Convert instants explicitly to Asia/Karachi before deriving it. TIMESTAMPTZ(3) stores event instants at millisecond precision.

### Responsibility boundaries

| Owner | Required control and future test |
|---|---|
| Row checks | See inventory. SQL CHECK accepts unknown, so evidence pairs explicitly admit both absent or require both present. Test missing one, negative values and numeric NaN. Fixed precision rejects infinities. PostgreSQL sorts [numeric NaN](https://www.postgresql.org/docs/18/datatype-numeric.html) above ordinary numbers. |
| Foreign keys | Test orphan references, restricted deletion and mismatched refund amounts. A foreign key cannot certify actor role, tariff applicability or authenticity of a historical record. |
| Authorization | Validate enabled staff on every request under the owner matrix. Only admins issue refunds, change tariffs or correct history. Restrict import-only missing evidence to a separate reviewed writer. Deny physical deletion of customers and history through grants and API policy. An unreferenced row can otherwise be deleted. |
| Transactions | Post each sale with at least one line and its audit. For quantity mode verify exact product. For amount entry require positive rate and preserve the amount with derived quantity and mode evidence. The schema has no mode field, so enforcing product equality on every sale would reject some valid entries. Preserve item name, unit and price snapshots. |
| Isolation and locking | Use serializable operations with bounded retries and stable intent keys. Acquire tariff lock before sorted customer locks, then payment or due locks. Reject overlapping half-open schedules per customer/shift/milk under that lock, including open ends. No cross-row CHECK or extension. Test simultaneous inserts and adjacent periods. |
| Audit | Append actor, timestamp, reason, operation and before/after evidence with the financial write. Protect issued snapshots, prices, payments and audit history against ordinary edits. Validate logical audit and mapping targets explicitly. Require one customer-specific correction event per liability. Never put secrets in logs. |

Keep contact as text including leading zeroes. Names, addresses and contacts can repeat. Only isActive controls the roster. Under lock reject new attendance for an inactive customer and preserve all payments, reporting, reprints, history and reactivation. Restore lastPositive or verified plan, never a guessed litre. One delivery per customer, day, shift and component. Zero delivered means absent. For new positive rows require the correct price ID and rate from the latest effective date and highest revision, including morning. Keep both published rates and prior revisions. Reprice affected slots and reissue corrected summaries atomically. A unique date/revision key alone cannot enforce tariff selection.

### Financial acceptance tests

Use decimal strings and sufficient precision throughout (for example a dedicated 60-digit decimal context plus bounds checks). Reject excess input scale before PostgreSQL coerces it. Never use JS Number. Milk (12,3) times rate (18,4) fits (30,7). Item quantity (18,6) times rate fits (36,10). Aggregate independently in unconstrained NUMERIC before joins. Never cast sums to line scale or store beyond the 16 whole digits available in settlement (18,2). Require whole PKR on new settlements. Review historical fractions separately. Database coercion and arbitrary aggregate sizes are not protected by CHECK alone.

Round exact lifetime milk plus item charges once with ROUND_HALF_UP to whole PKR. Subtract applied payments, add actual reversals and all recognized obligations. Show pending obligations minus payouts separately. Monthly statements group exact amounts by month, including current charges daily. No FIFO, inferred monthly statuses or duplicate posting at close. Reprints retain the original policy, breakdown and rounding adjustment.

| Synthetic input | Expected result |
|---|---|
| Two deliveries at 62.2496 in separate months | 124.4992 payable 124 even after both closes |
| 0.5, 1.5 and 2.5 litres at 75 | 337.50 payable 338 |
| Add an item at 0.25 times 1200 to that milk | 637.50 payable 638 |
| Pay 100 then 200 then 338, retry last intent | 538 then 338 then zero, still zero |
| Paid 126 on 125.50, correct to 125.51 then 125.49 | No change then exactly one rupee due back |
| Paid 5000 corrected to 4760 then new 100 purchase | Collect 100 independently of pending 240. Full payout leaves 100 collectible. |

Lock customer before recomputing balance. Require complete receipt, cashier, before/after and tender for live writes. Cash applies the lesser of receipt and debt and returns the rest immediately. Require provider confirmation and nonempty reference for JazzCash or card, no change. Bind request identity to actor, customer and payload. Reject conflicting retries and review distinct intents that may describe the same physical collection. Lock original payment, cap total reversals at applied and check related obligations. Require administrator, reason and proof for refunds. Secure exclusive authorization before handing over cash and reconcile uncertain payouts before retry. The payout key stops duplicate records, not duplicate physical handovers.

### Index review

- Customer contact, name and block/house indexes support equality and block prefixes. No unique household fields. Measure active/inactive selectivity before adding a boolean or partial index.
- Shift/start and customer/shift/milk/start cover schedule lookup. Attendance day/shift/milk serves daily and date ranges. Customer/day/shift/milk uniqueness also serves customer statements. Milk alone is a trailing field. Measure standalone filters before adding indexes.
- Customer/month and month/finalizedAt cover billing. Sale customer/day, day and SaleLine primary key support time ranges and basket joins. Payment customer/day/paidAt, receipt and provider keys support history and lookup. Reversal and obligation indexes support settlement. Aggregate once per source.
- Entity/time and actor/time support audits. Mapping source PK, target pair and run/decision support reconciliation. Long source paths may exceed B-tree entry limits. Test longest real paths before import.
- No exact duplicate ordinary index. RefundDue(id, amount) is the composite FK target. Refund(dueId, amount) repeats uniqueness implied by dueId but Prisma requires that pair for one-to-one validation. Keep both. Review actual plans and write costs in development before tuning.

### Compatibility and exceptions

The [Better Auth core schema](https://better-auth.com/docs/concepts/database) matches the intended email/password fields in user, session, account and verification. The [Prisma adapter guide](https://better-auth.com/docs/adapters/prisma) covers Prisma 7. Staff and Invitation are shop models. No TwoFactor or PaymentAllocation. Pin and compare generated auth models separately before integration, especially table naming, ID generation, defaults, provider uniqueness, expiry and restrictive deletes. Test credential setup, recovery, revocation and concurrent invitation consumption. Serialize invitations by canonical email and revoke stale links. No additional partial index in this initial migration. No adapter was exercised.

No Firebase inventory was accessed. Retain immutable source archive and map path, digest and part for every record. Preserve customer IDs, inactive history, plan intervals, prices, attendance, baskets, historical bills, receipts, original balances, refunds and cashier labels. Recreate staff using verified UID associations only. Allow missing actor, unknown historical rate with no price link, or wholly missing tender or balance pairs only with reviewed legacy evidence. Quarantine duplicate slots, ambiguous mixed milk, overlapping plans, missing dates, inconsistent products, zero prices where positive required, malformed receipts, unsupported methods, partial refunds, orphan keys and overflow. Match mirrored payments by independent evidence, never just amount and day. Preserve each representation but post once. Do not round old values to force equality. Record REVIEW decisions, reconcile customer totals and block cutover until resolved. Never invent staff, alter source evidence or weaken checks to pass an import.

## Constraint inventory

For Phase 3E use otherwise valid synthetic rows. Test the accepted case first. For each rejection isolate the named rule where possible, check SQLSTATE and inspect the failing name. For overlapping guards also verify catalog definitions. Reuse populated keys for unique tests. For an FK use the right parent type and verify a referenced parent cannot be removed. Roll tests back. Nullable unique fields allow multiple nulls.

| Table | Name | Type | Purpose | Accept | Reject | Future test |
|---|---|---|---|---|---|---|
| account | account_userId_fkey | FK | userId to user.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| account | account_providerId_accountId_key | Unique index | Identify providerId, accountId | distinct providerId, accountId | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| account | account_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| AdditionalItem | AdditionalItem_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| AdditionalItem | AdditionalItem_rate_check | CHECK | Finite catalog price | 120 | -1 | Insert and update, expect 23514 |
| Attendance | Attendance_customerId_fkey | FK | customerId to Customer.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Attendance | Attendance_priceId_fkey | FK | priceId to MilkPrice.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Attendance | Attendance_customerId_day_shift_milk_key | Unique index | Identify customerId, day, shift, milk | distinct customerId, day, shift, milk | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Attendance | Attendance_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| Attendance | Attendance_quantity_check | CHECK | Valid quantities and version | last positive 2.5 | last positive 0 | Insert and update, expect 23514 |
| Attendance | Attendance_charge_check | CHECK | Zero absence or exact priced delivery, unknown legacy rate gated separately | 1.5 at 225 = 337.50 | 0 with charge 1 or 1.5 at 225 = 338 | Insert and update, expect 23514 |
| AuditLog | AuditLog_actorId_fkey | FK | actorId to Staff.userId | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| AuditLog | AuditLog_operationId_entity_entityKey_action_key | Unique index | Identify operationId, entity, entityKey, action | distinct operationId, entity, entityKey, action | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| AuditLog | AuditLog_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| AuditLog | AuditLog_identity_check | CHECK | Traceable event | correct, Attendance, A1, op1 | empty operation ID | Insert and update, expect 23514 |
| Customer | Customer_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| Customer | Customer_identity_check | CHECK | Require stable ID and name | C1, Ali | blank name | Insert and update, expect 23514 |
| Invitation | Invitation_tokenDigest_key | Unique index | Identify tokenDigest | distinct tokenDigest | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Invitation | Invitation_issuerId_fkey | FK | issuerId to Staff.userId | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Invitation | Invitation_recipientId_key | Unique index | Identify recipientId | distinct recipientId | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Invitation | Invitation_recipientId_fkey | FK | recipientId to user.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Invitation | Invitation_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| Invitation | Invitation_lifecycle_check | CHECK | No use after expiry or revocation | consumed in 5 of 10 minutes | consumed and revoked | Insert and update, expect 23514 |
| MigrationMapping | MigrationMapping_reviewerId_fkey | FK | reviewerId to Staff.userId | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| MigrationMapping | MigrationMapping_pkey | PK | Identify sourcePath, sourceDigest, part | fresh sourcePath, sourceDigest, part | repeat key | Insert twice, expect 23505 |
| MilkPrice | MilkPrice_authorId_fkey | FK | authorId to Staff.userId | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| MilkPrice | MilkPrice_effectiveOn_revision_key | Unique index | Identify effectiveOn, revision | distinct effectiveOn, revision | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| MilkPrice | MilkPrice_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| MilkPrice | MilkPrice_tariff_check | CHECK | Two valid prices per revision | 1, 240, 200 | revision 0 or negative rate | Insert and update, expect 23514 |
| MilkSchedule | MilkSchedule_customerId_fkey | FK | customerId to Customer.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| MilkSchedule | MilkSchedule_customerId_shift_milk_startsOn_key | Unique index | Identify customerId, shift, milk, startsOn | distinct customerId, shift, milk, startsOn | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| MilkSchedule | MilkSchedule_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| MilkSchedule | MilkSchedule_litres_check | CHECK | Positive finite plan | 0.5 | 0 or NaN | Insert and update, expect 23514 |
| MilkSchedule | MilkSchedule_period_check | CHECK | Half-open interval | Jan 1 to Jan 2 | equal endpoints | Insert and update, expect 23514 |
| MonthlyBill | MonthlyBill_customerId_fkey | FK | customerId to Customer.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| MonthlyBill | MonthlyBill_customerId_month_key | Unique index | Identify customerId, month | distinct customerId, month | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| MonthlyBill | MonthlyBill_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| MonthlyBill | MonthlyBill_month_check | CHECK | Canonical period | Nov 1 | Nov 2 | Insert and update, expect 23514 |
| Payment | Payment_receiptNo_key | Unique index | Identify receiptNo | distinct receiptNo | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Payment | Payment_requestKey_key | Unique index | Identify requestKey | distinct requestKey | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Payment | Payment_customerId_fkey | FK | customerId to Customer.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Payment | Payment_cashierId_fkey | FK | cashierId to Staff.userId | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Payment | Payment_method_externalRef_key | Unique index | Identify method, externalRef | distinct method, externalRef | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Payment | Payment_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| Payment | Payment_identity_check | CHECK | Usable receipt and intent | R1, K1 | whitespace receipt | Insert and update, expect 23514 |
| Payment | Payment_applied_check | CHECK | Positive collection | 500 | 0 or NaN | Insert and update, expect 23514 |
| Payment | Payment_tender_check | CHECK | Balance tender and forbid electronic change | cash 7000/5000/2000 | card with change or missing one value | Insert and update, expect 23514 |
| Payment | Payment_balances_check | CHECK | No overapplication or change while debt remains | 5000 less 5000 leaves 0 | negative ending balance | Insert and update, expect 23514 |
| PaymentReversal | PaymentReversal_requestKey_key | Unique index | Identify requestKey | distinct requestKey | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| PaymentReversal | PaymentReversal_paymentId_fkey | FK | paymentId to Payment.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| PaymentReversal | PaymentReversal_actorId_fkey | FK | actorId to Staff.userId | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| PaymentReversal | PaymentReversal_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| PaymentReversal | PaymentReversal_amount_check | CHECK | Positive finite amount | 240 | 0 or NaN | Insert and update, expect 23514 |
| PaymentReversal | PaymentReversal_evidence_check | CHECK | Reason and retry identity | duplicate, K2 | empty reason | Insert and update, expect 23514 |
| Refund | Refund_dueId_amount_fkey | FK | dueId, amount to RefundDue.id, amount | D1, 240 | D1, 239 | Expect 23503 on bad link and referenced parent delete |
| Refund | Refund_requestKey_key | Unique index | Identify requestKey | distinct requestKey | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Refund | Refund_actorId_fkey | FK | actorId to Staff.userId | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Refund | Refund_dueId_amount_key | Unique index | Identify dueId, amount | fresh ID, 240 | repeat populated tuple | Verify index and duplicate pair rejection including PK |
| Refund | Refund_pkey | PK | Identify dueId | fresh dueId | repeat key | Insert twice, expect 23505 |
| Refund | Refund_amount_check | CHECK | Positive finite amount | 240 | 0 or NaN | Insert and update, expect 23514 |
| Refund | Refund_evidence_check | CHECK | Reason and retry identity | duplicate, K2 | empty reason | Insert and update, expect 23514 |
| RefundDue | RefundDue_customerId_fkey | FK | customerId to Customer.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| RefundDue | RefundDue_correctionId_key | Unique index | Identify correctionId | distinct correctionId | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| RefundDue | RefundDue_correctionId_fkey | FK | correctionId to AuditLog.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| RefundDue | RefundDue_id_amount_key | Unique index | Identify id, amount | fresh ID, 240 | repeat populated tuple | Verify index and duplicate pair rejection including PK |
| RefundDue | RefundDue_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| RefundDue | RefundDue_amount_check | CHECK | Positive finite amount | 240 | 0 or NaN | Insert and update, expect 23514 |
| Sale | Sale_requestKey_key | Unique index | Identify requestKey | distinct requestKey | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Sale | Sale_customerId_fkey | FK | customerId to Customer.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Sale | Sale_operatorId_fkey | FK | operatorId to Staff.userId | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Sale | Sale_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| Sale | Sale_request_check | CHECK | Stable retry identity | S1 | empty intent | Insert and update, expect 23514 |
| SaleLine | SaleLine_saleId_fkey | FK | saleId to Sale.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| SaleLine | SaleLine_itemId_fkey | FK | itemId to AdditionalItem.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| SaleLine | SaleLine_pkey | PK | Identify saleId, position | fresh saleId, position | repeat key | Insert twice, expect 23505 |
| SaleLine | SaleLine_values_check | CHECK | Valid line including amount entry | 1, 0.25 at 1200, 300 | position 0 or positive charge at zero rate | Insert and update, expect 23514 |
| session | session_token_key | Unique index | Identify token | distinct token | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| session | session_userId_fkey | FK | userId to user.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| session | session_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| Staff | Staff_firebaseUid_key | Unique index | Identify firebaseUid | distinct firebaseUid | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| Staff | Staff_userId_fkey | FK | userId to user.id | existing parent | missing parent | Expect 23503 on bad link and referenced parent delete |
| Staff | Staff_pkey | PK | Identify userId | fresh userId | repeat key | Insert twice, expect 23505 |
| user | user_email_key | Unique index | Identify email | distinct email | repeat populated tuple | Retry duplicate with a fresh PK, expect 23505 |
| user | user_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
| verification | verification_pkey | PK | Identify id | fresh id | repeat key | Insert twice, expect 23505 |
