# Data dictionary and constraint register

[Schema and enums](DATABASE_DESIGN.md) · [Diagrams](ERD.md) · [Source mapping](FIREBASE_MIGRATION_MAPPING.md)

Examples are fictional fragments, never credentials. Field lists below are physical columns in Prisma notation. String is text, Int integer, Boolean true/false, BigInt 64-bit. Date is a business date, Timestamptz(3) an instant to milliseconds. Decimal(p,s) maps to PostgreSQL numeric. A question mark permits null. Other columns are required. Omitted timestamps in examples use the schema defaults or the source evidence. Authentication table names follow @@map. Each FK references exactly one parent when populated. All delete actions restrict. The reverse property in parentheses shows how to navigate from the parent.

## 1. User

Login identity. Without it sessions and staff have no trusted subject.

- **Columns** — `id String`, `name String`, `email String`, `emailVerified Boolean`, `image String?`, `twoFactorEnabled Boolean?`, `createdAt DateTime @db.Timestamptz(3)`, `updatedAt DateTime @db.Timestamptz(3)`
- **Primary key** — id
- **Foreign keys** — None
- **Rules and access paths** — Unique normalized email prevents login ambiguity. Preserve the original casing in the archive.
- **Source** — Recreated Firebase Auth identity, users/{uid} name
- **Example** — U1, Amina, amina@example.invalid, verified

## 2. Session

Persistent login and revocation. Without it individual sessions cannot be terminated reliably.

- **Columns** — `id String`, `token String`, `expiresAt DateTime @db.Timestamptz(3)`, `ipAddress String?`, `userAgent String?`, `createdAt DateTime @db.Timestamptz(3)`, `updatedAt DateTime @db.Timestamptz(3)`, `userId String`
- **Primary key** — id
- **Foreign keys** — userId → User.id (sessions)
- **Rules and access paths** — Unique token resolves requests. userId lists and revokes sessions. Never log tokens.
- **Source** — Fresh login only
- **Example** — S1 for U1, expires after shift

## 3. Account

Provider identity and credentials. Without it password sign-in has no credential record.

- **Columns** — `id String`, `accountId String`, `providerId String`, `accessToken String?`, `refreshToken String?`, `idToken String?`, `accessTokenExpiresAt DateTime? @db.Timestamptz(3)`, `refreshTokenExpiresAt DateTime? @db.Timestamptz(3)`, `scope String?`, `password String?`, `createdAt DateTime @db.Timestamptz(3)`, `updatedAt DateTime @db.Timestamptz(3)`, `userId String`
- **Primary key** — id
- **Foreign keys** — userId → User.id (accounts)
- **Rules and access paths** — userId retrieves linked providers. Review provider/account uniqueness against generated adapter. Password holds a hash only.
- **Source** — New password chosen by recipient only
- **Example** — A1 for U1, credential provider

## 4. Verification

Temporary challenges and resets. Removing it breaks the database-backed recovery flow.

- **Columns** — `id String`, `identifier String`, `value String`, `expiresAt DateTime @db.Timestamptz(3)`, `createdAt DateTime @db.Timestamptz(3)`, `updatedAt DateTime @db.Timestamptz(3)`
- **Primary key** — id
- **Foreign keys** — None
- **Rules and access paths** — identifier locates pending verification. Enforce expiry and single use via Better Auth.
- **Source** — Fresh Better Auth requests
- **Example** — V1, reset challenge, expires 09:15

## 5. TwoFactor

Second-factor enrollment and recovery. Removing it prevents authenticator verification.

- **Columns** — `id String`, `secret String`, `backupCodes String`, `verified Boolean`, `failedVerificationCount Int`, `lockedUntil DateTime? @db.Timestamptz(3)`, `userId String`
- **Primary key** — id
- **Foreign keys** — userId → User.id (factors)
- **Rules and access paths** — userId supports enrollment lookup. Protect secret and backupCodes, never include in application projections.
- **Source** — Fresh enrollment only
- **Example** — F1 for U1, verified, zero failures

## 6. Staff

Only enabled staff may exercise a role. Without this row a login cannot establish shop authority.

- **Columns** — `userId String`, `firebaseUid String?`, `role StaffRole`, `enabled Boolean`, `updatedAt DateTime @db.Timestamptz(3)`
- **Primary key** — userId
- **Foreign keys** — userId → User.id (staff)
- **Rules and access paths** — User PK enforces one profile. Unique non-null firebaseUid preserves one-to-one mapping. Deny missing profiles.
- **Source** — users/{uid}, verified claims and owner roster
- **Example** — U1, ADMIN, enabled, old UID L1

