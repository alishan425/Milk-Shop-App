# Financial design and worked acceptance cases

[Approved requirements](BUSINESS_RULES.md) govern. [Schema](DATABASE_DESIGN.md) · [Constraints](DATA_DICTIONARY.md) · [Migration](FIREBASE_MIGRATION_MAPPING.md). All examples use fictional PKR values. These are expected outcomes, not executed transactions.

## Five decisions reserved for the owner

| Open question | Recommendation for review | Benefit | Cost, alternative and schema effect |
|---|---|---|---|
| When do current charges become collectible? | Show the full running amount including recorded current milk and sales, with current charges separately labeled. | Staff can settle mid-month. | Amounts can change after collection. Alternatively collect only closed months. Select eligibility at query time using MonthlyBill.finalizedAt. Always show charges, never include future dates. |
| How to distribute a combined payment? | Offer oldest eligible debt first with preview. | Deterministic per-month settlement. | A customer may dispute a month. Manual allocation or customer-level settlement only can defer assignment. PaymentAllocation may remain empty. Never guess historical distribution. |
| What if a correction creates overpayment? | Freeze the excess for review and propose an authorized refund with evidence. | Distinguishes money owed to the customer from drawer change. | A payout requires reconciliation. An alternative is documented settlement against other valid debt after approval. No automatic payout, credit or write-off. |
| Who may do what? | Preserve employee individual-report access with scope checks. Limit provisioning and corrections to specifically authorized administrators. | Least privilege and clear responsibility. | May slow daily work. Delegate attendance or collection explicitly after owner review. Check an action matrix per request. |
| Who must use MFA? | Require administrators and payment operators to enroll, offer enrollment to others. | Protects high-impact actions. | Requires device recovery and a backup administrator. All-staff MFA raises coverage and support effort. TwoFactor supports either policy. |

No example below approves these choices. Amounts in payment examples are already eligible unless a comparison explicitly says otherwise.

## Sources of truth

| Fact | Authority | Reconciliation boundary |
|---|---|---|
| Delivery | One Attendance per customer, business date, shift and milk | Its current charge is counted once. An audited before/after change replaces the old amount. Do not also post the delta as a new charge. |
| Additional purchase | Sum SaleLine.charge for Sale.customerId and Sale.day | Sale groups lines. Never add header totals, legacy summaries or receipt snapshots. |
| Monthly invoice | MonthlyBill identifies one customer-month and closing event | Select attendance and sales for that customer in [month, next month). Create the header with the first charge, once. Issue an immutable statement snapshot in AuditLog on closing. |
| Payment | Payment.applied, one row per confirmed economic tender | Received and change explain drawer cash. Neither is an additional payment. |
| Settlement | PaymentAllocation.delta, signed, only if approved | Assignments affect invoice detail only. They never change combined debt. |
| Payment correction | PaymentCorrection.amount with one kind | REVERSAL cancels a mistaken entry. REFUND means money actually returned after approval. Never record both for the same economic event. |
| Ledger | Derived chronological union of dated delivery charges, item lines, applied payments and corrections | No editable customer balance or second mutable ledger table. Order by day, event instant, source kind and stable key. Use separate grouped sums, never multiply lines by joining raw payment rows. |

A pure invoice system would hide corrections behind cached totals. A separately posted running ledger would require maintaining a second representation. Here the ledger is a projection. For **business-date reports** use corrected source rows and dated settlement events. For **what staff knew then** use immutable issued snapshots and ordered AuditLog evidence. A reconstructed current bill is explicitly labeled revised. Older imported periods without revision evidence cannot support exact point-in-time reconstruction.

## Decimal arithmetic

Proposed rounding convention for sign-off during implementation: string input → validated Prisma Decimal → PostgreSQL NUMERIC. Use 18,2 for PKR, 18,4 for unit rates, 12,3 for milk litres and 18,6 for item quantity. Reject nonfinite numbers, overflow and out-of-scale cash. Never route money through binary floating point. Round positive line amounts half up to paise once after multiplication. Sum rounded lines. Reverse original stored amounts exactly. Example: 0.125 L × 201.0000 = 25.125 → 25.13. Two such lines total 50.26. Flag historical rounding differences for reconciliation.

Quantity entry uses item quantity × snapshotted rate. For amount entry preserve the entered paise and derive quantity at six places only when rate > 0. Check the rounded result reproduces the entered amount or require explicit correction. Use whole bottles for products sold by whole unit. Preserve historical exceptions with evidence.

### Equations for one customer

Let m be the first day of the selected month and t the inclusive reporting cutoff. Use Asia/Karachi dates and half-open timestamp bounds. In each group use zero for an empty sum. Filter all flows to that customer.

1. Daily milk = sum of rounded delivered × applied rate across the day's recorded slots. For validated imports use stored charge. An absence charges zero.
2. Monthly milk = sum of daily milk from m to the earlier of t or month end.
3. Additional charges = sum of SaleLine.charge for sales in the same interval.
4. Monthly charges = monthly milk + additional charges.
5. Lifetime charges = sum of all recorded milk and item charges through t. Sum once even for reissued invoices. A finalized-only collection view filters both components together.
6. Gross applied = sum Payment.applied. Net applied = gross applied − confirmed reversals − actual refunds through t.
7. Previous outstanding = charges before m − net applied before m. Preserve the sign for investigation. For a finalized-only report use the closing eligibility as of the relevant cutoff. Previous outstanding is a carry-forward display, never an additional charge.
8. Current signed balance = previous outstanding + monthly charges − current-month applied + current-month reversals + current-month refunds. Equivalent to lifetime charges − net applied through t. Collectible amount = max(0, eligible charges − net applied). Show open charges separately when excluded. Never add an opening balance to a lifetime total.
9. For cash against positive collectible debt B, applied = min(received, B). Change = received − applied. Require received > 0. At zero debt return all tender and do not create a payment. For confirmed card/JazzCash payments require exact approved amount ≤ B and zero change. Resolve provider excess separately before posting.
10. Potential refund due after a correction = max(0, net applied − corrected lifetime charges), excluding unresolved legacy exceptions. Do not infer a refund from exclusion of the open month. Reserve for review. Actual refund reduces net applied and therefore reduces remaining refund due. Never conceal a negative reconciliation result by storing zero.

