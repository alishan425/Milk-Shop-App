# Milk shop database design · Phase 3C

[Prisma schema](../prisma/schema.prisma) · [Owner rules](BUSINESS_RULES.md) · [Dictionary and SQL backlog](DATA_DICTIONARY.md) · [ERD](ERD.md) · [Financial procedures](FINANCIAL_BUSINESS_RULES.md) · [Source mapping](FIREBASE_MIGRATION_MAPPING.md)

The schema file is authoritative. It declares 20 models and 24 foreign keys, counting each child field relation once. No database changes have been made. The application still uses Firebase. Assume one shop, PKR and Asia/Karachi.

## Design decisions

- PaymentAllocation was removed because settlement belongs to Customer. The normalized ledger reads independent charge and payment facts. A MonthlyBill marks a period. No duplicated total can drift at closing.
- PaymentCorrection became PaymentReversal for erroneous collections. RefundDue reserves the excess created by a specific audited correction. Refund records its actual payout. Separate records keep future charges collectible and preserve historical receipts. Only an authorized administrator can settle an obligation once and in full. The payout primary key prevents duplicates and its composite foreign key requires the exact amount.
- Use one schedule per component and interval. Mixed delivery means two measured components. One price publication contains both rates. Copy the unchanged rate for a single-rate update. Highest revision for the latest eligible date is the sole applicable pair. Historical prices are append-only. Attendance holds the applied rate even after tariffs change.
- Preserve names, units and rates on sales, and preserve issued bills as versioned AuditLog snapshots. This intentional duplication protects historical evidence. Use decimal strings in JSON. Audit targets and migration targets can refer to different models and need explicit service checks.
- All parent deletes restrict while referenced. Deny physical deletion and unauthorized updates separately. Treat primary keys as immutable including the explicitly update-restricted refund link.

## Authentication boundary

