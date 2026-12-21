# Financial design and worked acceptance cases

[Approved requirements](BUSINESS_RULES.md) govern. [Schema](DATABASE_DESIGN.md) · [Constraints](DATA_DICTIONARY.md) · [Migration](FIREBASE_MIGRATION_MAPPING.md). All examples use fictional PKR values. These are expected outcomes, not executed transactions.

## Customer ledger

Apply [owner decisions](BUSINESS_RULES.md) at the Asia/Karachi business date. Use date-only keys for service days and first-of-month buckets. Keep event instants separately. Include current recorded deliveries and sales immediately. Exclude future entries. Group month name and year together, show milk, items and combined totals separately and label the running month. Display lifetime charges, lifetime payments, outstanding and pending refunds. Never infer invoice settlement.

| Fact | Authoritative amount |
|---|---|
| Milk | Attendance.charge for each unique component. Zero delivered means absent and zero charge. Positive means present. Mixed is the component sum. |
| Items | SaleLine.charge by Sale customer and day |
| Closing | MonthlyBill.finalizedAt and issued AuditLog snapshot add zero |
| Payment | Payment.applied reduces debt once |
| Erroneous payment | PaymentReversal.amount restores debt |
| Correction excess | RefundDue.amount isolates a liability |
| Actual payout | Refund.amount clears the liability only |

## Decimal arithmetic

Proposed rounding convention for sign-off during implementation: string input → validated Prisma Decimal → PostgreSQL NUMERIC. Use 18,2 for PKR, 18,4 for unit rates, 12,3 for milk litres and 18,6 for item quantity. Reject nonfinite numbers, overflow and out-of-scale cash. Never route money through binary floating point. Round positive line amounts half up to paise once after multiplication. Sum rounded lines. Reverse original stored amounts exactly. Example: 0.125 L × 201.0000 = 25.125 → 25.13. Two such lines total 50.26. Flag historical rounding differences for reconciliation.

Quantity entry uses item quantity × snapshotted rate. For amount entry preserve the entered paise and derive quantity at six places only when rate > 0. Check the rounded result reproduces the entered amount or require explicit correction. Use whole bottles for products sold by whole unit. Preserve historical exceptions with evidence.

### Equations for one customer

Pre-aggregate each fact independently for the same cutoff. Let C equal lifetime milk plus sales, P gross applied payments, R posted reversals, D all obligations ever recognized including paid ones, F actual payouts.

- Collectible debt = C − P + R + D. Pending refund = D − F. Verify debt minus pending equals C − P + R + F. Both displayed buckets must be nonnegative. Never subtract pending from a new bill.
- For a correction calculate the revised debt with existing D before issuing any new obligation. If negative, create exactly its absolute amount as RefundDue in the same transaction, restoring debt to zero. Link one customer-specific AuditLog correction to one obligation. Replaying the same operation cannot create a second audit event or due. Investigate disputed obligations and related payment reversals before posting. Never erase a liability on a later upward adjustment.
- For positive cash and debt, apply min(received, debt). Return the rest immediately. Require confirmed noncash amount equal to applied and no change. Reject collections against zero debt. Store balanceBefore and balanceAfter = before − applied. Only verified imports may omit historical values.
- September through December charges of 9,000 + 12,000 + 13,000 + 6,000 = 40,000. Payments of 15,000 then 10,000 reduce debt from 25,000 to 15,000. All four monthly amounts stand.
- After a paid 5,000 bill falls to 4,760, D increases by 240. A new 100 sale leaves 100 collectible and 240 pending. A 240 payout clears pending and still leaves 100 collectible.

## Write and correction protocol

