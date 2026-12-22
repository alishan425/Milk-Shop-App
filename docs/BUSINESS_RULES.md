# Milk shop business rules

These rules describe the agreed target behavior. They do not certify that the current application implements it.

## Confirmed by the owner

1. Apply each customer payment to the combined outstanding balance.
2. Excess cash never becomes advance credit.
3. Return excess cash to the customer as change.
4. Record cash received, payment applied and change returned as separate amounts. For a cash payment against a positive balance, apply the lesser of the cash received and the balance. Change equals cash received minus payment applied. Only the applied amount reduces the balance.
5. Combine milk and additional items into one customer bill.
6. Print milk charges and additional item charges in separate receipt sections, followed by the combined total.
7. A milk price change takes effect at the beginning of the selected business date in `Asia/Karachi`, including morning attendance on that date.
8. Correcting historical attendance automatically recalculates the affected bills and outstanding balances.
9. Preserve original payment history, including after a correction.
10. Use the existing `isActive` field as the only customer activation and deactivation mechanism. Do not add a separate soft-delete flag or deletion timestamp. Never permanently delete a customer. Exclude inactive customers only from new daily attendance. Retain all attendance history, billing history, payments, receipts and outstanding balances. Keep inactive customers accessible for payment collection, historical reporting and future reactivation, even when their balance is zero.
11. Support multiple administrators and multiple employees.
12. Preserve verified historical staff associations. Retain original cashier labels and leave unknown identities unassigned. A generic label such as `Admin` is insufficient to identify an individual.
13. Keep an audit history of financial corrections.
14. Remove Firebase completely from the final application, including authentication and database access.
15. Securely recreate the existing 1–5 accounts in Better Auth. Preserve emails, roles and verified historical associations through a Firebase UID to new user ID mapping. Do not import passwords or password hashes. Use single-use, time-limited password setup links without default passwords. Disable public registration. Only authorized administrators may provision new accounts.

### Cash payment example

Milk charges of Rs. 800 and additional items of Rs. 150 make a combined bill of Rs. 950. With no other outstanding charges or payments, receiving Rs. 1,000 means applying Rs. 950 and returning Rs. 50. The remaining balance is zero.

## Phase 3C owner decisions

16. Include recorded milk and additional sales daily, including this month. Allow settlement anytime. Display month name and year, separate milk and item charges, combined monthly totals, running month, lifetime charges and payments, combined outstanding and pending refunds. Closing a month adds no charge.
17. Settle only at customer level. No FIFO, invoice assignments or inferred monthly payment statuses. Preserve genuine historical assignment evidence in the migration archive.
18. Capture receipt ID, cashier, date, method, received, applied, change, before/after debt and immutable receipt breakdown. A later correction may create an independent refund obligation. Show pending refunds separately until an authorized administrator records payout with amount, reason, customer, correction and time. Never automatically pay, offset, write off or pay twice.
19. Use email and password only, secure hashing, recovery, database sessions, revocation, login throttling and disabled-account checks. No two-factor plugin. Check enabled Staff and role on every server request. Deny unlisted actions by default. Record login history and privileged actions.

| Action | Administrator | Employee |
|---|---|---|
| Add customer | Yes | Yes |
| Edit details | Yes | No |
| Activate or deactivate | Yes | No |
| Record today's attendance | Yes | No |
| Correct historical attendance or change prices | Yes | No |
| Receive payments, print receipts, record item sales | Yes | Yes |
| Create or modify products and prices | Yes | No |
| Correct past sales or payments with audit evidence | Yes | No |
| Edit or delete posted payments in place | No | No |
| View daily or staff collection summaries and finalize monthly accounts | Yes | No |
| Issue refunds | Yes | No |
| View and print one customer statement | Yes | Yes |
| Batch reports and complete revenue | Yes | No |
| Manage staff and view administrative audit logs | Yes | No |
| Change own role | Deny by default | No |

The [authorization matrix](AUTHORIZATION_MATRIX.md) is exhaustive. Employees can create customers, receive payments, print payment receipts, view and print individual customer statements and record new item sales against a customer. Daily attendance is independently controlled and administrator-only. Never allow role or activation changes via profile edits. See [financial procedures](FINANCIAL_BUSINESS_RULES.md).

## Final financial decisions

- Aggregate exact milk and item charges across the customer account. Round only the final payable to whole PKR using ROUND_HALF_UP. Use exact Decimal arithmetic throughout. Apply the [same calculation](FINANCIAL_BUSINESS_RULES.md) to billing, balances, receipts and reports. Preserve original Firebase evidence.
- Only authorized administrators may pay a refund obligation, once and in full. Partial payouts are prohibited. Keep the original payment, correction and complete payout audit trail.

## Collection accountability

For each new payment preserve unique payment and receipt IDs, customer, received amount, applied amount, change, method, server timestamp, authenticated receiver and audit evidence. Never accept a receiver identity from the browser. Preserve the original cashier after deactivation. Unverified historical attribution remains unknown with the original evidence attached.

Only administrators may see Today's Collections, employee and method breakdowns or corrections. Keep original collections, reversals and refunds separately visible. Never erase the original receipt. See [financial controls](FINANCIAL_BUSINESS_RULES.md).
