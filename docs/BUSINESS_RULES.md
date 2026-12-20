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

## Proposals awaiting owner approval

- Whether each day's current-month charges immediately increase the running outstanding balance.
- Whether to allocate payments internally to the oldest invoice first (FIFO).
- How to handle refunds when historical corrections reduce charges below amounts already paid. This is separate from returning change at the time of payment.
- Which actions employees may perform.
- Whether multi-factor authentication is mandatory for administrators, employees or both.
