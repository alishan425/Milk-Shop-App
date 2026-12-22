# Run 1 reuse decisions

Paths start at components unless indicated. Preserve legacy screens until reconciled cutover.

| Area and source | Responsibility and dependency | Decision and risk |
|---|---|---|
| CustomerForm/CustomerForm.jsx | Customer inputs, shifts and litre defaults in React | Minor adaptation. Keep controlled fields, validate decimal strings and preserve both shifts on edit. |
| CustomerManagement/CustomerManagement.js and CustomerTable/CustomerTable.jsx | Fetch, search and display customers with styles | Refactor around one paged query keyed by persistent ID. House numbers alone cannot identify rows. |
| MilkTrackingSystem.jsx | Axios customer and attendance loads, shift, day and milk filters | Refactor status transitions to retain scheduled quantity. Keep filter controls separate from persistence. |
| MilkPriceManagement/MilkPriceManagement.js | Price requests and effective day | Replace incompatible Firebase API dependency after verifying Karachi day behavior. |
| billing/MilkBillingSystem.js | Monthly charges and collection UI | Refactor balances into a server ledger. Preserve monthly labels and distinguish items. |
| CustomerAttendanceReport/CustomerAttendanceReport.js and BatchCustomerAttendanceReport.js | Date selection and window printing | Keep visual grouping. Refactor HTML interpolation to safe text rendering, restrict batch access. |
| AdditionalItems/TransactionEntryForm.tsx, AdditionalItemsTable.tsx, ItemPriceManagement.tsx, MonthlySummary.tsx | Item sales, rates and totals | Minor adaptation of fields and tables. Separate admin price controls from employee sale entry. |
| AdditionalItems/ReceiptGenerator.tsx | Printed receipt | Refactor around immutable receipt snapshots and safe rendering. |
| staff/Dashboard.tsx, useSession.ts, service.ts and staff.module.css | Authenticated shell, freshness checks and local requests | Keep shared dashboard and existing session hook. Isolate admin list state by user and screen. |
| Auth/ProtectedRoute.jsx and Navbar | Legacy navigation and login controls | Replace incompatible Firebase dependencies only at cutover. Hiding a link cannot grant access. |

No active UI was proven redundant. Keep legacy contracts and styles. Do not migrate commented implementations.
