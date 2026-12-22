# Phase 4E · Architecture roadmap

This is design guidance only. Keep the Pages Router and current UI. See [API inventory](API_INVENTORY.md), [authentication review](AUTHENTICATION_FINAL_REVIEW.md), [migration](DATA_MIGRATION_PLAN.md) and [release gates](BACKUP_AND_ROLLBACK.md).

## Small application structure

| Layer | Responsibility | Milk shop example |
|---|---|---|
| Presentation | React view, form state and accessibility. No authoritative accounting or roles. | Show receipt sections and submit a payment request key. |
| Pages API controller | Permit methods, validate request size and origin, authenticate, parse Zod schemas and return typed, sanitized status codes. | Reject unknown fields and parse decimal strings. No client-provided cashier authority. |
| Authorization | Resolve fresh active staff and permissions, enforce requested fields and target. | Employee receives payment but cannot issue a refund. Recheck inside sensitive transactions. |
| Application service | One use case per operation, transaction boundaries and audit event. | Lock customer, compute debt, post payment and receipt snapshot once. |
| Domain functions | Pure date, pricing, decimal, balance, correction and refund rules. | Return PKR 50 change against PKR 950 debt when handed 1,000. |
| Repository | Narrow query functions using a Prisma transaction client. No generic base repository. | Aggregate attendance, sale lines and payments separately to prevent multiplied joins. |
| Database | Neon, Prisma, keys, uniqueness, referential integrity and approved constraints. | A full refund cannot be posted twice. |
| Shared utilities | Karachi calendar, decimal serialization, safe errors and operation IDs. | Use the same balance function for statements, receipts and dashboard. |
| Tests | Unit, HTTP, browser, disposable PostgreSQL and independent reconciliation. | Replay a receipt request and compare both the ledger and printout. |

Current risks include repeated customer writes, multiple incompatible payment paths, financial logic inside MilkBillingSystem and report components, browser-only role checks and mixed error contracts. Avoid introducing an additional framework, microservices or separate dashboards. Establish one canonical operation and migrate callers behind compatible API responses. Do not dual-write financial events casually.

## Generated types

The tracked next-env.d.ts differs only in its generated route reference. Development points at .next-dev/types/routes.d.ts and build mode at .next/types/routes.d.ts. Keep the working file and tsconfig include. Do not manually pin either path. [Next TypeScript guidance](https://nextjs.org/docs/app/api-reference/config/typescript) recommends ignoring this generated file and ending index tracking. In a dedicated housekeeping change, add /next-env.d.ts to .gitignore and remove only the index entry while retaining the working file. The current review leaves the owner's unstaged file and Git index alone.

For a fresh checkout use the pinned Node runtime, generate Prisma Client, then use the installed Next typegen command before standalone tsc. next dev and next build regenerate declarations as well. Validate typegen and production build in a separate clean checkout with safe configuration. Even with separate output folders these commands share next-env.d.ts. Avoid concurrent generation in one checkout.

## Recommended sequence and owner decisions

1. Confirm exposed credentials are contained, inventory actual rules and remove stale access. The separate testing branch is approved. The testing baseline is recorded. Require fresh [verification](TESTING_ENVIRONMENT.md) before every suite.
2. Apply the [approved employee allowlist](AUTHORIZATION_MATRIX.md) to every migrated controller. Provide minimal lookup projections only for approved tasks. Define who approves exceptions and legacy identity matches. Deny unresolved actions.
3. Run 1 delivered local staff state and audit views. Review Gmail-compatible delivery, durable deduplication, recovery and deployment security before enabling real invitations. Validate with disposable fixtures.
4. Approve read-only discovery, backup location, retention, outage window, rollback objectives and responsible reviewers. Perform restore rehearsal before financial migration.
5. Rehearse customer and price history, delivery and sales, then statements, payments, corrections, refunds and reports. Keep the existing frontend. Require independent per-customer reconciliation and restore proof.
6. Seek a separate decision for final synchronization, switch, observation and retirement. No next phase begins automatically.

## Learning and interview questions

The same cash receipt can appear under a customer bill and in the shop-wide list. Counting two database documents as two payments would understate debt. Preserve both originals, link them only after verification, and post one economic payment. Likewise, hiding a refund card helps usability while a server permission check protects the money.

| Interview question | Answer |
|---|---|
| Why check Staff on every protected request? | An employee can be disabled while a cookie still exists. |
| What is absolute expiry? | A 9 am session ends by 10 am despite continued use. |
| Why recheck after a tab notification? | Another tab may have signed out while the first check was still running. |
| Why isolate automated tests? | Even a synthetic cleanup mistake could affect the real shop administrator. |
| Why rotate a removed Git secret? | Historical copies may still work until the issuer invalidates them. |
| Why preserve source paths? | Identical document IDs can belong to different parents. |
| Why use exact decimal arithmetic? | Half-litre charges accumulate before whole-rupee rounding. |
| What is idempotency? | Retrying the same payment request records it once. |
| Why reconcile per customer? | One overcharge and another undercharge can cancel in a shop total. |
| When is rollback safe? | When the old system can resume without losing or duplicating new transactions. |

## Today's Collections · future administrator workflow

Check collections.view on the server before reading detail, summary, filters or export. A dedicated read service validates date or inclusive date range, staff ID, payment method and customer ID. Default to today in Asia/Karachi. Use local calendar midnights converted to a half-open interval ending at the next midnight. Include disabled receivers and a distinct unknown group for legacy records.

Return original payment count, total collected, staff totals and method totals over the same filtered snapshot. Paginate details by paidAt and payment ID, without limiting totals to the visible page. Show customer name and house number, payment amount, original receiver, method, local date/time and receipt number. Prefer the receipt snapshot for historical display. Label fallback current details. Use exact decimals and separate receipts, change, reversals and actual refund payouts as [defined here](FINANCIAL_BUSINESS_RULES.md). No financial values are generated by the preview.

The future payment writer resolves payments.receive from the server session, rejects supplied receiver IDs and cashier labels, rechecks active authority under transaction, locks the customer and uses one authoritative server instant. Persist payment, receipt snapshot and audit atomically with a unique request key. On retry verify the original actor and intent, return the matching receipt or reject a conflict. Print only after commit. Corrections require payments.correct and retain both original and correcting actors.

## Dedicated performance phase

Follow the [navigation performance plan](PERFORMANCE_PLAN.md) once an isolated workload is available. Capture cold and warm measurements before any optimization. Preserve authentication and data integrity gates.