## 7. Invitation

Administrator-issued account setup. Without the approval record self-provisioning or replay is harder to prevent.

- **Columns** — `id String`, `email String`, `role StaffRole`, `legacyUid String?`, `tokenDigest String`, `createdAt DateTime @db.Timestamptz(3)`, `expiresAt DateTime @db.Timestamptz(3)`, `consumedAt DateTime? @db.Timestamptz(3)`, `revokedAt DateTime? @db.Timestamptz(3)`, `issuerId String`, `recipientId String?`
- **Primary key** — id
- **Foreign keys** — issuerId → Staff.userId (invitations), recipientId → User.id (acceptedInvitation, optional)
- **Rules and access paths** — Digest looks up an invitation. Unique accepted recipient, email/expiry supports reissue checks. Only one unconsumed, unrevoked invitation per canonical email, revoke stale rows before replacement.
- **Source** — Approved roster or new admin action
- **Example** — I1 issued by U1 to staff@example.invalid, EMPLOYEE, expires 09:30

## 8. Customer

Persistent milk customer identity. Without it payments and report history lose their subject.

- **Columns** — `id String`, `name String`, `contact String`, `block String`, `houseNo String`, `isActive Boolean`, `createdAt DateTime @db.Timestamptz(3)`, `updatedAt DateTime @db.Timestamptz(3)`
- **Primary key** — id
- **Foreign keys** — None
- **Rules and access paths** — Contact for exact search, block/house for address lookup and block lists, name for ordered lists. Confirm uniqueness of normalized phone and address independently before enforcing it.
- **Source** — customers/{id}
- **Example** — C1, Sara, 03000000000, Badar Block, 07A, active

## 9. MilkSchedule

Effective default for one delivery slot. Without it the app cannot restore planned quantities or reconstruct past plans.

- **Columns** — `id String`, `shift Shift`, `milk Milk`, `startsOn DateTime @db.Date`, `endsBefore DateTime? @db.Date`, `litres Decimal @db.Decimal(12,3)`, `customerId String`
- **Primary key** — id
- **Foreign keys** — customerId → Customer.id (schedules)
- **Rules and access paths** — Unique slot/start and customer prefix support plan lookup. Shift/start helps roster generation. Enforce no intersecting periods for one slot.
- **Source** — customers shift/litres or mixed quantities
- **Example** — H1, C1, MORNING, MAJAH, 2.500 from 2026-11-01

## 10. MilkPrice

Versioned daily price pair. Without it day-effective selection and price evidence are lost.

- **Columns** — `id String`, `effectiveOn DateTime @db.Date`, `revision Int`, `majah Decimal @db.Decimal(18,4)`, `goka Decimal @db.Decimal(18,4)`, `createdAt DateTime @db.Timestamptz(3)`, `authorId String?`
- **Primary key** — id
- **Foreign keys** — authorId → Staff.userId (prices, optional)
- **Rules and access paths** — Date/revision unique index scans backwards for most recent effective pair. A supplied author identifies one staff account.
- **Source** — milkPrices/{id}
- **Example** — P1, 2026-11-01, revision 1, Majah 240, Goka 200

## 11. Attendance

One actual milk delivery or absence. Removing it destroys daily detail and the milk charge source.

- **Columns** — `id String`, `day DateTime @db.Date`, `shift Shift`, `milk Milk`, `planned Decimal? @db.Decimal(12,3)`, `lastPositive Decimal? @db.Decimal(12,3)`, `delivered Decimal @db.Decimal(12,3)`, `rate Decimal? @db.Decimal(18,4)`, `charge Decimal @db.Decimal(18,2)`, `version Int`, `createdAt DateTime @db.Timestamptz(3)`, `updatedAt DateTime @db.Timestamptz(3)`, `customerId String`, `priceId String?`
- **Primary key** — id
- **Foreign keys** — customerId → Customer.id (deliveries), priceId → MilkPrice.id (deliveries, optional)
- **Rules and access paths** — Customer/day/shift/milk prevents duplicates and supports customer date ranges. Day/shift/milk supports daily roster. priceId finds affected deliveries. Increment version to reject stale corrections.
- **Source** — attendances and verified nested attendance
- **Example** — D1, C1, Nov 1 morning Majah, planned 2.5, delivered 2, rate 240, charge 480, P1

## 12. AdditionalItem

Current catalog and unit rate. Without it staff cannot select products consistently.