1. Authenticate a fresh session, verify enabled Staff, action and customer access. Validate date and exact numeric input. Denials leave financial state unchanged and create a separate sanitized security event.
2. Use one serializable transaction per confirmed financial operation. Lock the Customer before any balance read, including item sales and corrections. All writers follow the same order. For a multi-customer operation acquire customer locks in stable ID order. Serialize price publication against delivery saves using a common tariff lock first. Limit retries on serialization/deadlock failures using the same request identity. PostgreSQL [transaction isolation](https://www.postgresql.org/docs/18/transaction-iso.html) and [explicit locking](https://www.postgresql.org/docs/18/explicit-locking.html) describe these guarantees.
3. For payments reuse one requestKey per collection intent across terminals and retries. Bind it to immutable request facts in audit evidence including actor, customer, method, tender and provider reference. Exact authorized replay returns the existing receipt. Reject conflicting payloads without leaking another user's information. Use unique method/externalRef for confirmed electronic payments. Separate cash keys can describe the same physical note. Require shared collection intent or an explicit second review for a similar recent tender and stale balance. Do not auto-merge. A unique receipt number alone cannot detect this.
4. Read trusted price, remaining balance and current version inside the transaction. Recheck account eligibility. Reject stale attendance edits. For a restored delivery prefer lastPositive, then planned, then the effective schedule, otherwise ask for a verified quantity. Keep absence evidence. Missing scheduled rows may be suggested as present in the UI but create no charge until saved. For compatibility mark missing report dates as unrecorded within absent counts and distinguish explicit zeros. Count distinct calendar days for day statistics.
5. Select MilkPrice by latest effectiveOn ≤ delivery day, then highest approved revision on that date. No arbitrary history limit or later-price fallback. Reject new priced delivery without a valid tariff. For same-day or backdated publication preview every changed slot until the next effective date, including morning, require confirmation and elevated review for closed months. Commit the new immutable tariff and affected repricing together. For pure quantity corrections keep the evidenced rate unless an authorized effective-price revision applies. If legacy evidence is missing require explicit review. A closed period receives a new issued revision without deleting the old snapshot.
6. Post the source change, ensure the month header exists, recompute impacted statements, collectible debt and refund liability, and append an audit event atomically. Record before/after values, actor, event time, reason, operation ID and entity key. Keep original payments untouched. Use a unique operation ID for each retryable command. Never send money, email or print inside a retryable transaction. Reconcile any provider action by its stable external confirmation before recording success.
7. Print only after commit. Store versioned Payment.receiptSnapshot with original receipt number, business date, customer display, verified cashier or legacy label, opening balance, milk detail, additional-item detail, combined total, payments already counted, received, applied, change and closing balance. Never add carried debt twice. Reprints use original snapshots. If evidence is absent label the output reconstructed. Escape all display text.

8. Require an enabled administrator, verified reason and unique request key for payouts. Lock customer then due, check no payout, verify amount equals full obligation and post Refund with audit atomically. Use due ID as external payout idempotency key. For physical cash require exclusive cashier custody and a durable unique authorization audit event before disbursement. On uncertain completion block retry and reconcile proof of handover. A database key alone cannot prevent duplicate physical payouts. Handle erroneous payments under separate privileged review, locking the original payment and checking cumulative reversals.
9. On new attendance check isActive inside the customer lock. Reactivation never fills missed days. Editing history requires admin permission. Keep payment collection and reporting independent of activation.

## Fourteen acceptance scenarios

Each case is independent unless stated. C1 denotes a synthetic customer. All writes include the audit and locking protocol above. Dates refer to Karachi. Examples use Majah 240 and Goka 200 per litre unless overridden.

| # | Records and relationships | Transaction boundary and calculation | Expected result |
|---|---|---|---|
| 1 | Customer C1 → one MilkSchedule morning Majah, MilkPrice P1 → 30 Attendance rows, one November MonthlyBill | One save per day, unique slot upsert. 2.5 × 240 = 600 per day. 30 × 600 = 18,000. | 75 L, 30 present dates, Rs. 18,000. Retrying day 30 adds zero. |
| 2 | C1 → four schedules and four Attendance rows on one day linked to P1 | One daily batch. Morning Majah 1.5 × 240 = 360, Goka 1 × 200 = 200. Evening Majah 0.5 × 240 = 120, Goka 2 × 200 = 400. | 5 L, Rs. 1,080. Four slots, one customer, one present day. |
| 3 | Attendance D1, planned 2.5 L, manually adjusted to 3 L, monthly header and AuditLog | Two independent saves. Mark absent, preserve lastPositive 3, change 720 to 0. Restore the same slot to 3 L. | Rs. 720 again. No second row or 1 L reset. |
| 4 | C1, 30 daily 1 L Majah rows, P1 effective Nov 1, P2 at 260 effective Nov 16 | Publish P2 under tariff lock. Save deliveries against applicable version. 15 × 240 + 15 × 260. | Rs. 7,500. No day before Nov 16 changes. |
| 5 | C1 has a morning 2 L Majah row at 240. New price 260 entered at 18:00 effective today. | One approved price/repricing transaction changes 480 to 520, audit +40. A subsequent evening 1 L save uses 260. | Day total Rs. 780. Repeating publication with same intent adds nothing. |
| 6 | C1 → Attendance 2 L, Sale T1 with two SaleLine rows for yogurt and paneer, one MonthlyBill | Delivery posts 480. Single basket transaction posts 0.5 kg × 300 = 150 and 0.25 kg × 1,200 = 300. | Milk 480, items 450, combined Rs. 930. Separate receipt sections. |
| 7 | C1 owes 5,000. Staff U1 receives cash, Payment R1 with unique receipt. | One locked payment transaction. Received 7,000, applied min(7,000, 5,000) = 5,000, change 2,000. | Balance 0, change handed back, no advance. |
| 8 | C1 owes 5,000. One confirmed JazzCash Payment with provider reference. | One transaction after provider confirmation. Received and applied 1,800, change 0. | Rs. 3,200 outstanding. A confirmed card uses the same exact-amount rule. |
| 9 | Paid bill 5,000 falls to 4,760 after a one-litre reduction. | Correct delivery, audit and create a 240 RefundDue together. | Debt zero, 240 pending. One later authorized payout clears it. |
| 10 | Customer C1 owes 1,200 with MonthlyBill and historical Attendance. | Disable isActive in one audited transaction. Later accept Payment 500 independently. | Debt 700. No new roster entry. History, payment collection, reports and receipts remain accessible even after full settlement. |
| 11 | U1 and U2 attempt the same 1,500 collection on C1 debt 3,000. | Two serialized transactions. One payment intent commits once. The other sees the existing key and conflicting actor or stale state, so it stops for review. | One receipt, Rs. 1,500 left. Independent keys require review before posting. Equal sums alone prove nothing. |
| 12 | Monthly charges 1,000 + 2,000 + 3,000. | Accept 4,500 once at customer level. | Debt 1,500. All monthly charges unchanged. |
| 13 | C1 inactive Jan–Jun. Existing history and prior plan preserved. | Reactivate in one transaction, confirm the schedule and close/start intervals if needed. Save July 1 morning 1.5 L separately. | Rs. 360 new charge. No records backfilled for the inactive gap. |
| 14 | Employee U2 lacks correction permission. Target Attendance, Payment and MonthlyBill remain intact. | Reject before posting. Commit only sanitized AuditLog denial with actor, target and time. | Forbidden response. Zero financial change. |
