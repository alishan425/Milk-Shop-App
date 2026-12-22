# Phase 4E · Pages API inventory

Static review of 25 route files under pages/api. Each row is relative to /api. Next resolves index files to the directory. The staff catch-all has seven permitted operations, giving 31 route patterns after expansion. Dynamic IDs count once. A dash means no active matching literal caller was found in tracked frontend code. It does not prove disuse. Names below are component or page basenames.

## Current controls and target policy

The 22 legacy business routes use the Firebase web SDK through lib/firebase.js. No verified caller identity or per-action role enforcement was found in these handlers. Client ProtectedRoute and localStorage do not authorize requests. Firestore rules and deployed network controls were not inspected. All business rows require a verified enabled session before release. The policy column names the existing [matrix](AUTHORIZATION_MATRIX.md) action or a decision still needed. Do not infer a broad read grant from a write grant. Scope lookup fields and customer sets on the server. Unsupported destructive actions stay closed.

C = customers, A = attendances, M = milkPrices, B = billings, P = payments, I = additionalItems, T = additionalTransactions, S = additionalMonthly. Slash paths denote nested collections. CMS = CustomerManagement, MB = MilkBillingSystem, MT = MilkTrackingSystem, CT = admin/customer-transactions, AI = admin/additional-items, MI = admin/manage-items, IP = ItemPriceManagement. Legacy handlers generally catch errors with 500 responses, sometimes including exception messages. 400 denotes input checks, 404 missing data, 409 duplicates, 405 unsupported method. Checks vary by branch.

| Route | Methods | Caller | Storage | Checks and errors | Required policy or decision |
|---|---|---|---|---|---|
| additional-items/items | GET POST PUT DELETE | AI, CT, MI, IP | I,T | includeInactive, name, type, rate, ID, usage before permanent removal, 400/404/405 | sales.record for limited selection, products.manage and products.prices for administrators |
| additional-items/monthly-summary | GET | MonthlySummary | T,C | month, optional customer, 400, no explicit 405 | reports.individual scoped or reports.batch |
| additional-items/reports | GET | ReceiptGenerator | A,T | customer and month, 400/405 | receipts.print or scoped reports.individual by purpose |
| additional-items/transactions | GET POST | CT, TransactionEntryForm | T,S | customer/date/array, parsed numbers, optional filters, 400, no explicit 405 | sales.record, scoped history or reports.batch |
| attendance/date | GET POST | MT | C,A,M,B | date, shift, updates, price lookup, 400/405 | administrator-only attendance.today or attendance.history by Karachi date |
| auth/login | POST | AuthForm under components/Auth | Firebase Auth, users | credentials, 400/401/405, role override and debugging | public sign-in only, retire at cutover |
| auth/signup | all denied | — | none | 403 | keep closed |
| billing | query handler without method gate | MB GET | C,A,B | customer, YYYY-MM, 400/404 | scoped reports.individual |
| billing/blocks | GET | MB | C | 405 | decide minimum lookup projection |
| billing/customers | GET | MB | C,B,P | search and block, 405 | payments.receive limited lookup, collections.view for staff summaries, revenue.view for business totals |
| billing/finalize | POST | — | B | customer/month, 400/404/405 | billing.finalize, administrator only |
| billing/generate | POST | — | C,A,B | customer/month, 400/404/405 | administrator-only generation, billing.finalize for closing |
| billing/history | GET | MB | B | customer, 400/405 | scoped reports.individual |
| billing/payment | POST | MB | A,C,C/B,C/B/P,P | customer, positive amount, mode, month, submitted cashier, 400/403/405 | payments.receive, derive cashier |
| billing/payments | GET | MB | P | customer, 400/405 | scoped history, receipts.print for receipt |
| billing/update-balance | POST | — | C,C/A,C/B | customer/month, 400/404/405 | internal ledger only |
| customers | GET POST | AI, CT, pages/customers | C | isActive filter, required fields, composite duplicate, 400/409/405 | scoped lookup, customers.add |
| customers/[id] | GET PUT DELETE POST | MB GET | C | ID, customer data, 400/404/405, physical delete | scoped read, customers.edit for administrators, customers.add, forbid delete |
| customers/customerReportAPI | query handler without method gate | BatchCustomerAttendanceReport, CustomerAttendanceReport | C,A | endpoint, date range and customer, 400 | reports.individual scoped or reports.batch |
| customers/customer_for_bill | GET | MT | C | block, milk, shift, 405 | administrator-only attendance.today |
| customers/customers | GET POST PUT DELETE | CMS, CustomerForm | C | query/body ID, phone, address, duplicate checks, 400/404/409/405, physical delete | scoped lookup, customers.add/edit, customers.activation separately, forbid delete |
| milk-prices | GET POST | MilkPriceManagement | M | rates, 400/405 | prices.update, restrict price reads to task |
| payment | POST | — | C/B,C/B/P | positive amount, mode, customer, month, cashier, 400/404/405 | payments.receive |
| payment/payment | POST | — | C/B,C/B/P | same as payment | payments.receive |
| staff-auth/[...auth] | GET POST allowlist | staff service, SSR | Better Auth via Prisma | host, origin, no query, 400/401/403/404/429/503 | see below |

## Staff operations

| Suffix | Caller | Access and result |
|---|---|---|
| POST sign-in/email | staff AuthForm | anonymous credentials, enabled staff at session creation, cookie |
| GET get-session | SSR and useSession | signed cookie, active role and deadline or 401 |
| POST sign-out | useSession | cookie identifies session to clear |
| POST revoke-sessions | no UI caller | authenticated self |
| POST redeem-invitation | staff AuthForm | valid invitation, recipient match, enabled administrator issuer, 201 or generic rejection |
| POST request-password-reset | staff AuthForm | anonymous, disabled delivery returns 503 |
| POST reset-password | staff AuthForm | anonymous with valid single-use proof, revoke sessions |

Individual statement scope means one validated customer, including printing. Employee grants never include editing customers, products or past sales, correcting payments, managing attendance, or accessing aggregates. The planned collections report and correction services have no live API here.

## Duplicates and contract gaps

- No duplicate normalized page path after 4D. payment and payment/payment contain equivalent active implementations after import path normalization. billing/payment is a different writer with a flat payment mirror. Never call both to record one payment.
- Three customer writers overlap with different uniqueness, precision and removal semantics. Billing views and report components separately calculate balances. Trace external consumers before retirement.
- No exact visible caller for billing/finalize, billing/generate, billing/update-balance, payment or payment/payment. Signup is deliberately blocked. Employee deactivation now revokes sessions. There is no separate bulk revocation screen.
- MB calls billing/finalize-month, while the file exposes billing/finalize. CT and AdditionalItemsTable call DELETE additional-items/transactions/{id}, for which there is no dynamic handler. pages/customers issues PUT/DELETE to customers?id=… where only GET/POST exist. A query parameter does not select the dynamic route.
- No active direct Firestore reads in browser components were identified. UI calculations, printable HTML, local role checks and request construction still belong in the migration inventory. No endpoints were exercised against Firebase.

## Run 1 addition

The historical inventory above predates pages/api/staff-office.ts. The [office contract](STAFF_FRONTEND.md) adds local-only GET for staff.manage and audit.view and POST for staff.manage. Better Auth registration and role changes remain inaccessible. Only employee invitations and employee status can be written through this controller.