- **Columns** — `id String`, `name String`, `kind ItemKind`, `unit String`, `rate Decimal @db.Decimal(18,4)`, `isActive Boolean`, `createdAt DateTime @db.Timestamptz(3)`, `updatedAt DateTime @db.Timestamptz(3)`
- **Primary key** — id
- **Foreign keys** — None
- **Rules and access paths** — Activity/name lists available products in name order. Archive inactive items, keep historical lines.
- **Source** — additionalItems
- **Example** — Y1, yogurt, WEIGHT, kg, 300, active

## 13. Sale

One purchase event. Without it line grouping, receipt ownership and retry identity are lost.

- **Columns** — `id String`, `day DateTime @db.Date`, `requestKey String`, `createdAt DateTime @db.Timestamptz(3)`, `customerId String`, `operatorId String?`
- **Primary key** — id
- **Foreign keys** — customerId → Customer.id (sales), operatorId → Staff.userId (sales, optional)
- **Rules and access paths** — Unique requestKey handles retries. Customer/day supports statements and day alone supports whole-shop summaries.
- **Source** — additionalTransactions document
- **Example** — T1 for C1 on Nov 1 by U1

## 14. SaleLine

A priced basket entry. Without it historical product detail and the extra charge source disappear.

- **Columns** — `position Int`, `itemName String`, `kind ItemKind`, `unit String?`, `quantity Decimal @db.Decimal(18,6)`, `rate Decimal @db.Decimal(18,4)`, `charge Decimal @db.Decimal(18,2)`, `saleId String`, `itemId String?`
- **Primary key** — @@id([saleId, position])
- **Foreign keys** — saleId → Sale.id (lines), itemId → AdditionalItem.id (lines, optional)
- **Rules and access paths** — Composite PK preserves order and repeated products. itemId supports usage checks. A missing historical unit is unknown.
- **Source** — additionalTransactions.transactions[i]
- **Example** — T1 position 1, Y1 yogurt, 0.5 kg at 300, charge 150

## 15. MonthlyBill

Monthly grouping and finalization state. Without it there is no durable close event or allocation target.

- **Columns** — `id String`, `month DateTime @db.Date`, `finalizedAt DateTime? @db.Timestamptz(3)`, `customerId String`
- **Primary key** — id
- **Foreign keys** — customerId → Customer.id (bills)
- **Rules and access paths** — Unique customer/month also supports chronological history. Month/finalization supports period closing lists. No redundant financial total.
- **Source** — billings and nested billings plus source months
- **Example** — B1 for C1, 2026-11-01, open

## 16. Payment

One immutable payment and receipt. Without it cash handling and receipt reprints lose their evidence.

- **Columns** — `id String`, `receiptNo String`, `requestKey String`, `method PayMethod`, `externalRef String?`, `received Decimal? @db.Decimal(18,2)`, `applied Decimal @db.Decimal(18,2)`, `change Decimal? @db.Decimal(18,2)`, `cashierLabel String?`, `day DateTime @db.Date`, `paidAt DateTime @db.Timestamptz(3)`, `receiptSnapshot Json?`, `customerId String`, `cashierId String?`
- **Primary key** — id
- **Foreign keys** — customerId → Customer.id (payments), cashierId → Staff.userId (payments, optional)
- **Rules and access paths** — Unique receiptNo for retrieval, requestKey for retries and method/reference for provider confirmations. Customer/day/paidAt orders history. Snapshot holds the issued breakdown.
- **Source** — payments and nested payments reconciled
- **Example** — R1 C1 cash 700 received, 630 applied, 70 returned, cashier U1

## 17. PaymentAllocation

Optional signed assignment between payment and invoice. Without it cross-month settlement cannot be explained.

- **Columns** — `id String`, `delta Decimal @db.Decimal(18,2)`, `eventKey String`, `postedAt DateTime @db.Timestamptz(3)`, `paymentId String`, `billId String`
- **Primary key** — id
- **Foreign keys** — paymentId → Payment.id (allocations), billId → MonthlyBill.id (allocations)
- **Rules and access paths** — eventKey prevents repeated allocation. Payment/time and bill/time support both sides of the relationship. Counter-entry releases assignment.
- **Source** — Verified allocations only or new approved distribution
- **Example** — A10, R1 to B1, +630

## 18. PaymentCorrection

Records a real refund or erroneous payment reversal. Without it corrections would overwrite cash history.

- **Columns** — `id String`, `kind CorrectionKind`, `amount Decimal @db.Decimal(18,2)`, `reason String`, `requestKey String`, `day DateTime @db.Date`, `postedAt DateTime @db.Timestamptz(3)`, `paymentId String`, `actorId String`
- **Primary key** — id
- **Foreign keys** — paymentId → Payment.id (corrections), actorId → Staff.userId (corrections)
- **Rules and access paths** — Unique requestKey prevents repeated correction. Payment/time bounds aggregate releases. Only after review.
- **Source** — New authorized corrections or individually verified legacy evidence
- **Example** — K1, R1, REVERSAL, 30, duplicate portion, U1