Use [Better Auth core fields](https://better-auth.com/docs/concepts/database) and its [Prisma 7 adapter guide](https://better-auth.com/docs/adapters/prisma). User, Account, Session and Verification are core models mapped to lowercase tables. Staff and Invitation belong to the shop. TwoFactor and its User flag were removed because only email/password is authorized. Leave unused provider fields empty. The provider/account uniqueness guard is a local constraint. Before integration pin the actual adapter and CLI, generate to an isolated scratch schema, compare fields, naming, required defaults, indexes and restrictive actions, then manually merge reviewed differences. Never target the live business schema with auth generation.

Bootstrap the first administrator through a controlled one-time operation. Recreate 1–5 accounts using verified addresses, roles and legacy UIDs. Only admins may issue setup links. Store a digest, bind recipient, role and expiry, and atomically consume once. Never import password material. Disable public registration and enforce server authorization per [role matrix](BUSINESS_RULES.md). Use framework hashing, secure cookies, short-lived recovery, throttle attempts and record sanitized login events. Disable Staff and revoke sessions together. Reject disabled identities even if a cookie survives. Restrict database privileges and keep auth data out of receipts and logs.

## Phase 4E payment compatibility

Payment already references Customer and optional Staff with restricted deletion. Staff.enabled changes preserve the receiver. Group original payments by cashierId and method, including inactive and unknown receivers. PaymentReversal and AuditLog permit append-only corrections. RefundDue and Refund preserve the separate liability and payout. No new aggregate table is needed.

The database permits null cashier and tender evidence for legacy imports and has no explicit live-versus-import discriminator. paidAt and day are mandatory but have no automatic server clock or Karachi consistency constraint. A staff FK alone cannot verify a session, administrator permission or active status. Receipt snapshots and cashier labels are optional and staff names can change. Require the server writer to enforce these invariants for new payments. There is no mandatory payment-to-audit FK, write-once guarantee or aggregate reversal ceiling from the row constraints alone. Use a restricted writer, transaction and customer/payment locks. Review database hardening separately before approval.

The customer-first index supports customer history. Consider day/paidAt, cashierId/day and method/day access paths only after measuring representative report queries. These are optimization candidates, not migration prerequisites. No DDL is approved here.

## Implementation gates

Review operational permissions, compare generated auth models, then review SQL constraints before an isolated migration. Test concurrency, retries, rollback, history protection and independent reconciliation before cutover.

## Practical learning guide

Each interview answer is a short way to explain the trade-off in this shop.

| Concept and meaning | Example and problem solved | Common mistake | Interview answer |
|---|---|---|---|
| Relational database stores linked tables | Join payments to customers for statements | Repeating the whole profile in every record | I use keys to connect independently maintained facts. |
| Entity and attribute mean a thing and one property | Customer has contact, so phone edits stay local | Treating a repeating sale as a customer field | An independent sale deserves a row of its own. |
| Primary key identifies a row | Customer.id survives a phone change | Using a name | I choose a stable unique identifier. |
| Foreign key references an existing parent | Payment.customerId prevents orphan receipts | Relying solely on form checks | The database checks the link for every writer. |
| Candidate key is a minimal unique identifier | Payment.id and receiptNo each identify one payment | Assuming customer and amount are unique | A table can have several valid unique identifiers. |
| Composite key uses multiple columns | SaleLine uses saleId and position to preserve repeated products | Using itemId alone | Uniqueness can depend on context. |
| Surrogate key is a generated identity | A new Customer gets a cuid independent of contact | Expecting a generated ID to prevent duplicate cash postings | I also enforce business uniqueness. |
| Natural key comes from business facts | The four attendance fields identify one delivery slot | Omitting milk | This key keeps legitimate mixed deliveries distinct. |
| Referential integrity keeps links valid | Restrict deleting a billed customer | Cascade deletion | Parent changes must preserve financial history. |
| Normalization separates facts by dependency | Store the sale date once per basket | Removing meaningful price snapshots | I remove mutable duplication and retain sale-time evidence. |
| One-to-many connects a parent to multiple children | One sale has many lines | Duplicating headers | Each child references one header. |
| Many-to-many connects groups on both sides | SaleLine connects many sales to many catalog items while storing quantity | Lists of IDs in Sale | A join entity stores facts about each pairing. |
| Prisma model describes a record in code | Customer generates typed client operations | Assuming a model creates a table immediately | I declare structure before applying a migration. |
| PostgreSQL table persists rows | Payment stores collections after deployment | Treating a client as storage | A table stores records under database constraints. |
| Composite unique rule rejects repeated tuples | Customer, day, shift and milk identify one delivery slot | Making day alone unique | Business identity can span multiple fields. |
| One-to-one permits at most one related row per side | Refund.dueId prevents two payouts for a due | Using a nonunique link | A child primary key can also reference its parent. |
| Decimal precision counts all digits and scale counts fractional places | Decimal(18,2) holds 16 whole digits and paise | Using JavaScript Number for money | I calculate in decimal and apply ROUND_HALF_UP once to the aggregate customer payable in whole PKR. |
| Historical preservation keeps original evidence | Payment snapshots support accurate reprints | Rebuilding receipts at new rates | Corrections add evidence without rewriting issued receipts. |
| Customer ledger combines financial events per person | A payment reduces debt across all months | Subtracting cash change again | I aggregate each source once and reserve refunds separately. |
| Schema migration is a versioned structural change | A future migration creates Attendance and its slot index | Deploying unreviewed generated SQL | I inspect and test changes before applying them. |
| Index accelerates a lookup | Customer and day narrow a report | Indexing every column | I choose indexes from filters and ordering, then measure write cost. |
| Transaction makes a unit of work succeed or fail together | Payment and receipt commit together | Sending success before commit | I group all dependent financial writes. |
| ACID means atomicity, consistency, isolation and durability | A valid payment posts fully, respects constraints, survives concurrency and remains after commit | Assuming isolation alone enforces business policy | I combine transactions, explicit invariants and retry handling. |
| Idempotency makes a retry safe | Same request key returns one receipt | Generating a new key on retry | I store a stable key and compare the request facts. |
| Concurrency means work overlaps | Two cashiers can read the same debt | Reading outside the transaction | I lock the customer before computing the amount to collect. |
| Financial integrity means amounts remain exact and explainable | Decimal arithmetic preserves paise | Summing both charge rows and bill totals | I give each economic event one authoritative source. |
| Audit trail records who changed what and why | A corrected delivery keeps before and after evidence | Saving only the last actor | I append the correction evidence in the same transaction. |
| Data migration transfers facts across systems | A Firestore basket becomes typed rows | Discarding original IDs | I preserve provenance across each transformation. |
| Reconciliation independently compares results | Compare each customer-month and every receipt | Checking only the global total | Offsetting errors can hide a wrong customer balance. |

## Ten interview questions

1. **Why keep contact as text?** Pakistani phone numbers include a leading zero and are never added together.
2. **Why is a customer and date insufficient for attendance?** Two shifts and two varieties can produce four valid rows.
3. **What happens after a tariff edit?** Select by business date, preview affected rows, apply audited deltas and preserve issued evidence.
4. **Why separate plans from deliveries?** A changed plan cannot establish what was delivered last month.
5. **How do you avoid duplicate revenue?** Sum delivery and sale lines once. A monthly header is a grouping.
6. **How do you stop a double payment?** Combine stable request identity, customer serialization and cashier review for ambiguous duplicates.
7. **Why keep inactive customers?** They may still owe money, request receipts or resume delivery.
8. **Which month does a payment settle?** It reduces customer debt once. Monthly charges remain visible without invented statuses.
9. **Why keep original receipt snapshots?** Later corrections change current balances while the original receipt documents what was shown then.
10. **When is an import safe to accept?** Every source has a disposition, all customer differences are explained and a rehearsed recovery plan exists.
