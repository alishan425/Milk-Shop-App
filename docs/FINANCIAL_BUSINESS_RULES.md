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

Use decimal strings and Prisma Decimal or an equivalent decimal implementation. Configure a dedicated precision sufficient for products and cumulative sums (for example 60 significant digits with range checks). Reject overflow, nonfinite values and excess input scale. Never convert through JavaScript Number. Milk litres (12,3) times rate (18,4) fit (30,7). Item quantity (18,6) times rate fits (36,10). Preserve fractional litres including 0.5, 1.5 and 2.5. For amount-based sales preserve the exact entered amount as authoritative and derive quantity only for positive rates. Reject unrepresentable entries or request confirmation of a quantity. Whole-unit products require whole units.

Aggregate exact charge lines for one customer through the cutoff, including all months. Apply toDecimalPlaces(0, Decimal.ROUND_HALF_UP) once to that total before deducting whole-PKR settlements. Examples in PKR include 125.10 to 125, 125.49 to 125, 125.50 to 126, 337.50 to 338 and 999.99 to 1000. Two daily charges of 62.2496 total 124.4992, payable 124. Rounding each to paise first would incorrectly produce 125.

Use the same cutoff and calculation for receipts, reports, balances and billing. Show exact monthly subtotals, aggregate exact charges, the signed rounding difference and final payable. Keep those decimal strings and the policy version in issued snapshots. Sum customer payables for shop reports. Never sum rounded daily or monthly totals. Closing a month posts no rounding entry. The fractional difference is disclosure only, never a payment, credit, debt or refund. Preserve original Firebase totals, block unmatched legacy settlement for review and never retroactively apply this rule to issued evidence.

### Equations for one customer

Pre-aggregate each fact independently for the same cutoff. Let C equal the whole-PKR ROUND_HALF_UP of exact lifetime milk plus sales, P gross applied payments, R posted reversals, D all obligations ever recognized including paid ones, F actual payouts.

- Collectible debt = C − P + R + D. Pending refund = D − F. Verify debt minus pending equals C − P + R + F. Both displayed buckets must be nonnegative. Never subtract pending from a new bill.
- For an authorized charge correction recompute C from exact facts and calculate the revised debt with existing D before issuing any new obligation. If negative, create exactly its absolute amount as RefundDue in the same transaction, restoring debt to zero. Link one customer-specific AuditLog correction to one obligation. Replaying the same operation cannot create a second audit event or due. Investigate disputed obligations and related payment reversals before posting. Never erase a liability on a later upward adjustment.
- For new settlements require whole PKR. For positive cash and debt, apply min(received, debt). Return the rest immediately. Require confirmed noncash amount equal to applied and no change. Reject collections against zero debt. Store balanceBefore and balanceAfter = before − applied. Only verified imports may omit historical values.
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

8. Partial payouts are prohibited. Require an enabled administrator, verified reason and unique request key for payouts. Lock customer then due, check no payout, verify amount equals full obligation and post Refund with audit atomically. Use due ID as external payout idempotency key. For physical cash require exclusive cashier custody and a durable unique authorization audit event before disbursement. On uncertain completion block retry and reconcile proof of handover. A database key alone cannot prevent duplicate physical payouts. Handle erroneous payments under separate privileged review, locking the original payment and checking cumulative reversals.
9. On new attendance check isActive inside the customer lock. Reactivation never fills missed days. Editing history requires admin permission. Keep payment collection and reporting independent of activation.

### Settlement regression cases

- Exact 125.49 settles at 125. Exact 125.50 settles at 126. Both leave zero debt and no refund. Repeating the calculation or closing the period changes nothing.
- After paying 126 on 125.50, correcting to 125.51 keeps the same payable. Correcting to 125.49 reduces the payable to 125 and creates one whole-rupee obligation. Never round a negative residual independently.
- The Refund primary key rejects a second payout and the composite foreign key requires equality to the due amount once deployed. Require a locked full payout and audit together. Preserve the original payment.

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

## Today's Collections · approved reporting semantics for implementation

Only administrators may access this report. Count one original Payment per ID at paidAt, grouped by original cashierId and method. Use SUM(applied) for gross collections retained before adjustments. Show SUM(received) and SUM(change) separately so excess cash does not inflate collections. Label missing imported tender amounts as unknown and report incomplete coverage. Never substitute zero. Collection receipts are not earned revenue.

Calculate original payment, reversal and refund totals independently before combining. A later PaymentReversal appears on its posted day, with a link to the original receipt, reason, amount, correcting administrator and audit operation. Keep the original payment under its original receiver and date. Post a replacement separately if necessary. Never edit or delete the original or count a reversal twice. A reversal corrects the ledger and is not automatically cash paid out.

Show actual Refund payouts on their own posted dates and pending RefundDue separately. A payout actor is not necessarily the original cashier. Do not invent receiver or payment-method associations for refunds. Label adjustment filters and unallocated items explicitly. Do not subtract unpaid obligations from today's collections. Use Asia/Karachi for all date and range boundaries.