## 19. AuditLog

Append-only changes, security outcomes and immutable issued bill versions. Without it past statements and actor evidence cannot be reconstructed.

- **Columns** — `id BigInt`, `action String`, `entity String`, `entityKey String`, `operationId String`, `reason String?`, `before Json?`, `after Json?`, `recordedAt DateTime @db.Timestamptz(3)`, `actorId String?`
- **Primary key** — id
- **Foreign keys** — actorId → Staff.userId (events, optional)
- **Rules and access paths** — Operation/entity/key/action rejects duplicate event writes. Entity/time supports reconstruction, actor/time supports oversight. Only approved fields in snapshots.
- **Source** — New events and verified historical evidence only
- **Example** — Event 51, U1 corrected D1 from 480 to 360, entry error

## 20. MigrationMapping

One disposition per source version and logical part. Without it repeated imports and duplicate resolution are unverifiable.

- **Columns** — `sourcePath String`, `sourceDigest String`, `part String`, `archiveRef String`, `runId String`, `targetModel String?`, `targetKey String?`, `decision ImportDecision`, `reason String?`, `recordedAt DateTime @db.Timestamptz(3)`, `reviewerId String?`
- **Primary key** — @@id([sourcePath, sourceDigest, part])
- **Foreign keys** — reviewerId → Staff.userId (reviews, optional)
- **Rules and access paths** — Composite PK prevents replay. Target index traces aliases. Run/decision lists exceptions. Reviewer records approval where needed. Keep archive references private.
- **Source** — All allowlisted source paths and indexed array elements
- **Example** — payments/X, revision digest h1, part document, LINKED to Payment R1

## Enforcement beyond the Prisma block

These are proposed controls for a later reviewed migration. No SQL is executed here.

| Enforcement | Invariants and purpose |
|---|---|
| Native PK, UNIQUE and FK | Each primary key also supplies lookup by identity. Restrict deletes, deny runtime DELETE on historical entities and retain disabled identities. Never expose an endpoint for physical customer removal. Permit explicit expiry of auth sessions and challenges. |
| PostgreSQL CHECK | Schedule litres > 0 and end absent or strictly after start. Revision and attendance version > 0. Delivered and planned litres ≥ 0, lastPositive > 0 if present. Milk rates positive. Zero delivered implies zero charge. Quantities and amounts finite. Reject invalid scales before conversion. |
| PostgreSQL CHECK | Sale position and quantity positive, charge and rate nonnegative. Require a positive divisor for amount-based input. Bill month is day one. Payment applied > 0. Received and change must be jointly absent for unknown imports or jointly present, nonnegative and received = applied + change. For new noncash tenders require zero change. Allocation delta nonzero, correction amount positive, reasons nonblank. |
| Range exclusion | Half-open date ranges [startsOn, endsBefore) for the same customer, shift and milk cannot overlap. Prefer GiST exclusion with btree_gist if authorized on Neon. Otherwise serialize schedule edits on Customer and test intersections in the transaction. |
| Conditional and expression indexes | Canonicalize email at intake. A filtered unique invitation index on normalized email where consumedAt and revokedAt are both null needs custom SQL in this design. No clock-dependent predicate. If shared households are allowed, keep address index nonunique. For measured infix search consider pg_trgm on normalized name. B-tree order alone cannot speed arbitrary contains searches. |
| Deferred constraint trigger or locked service | Allocation payment and bill must share customer. Sum signed allocations per payment and per bill after all changes. Enforce limits from financial rules. Each posted sale has a line. Tie live payment, price, sale and correction actors to enabled staff. Cross-row sums cannot be ordinary CHECKs. Reject simultaneous invitation consumption and revocation. |
| Restricted writers and audit | Ensure import-only null exceptions never become writable through a user API. Protect immutable price versions, sale evidence, payments, signed events and snapshots through grants and reviewed triggers. Corrections and source changes share the same transaction. Validate audit and mapping targets by entity-specific lookup. Polymorphic text keys have no native FK. |

Do not duplicate the automatic B-tree underlying a unique key. Add indexes for rare actor or reviewer joins only after measuring. A whole-shop monthly attendance report uses the day-leading index with a half-open range. Pre-aggregate sales, milk and payments independently before joining customers to avoid multiplying facts.
