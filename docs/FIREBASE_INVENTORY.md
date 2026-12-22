# Phase 4E · Source-only Firebase inventory

This inventory describes possible shapes, not live collections, volumes or completeness. No Firebase connection or export occurred. Use the [field-level crosswalk](FIREBASE_MIGRATION_MAPPING.md) for transformations and the [API inventory](API_INVENTORY.md) for readers, writers and controls. Nine top-level Firestore names and three nested patterns appear in active source.

## Identity and execution locations

- lib/firebase.js initializes the web SDK. pages/api/auth/login.js signs in with email and password, reads users/{uid}, applies a privileged override and issues an ID token. Signup responds 403. The old AuthForm, ProtectedRoute, Navbar and dashboards depend on browser state. No active browser component Firestore calls were found by import and call-site scan.
- scripts/check-user.js inspects Auth and Firestore. seed-users.js creates users and profiles. update-firestore-role.js writes roles. update-scripts.js updates custom claims. These firebase-admin tools become obsolete after identity reconciliation and retirement. Do not run them for this review.
- Reconcile Firebase Auth UID, verified email, disabled state and profile against claims, users and an owner-signed roster. Map confirmed identities to User and Staff.firebaseUid. Better Auth Account, Session, Verification and Invitation are target-native. No source password, verifier or session import. Preserve the existing development administrator, never overwrite an account based on email.

## Documents and targets

| Path | Fields and source characteristics | Relational disposition |
|---|---|---|
| users/{uid} | uid, email, name, role, createdAt, updatedAt | User, Staff, MigrationMapping. Resolve USER to EMPLOYEE only with approval. |
| customers/{id} | contact, block, houseNo, name, isActive, milkType, shift, litres, Majah/Goka AM/PM variants, cached balances | Preserve exact Customer.id. One MilkSchedule per supported variety/shift and evidence period. Caches are comparisons. |
| milkPrices/{id} | dateFrom, priceMajah, priceGoka, timestamps | MilkPrice effective date and ordered revisions. API records current time and attendance searches limited history. Establish true historical applicability. |
| attendances/{id} | customerId, date, year, month, milkType, shift, quantityLtr, totalRs | Attendance per customer/day/shift/variety. Preserve zero, positive and missing separately. Composite IDs are evidence, not safe delimiters. |
| customers/{id}/attendances/{row} | billing/update-balance expects a second layout | Compare owner, date, variety, shift, amounts and revisions against flat rows before linking. |
| additionalItems/{id} | name, type, unit, pricePerUnit, isActive, possible deletion date | AdditionalItem and archived catalog history. Do not reprice sales from current menu. |
| additionalTransactions/{id} | customerId, date, month, year, totalAmount, transactions[] including quantity, pricePerUnit, amount | Sale and SaleLine by original array position. Preserve embedded names and rates even for inactive products. |
| additionalMonthly/{id} | customer-month totals, transactionCount and timestamps | Evidence only. Independently compare against sales, no additional charge. |
| billings/{id} | customerId, month, year, monthNum, totalAmountRs, paidAmountRs, balance, status, finalizedAt | MonthlyBill plus archived snapshot and AuditLog where supported. Compare against lines. |
| customers/{id}/billings/{bill} | nested owner, month, totals, paymentStatus, generatedAt and spelling variants | Same customer-month after reconciliation. Preserve conflicting source revisions. |
| payments/{id} | customerId, amount, paymentMode, paymentDate, receivedBy, receiptId, lifetimeBalanceBefore/After | Payment with unique receiptNo, preserved snapshot and cashier label. Use verified cashierId only. |
| customers/{id}/billings/{bill}/payments/{row} | nested payment with month association and possible receipt mirror | Link verified copies to one Payment. Preserve actual allocation evidence separately. Never invent FIFO. |

## Calculation and reporting risks

- attendance/date derives amounts from quantity times a variety price and applies the difference to billing. UI can display a plan as present when no record exists. Never create historical delivery from a default. Convert business dates in Asia/Karachi and retain original timestamps.
- billing/generate sums attendance, billing/customers subtracts flat payments from bill totals and hides some inactive accounts. MilkBillingSystem also reduces finalized history and payment arrays. Nested writers may bypass the flat ledger. Additional item summaries are separate. Expect different answers until independently reconciled.
- ReceiptGenerator and MilkBillingSystem build printable views. CustomerAttendanceReport and BatchCustomerAttendanceReport format report data. Preserve actual receipt IDs and archived evidence. A current reprint is not proof of original content.
- No confirmed dedicated collections for historical corrections, payment reversals, refunds, standalone receipt files or audit evidence. Map verified events to AuditLog, PaymentReversal, RefundDue and Refund. Never derive a payout from a negative balance. Discover unknown collections, older names, orphan subcollections and external evidence during the approved inventory. Flag absent required fields, overprecision and unmappable events before any schema decision.