Allocation rule if enabled: 0 ≤ sum of signed assignments for each payment ≤ its uncorrected remainder (applied less corrections). For each invoice, 0 ≤ assigned ≤ revised charges. Append negative releases to undo assignments before reassigning. Same-customer only. Unassigned historical money remains part of net applied. Display it separately from per-invoice allocations. A per-month allocation gap does not authorize a second collection.

## Write and correction protocol

1. Authenticate a fresh session, verify enabled Staff, action and customer access. Validate date and exact numeric input. Denials leave financial state unchanged and create a separate sanitized security event.
2. Use one serializable transaction per confirmed financial operation. Lock the Customer before any balance read, including item sales and corrections. All writers follow the same order. For a multi-customer operation acquire customer locks in stable ID order. Serialize price publication against delivery saves using a common tariff lock first. Limit retries on serialization/deadlock failures using the same request identity. PostgreSQL [transaction isolation](https://www.postgresql.org/docs/18/transaction-iso.html) and [explicit locking](https://www.postgresql.org/docs/18/explicit-locking.html) describe these guarantees.
3. For payments reuse one requestKey per collection intent across terminals and retries. Bind it to immutable request facts in audit evidence including actor, customer, method, tender and provider reference. Exact authorized replay returns the existing receipt. Reject conflicting payloads without leaking another user's information. Use unique method/externalRef for confirmed electronic payments. Separate cash keys can describe the same physical note. Require shared collection intent or an explicit second review for a similar recent tender and stale balance. Do not auto-merge. A unique receipt number alone cannot detect this.
4. Read trusted price, remaining balance and current version inside the transaction. Recheck account eligibility. Reject stale attendance edits. For a restored delivery prefer lastPositive, then planned, then the effective schedule, otherwise ask for a verified quantity. Keep absence evidence. Missing scheduled rows may be suggested as present in the UI but create no charge until saved. For compatibility mark missing report dates as unrecorded within absent counts and distinguish explicit zeros. Count distinct calendar days for day statistics.
5. Select MilkPrice by latest effectiveOn ≤ delivery day, then highest approved revision on that date. No arbitrary history limit or later-price fallback. Reject new priced delivery without a valid tariff. For same-day or backdated publication preview every changed slot until the next effective date, including morning, require confirmation and elevated review for closed months. Commit the new immutable tariff and affected repricing together. For pure quantity corrections keep the evidenced rate unless an authorized effective-price revision applies. If legacy evidence is missing require explicit review. A closed period receives a new issued revision without deleting the old snapshot.
6. Post the source change, ensure the month header exists, recompute impacted statements, signed balance and any allocation releases, and append an audit event atomically. Record before/after values, actor, event time, reason, operation ID and entity key. Keep original payments untouched. Use a unique operation ID for each retryable command and a stable event key for each resulting allocation. Never send money, email or print inside a retryable transaction. Reconcile any provider action by its stable external confirmation before recording success.
7. Print only after commit. Store versioned Payment.receiptSnapshot with original receipt number, business date, customer display, verified cashier or legacy label, opening balance, milk detail, additional-item detail, combined total, payments already counted, received, applied, change and closing balance. Never add carried debt twice. Reprints use original snapshots. If evidence is absent label the output reconstructed. Escape all display text.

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
| 9 | Previous bill B1 was 5,000, Payment R1 applied 5,000. Correct 2.5 L to 1.5 L at 240. | One correction transaction revises Attendance, audit and issued B1, releases 240 from any overallocated assignment. New total 4,760. | R1 remains 5,000. Signed balance −240, potential refund 240 pending approval. If later authorized, a separate REFUND of 240 brings it to zero. |
| 10 | Customer C1 owes 1,200 with MonthlyBill and historical Attendance. | Disable isActive in one audited transaction. Later accept Payment 500 independently. | Debt 700. No new roster entry. History, payment collection, reports and receipts remain accessible even after full settlement. |
| 11 | U1 and U2 attempt the same 1,500 collection on C1 debt 3,000. | Two serialized transactions. One payment intent commits once. The other sees the existing key and conflicting actor or stale state, so it stops for review. | One receipt, Rs. 1,500 left. Independent keys require review before posting. Equal sums alone prove nothing. |
| 12 | Three MonthlyBill rows of 1,000, 2,000 and 3,000. One Payment of 4,500. | One payment transaction. If FIFO is approved, append assignments 1,000 + 2,000 + 1,500. With assignment deferred, retain one unallocated payment. | Combined balance 1,500 under either option. Only FIFO assigns it wholly to month three. |
| 13 | C1 inactive Jan–Jun. Existing history and prior plan preserved. | Reactivate in one transaction, confirm the schedule and close/start intervals if needed. Save July 1 morning 1.5 L separately. | Rs. 360 new charge. No records backfilled for the inactive gap. |
| 14 | Employee U2 lacks correction permission. Target Attendance, Payment and MonthlyBill remain intact. | Reject before posting. Commit only sanitized AuditLog denial with actor, target and time. | Forbidden response. Zero financial change. |
