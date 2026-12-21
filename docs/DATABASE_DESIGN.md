# Milk Shop Management System — relational design

**Phase 3B • design only • baseline f32ab49**. [Owner rules](BUSINESS_RULES.md) govern. [Setup](DATABASE_SETUP.md) remains the operational guide. No schema change, auth installation, deployment or migration is authorized by this document.

| Read next | Use |
|---|---|
| [Data dictionary](DATA_DICTIONARY.md) | Each table, physical keys, examples and index rationale |
| [Relationships](ERD.md) | Five diagrams |
| [Financial rules](FINANCIAL_BUSINESS_RULES.md) | Owner decisions, concurrency, arithmetic and 14 acceptance cases |
| [Migration mapping](FIREBASE_MIGRATION_MAPPING.md) | Source evidence, exceptions and independent reconciliation |

## Boundaries and decisions

20 tables, 23 declared foreign keys, counting each child FK once. Five Better Auth tables, two staff access tables, four customer/delivery tables, three shop sales tables, four billing/settlement tables and two evidence tables. This is a review candidate for one shop, one currency (PKR) and one calendar (Asia/Karachi). Multi-shop or multi-currency operation would require new scoping. The live application still uses Firebase.

| Candidate | Decision and reason |
|---|---|
| User, Session, Account, Verification | Delegate authentication and recovery lifecycle to Better Auth. Keep User separate from Customer. |
| Role, MFA | StaffRole enum and versioned server permission matrix fit two roles. Staff controls activation and retains unique legacy UID. TwoFactor supports enrollment. No mutable permission catalog yet. |
| Invitation | Bind an authorized issuer, exact email, role and optional legacy UID to a one-time expiring setup. Avoid shared initial passwords. |
| Customer, Block | Keep houseNo and contact as strings, including leading zeros. Block is a canonical label with no independent attributes. Introduce a lookup only if blocks acquire metadata. isActive is the sole lifecycle field. No hard deletion. |
| MilkType, MilkSchedule | Two Milk values plus two Shift values. Mixed is a customer receiving both varieties in a plan, potentially across shifts. Never price a third Mix product. A schedule can change without rewriting deliveries. |
| Attendance and AttendanceLine | One row per customer, local date, shift and variety already is a line. A second parent lacks independent facts. Positive delivered means present, zero means absent, no row means unrecorded. |
| MilkPrice | Keep an immutable pair of rates per date and version, matching the shop's paired update. The applied rate is evidence even when the source version cannot be identified. |
| AdditionalItem, AdditionalItemSale | Sale groups lines by transaction. SaleLine holds the historical item terms. Removing the array permits integrity checks and item reporting. |
| MonthlyBill, BillLine | One customer-month header for closing and allocation. Attendance and SaleLine supply detail via dated joins. A second BillLine store invites double posting. No balance cache or additionalMonthly table. |
| Payment, PaymentAllocation | One immutable tender per payment. Optional signed allocations describe distribution only. No FIFO assumed. |
| Refund | PaymentCorrection distinguishes an erroneous posting reversal from actual cash paid back. Positive correction magnitude with explicit kind avoids ambiguous signs. No refund automation without approval. |
| AuditLog, MigrationMapping | Use typed event names and constrained snapshot shapes for revisions, issued statements and login history. Separate source evidence decisions from business history. No secrets in either. |

## Normalization and exceptions

**1NF** gives each attribute one value per row. A mixed customer with four plans has four schedule rows. A basket has one Sale and several numbered lines. This removes repeating quantity columns and arrays from operational queries.

**2NF** requires dependence on the whole candidate key. For (saleId, position), quantity and transaction-specific price describe that line. Customer and date depend on saleId alone and stay on Sale. For (customerId, day, shift, milk), the delivered quantity varies across all four dimensions.

**3NF** removes dependence through another non-key field. Payment points to Customer rather than copying the customer's current phone and block. The catalog holds today's rate. Staff role belongs once on Staff rather than in each Session. Do not store customer-level payment totals, redundant day/month/year columns or mutable payment status on a bill.

**Anomalies prevented.** Insert a catalog product before its first sale. Change a phone once without rewriting a hundred payments. End a schedule without destroying the last delivery. Disable staff without erasing their receipts. Never cascade-delete financial evidence.

**Intentional snapshots.** A historical name, tariff, rounding result, planned litres and last positive quantity are facts at a particular time. Retain immutable receiptSnapshot and issued bill versions in AuditLog even after corrections. These JSON objects are display evidence with versioned shape, excluded from calculations. Imported disagreements survive in the protected archive. Snapshots trade extra storage for trustworthy reprints. See the [posting rules](FINANCIAL_BUSINESS_RULES.md) for the distinction between current and issued totals.

## Identity, access and deployment

Use the [Better Auth core schema](https://better-auth.com/docs/concepts/database), [Prisma adapter](https://better-auth.com/docs/adapters/prisma), [two-factor schema](https://better-auth.com/docs/plugins/2fa) and [session guidance](https://better-auth.com/docs/concepts/session-management). The block below projects documented fields into Prisma 7. At implementation pin compatible tooling and generate **User, Session, Account, Verification and TwoFactor**, including plugin additions to User, in an isolated review. Diff generated field optionality, names, defaults, indexes and ownership against this proposal. Generated auth requirements take precedence for internals. Application-specific back-relations and restrictive deletes are intentional. No admin plugin is assumed. Enabling it later requires reviewing its generated fields and disabling conflicting administrative endpoints.

- Recreate 1–5 verified identities with no password or hash transfer. An authorized owner bootstraps the first admin through a one-time offline operation and secure setup, never a public first-user endpoint. The Invitation table covers subsequent admin-issued invitations. Confirm real mailbox access. Disable public email signup and any alternative self-registration paths.
- Generate a high-entropy single-use token. Store its digest, bind email and role on the server, verify expiration and revocation, consume atomically and invalidate older links. Recommend 30 minutes. Ensure a partially provisioned User has no enabled Staff access. Link the bootstrap identity and subsequent users by verified UID. Better Auth owns password hashing, expiring reset flows and MFA secrets. Never store secrets in application logs. Reset cannot enable disabled staff or bypass MFA.
- Verify database-backed sessions and enabled Staff at each protected API, then permission and record scope. Default deny. Check origin/CSRF, rate-limit shared endpoints, enforce fresh authentication on sensitive actions, validate inputs with Zod. Reject client-supplied actor, prices and totals. Revoke sessions at disable, privilege change and password reset. Serialize last-admin checks so two administrators cannot disable the final active administrator. Record login outcomes and denial events using minimal data, including unknown actor where necessary.
- Separate runtime, migration and reporting privileges. Restrict auth tables, protect session/MFA material and backups, escape printable values. Restrict finance deletes and updates at the DB role level. Keep security log retention separate from permanently preserved finance events. Audit reads and corrections are privileged. Treat the previously tracked service-account credential as potentially exposed pending verified containment.
- Keep Node 24, Prisma 7.10.1, PrismaPg and a server-only pooled runtime. The direct connection remains administrative. Never put credentials into this proposal. Release only after independent restoration, authorization, concurrency, reporting and balance tests.

## Proposed Prisma 7 schema — documentation only

The output path is relative to a future reviewed prisma/schema.prisma. The existing file stays model-free. Text IDs accept original Firestore IDs explicitly. Names, native types, constraints and reverse relations below define the physical proposal. The [dictionary](DATA_DICTIONARY.md) lists additional rules Prisma alone cannot express.

```prisma
generator client {
  provider = "prisma-client"
  output = "../lib/generated/prisma"
  moduleFormat = "cjs"
}

datasource db {
  provider = "postgresql"
}

enum StaffRole {
  ADMIN
  EMPLOYEE
}

enum Shift {
  MORNING
  EVENING
}

enum Milk {
  MAJAH
  GOKA
}

enum ItemKind {
  WEIGHT
  UNIT
}

enum PayMethod {
  CASH
  JAZZCASH
  CARD
}

enum CorrectionKind {
  REVERSAL
  REFUND
}

enum ImportDecision {
  IMPORTED
  LINKED
  EVIDENCE
  REVIEW
}

model User {
  id String @id
  name String
  email String @unique
  emailVerified Boolean @default(false)
  image String?
  twoFactorEnabled Boolean? @default(false)
  createdAt DateTime @db.Timestamptz(3) @default(now())
  updatedAt DateTime @db.Timestamptz(3) @updatedAt
  sessions Session[] @relation("Session_user")
  accounts Account[] @relation("Account_user")
  factors TwoFactor[] @relation("TwoFactor_user")
  staff Staff? @relation("Staff_user")
  acceptedInvitation Invitation? @relation("Invitation_recipient")
  @@map("user")
}

model Session {
  id String @id
  token String @unique
  expiresAt DateTime @db.Timestamptz(3)
  ipAddress String?
  userAgent String?
  createdAt DateTime @db.Timestamptz(3) @default(now())
  updatedAt DateTime @db.Timestamptz(3) @updatedAt
  userId String
  user User @relation("Session_user", fields: [userId], references: [id], onDelete: Restrict)
  @@index([userId])
  @@map("session")
}

model Account {
  id String @id
  accountId String
  providerId String
  accessToken String?
  refreshToken String?
  idToken String?
  accessTokenExpiresAt DateTime? @db.Timestamptz(3)
  refreshTokenExpiresAt DateTime? @db.Timestamptz(3)
  scope String?
  password String?
  createdAt DateTime @db.Timestamptz(3) @default(now())
  updatedAt DateTime @db.Timestamptz(3) @updatedAt
  userId String
  user User @relation("Account_user", fields: [userId], references: [id], onDelete: Restrict)
  @@index([userId])
  @@map("account")
}

model Verification {
  id String @id
  identifier String
  value String
  expiresAt DateTime @db.Timestamptz(3)
  createdAt DateTime @db.Timestamptz(3) @default(now())
  updatedAt DateTime @db.Timestamptz(3) @updatedAt
  @@index([identifier])
  @@map("verification")
}

model TwoFactor {
  id String @id
  secret String
  backupCodes String
  verified Boolean @default(false)
  failedVerificationCount Int @default(0)
  lockedUntil DateTime? @db.Timestamptz(3)
  userId String
  user User @relation("TwoFactor_user", fields: [userId], references: [id], onDelete: Restrict)
  @@index([userId])
  @@map("twoFactor")
}

model Staff {
  userId String @id
  firebaseUid String? @unique
  role StaffRole
  enabled Boolean @default(false)
  updatedAt DateTime @db.Timestamptz(3) @updatedAt
  user User @relation("Staff_user", fields: [userId], references: [id], onDelete: Restrict)
  invitations Invitation[] @relation("Invitation_issuer")
  prices MilkPrice[] @relation("MilkPrice_author")
  sales Sale[] @relation("Sale_operator")
  payments Payment[] @relation("Payment_cashier")
  corrections PaymentCorrection[] @relation("PaymentCorrection_actor")
  events AuditLog[] @relation("AuditLog_actor")
  reviews MigrationMapping[] @relation("MigrationMapping_reviewer")
}

model Invitation {
  id String @id @default(cuid())
  email String
  role StaffRole
  legacyUid String?
  tokenDigest String @unique
  createdAt DateTime @db.Timestamptz(3) @default(now())
  expiresAt DateTime @db.Timestamptz(3)
  consumedAt DateTime? @db.Timestamptz(3)
  revokedAt DateTime? @db.Timestamptz(3)
  issuerId String
  issuer Staff @relation("Invitation_issuer", fields: [issuerId], references: [userId], onDelete: Restrict)
  recipientId String? @unique
  recipient User? @relation("Invitation_recipient", fields: [recipientId], references: [id], onDelete: Restrict)
  @@index([email, expiresAt])
}

model Customer {
  id String @id @default(cuid())
  name String
  contact String
  block String
  houseNo String
  isActive Boolean @default(true)
  createdAt DateTime @db.Timestamptz(3) @default(now())
  updatedAt DateTime @db.Timestamptz(3) @updatedAt
  schedules MilkSchedule[] @relation("MilkSchedule_customer")
  deliveries Attendance[] @relation("Attendance_customer")
  sales Sale[] @relation("Sale_customer")
  bills MonthlyBill[] @relation("MonthlyBill_customer")
  payments Payment[] @relation("Payment_customer")
  @@index([contact])
  @@index([block, houseNo])
  @@index([name])
}

model MilkSchedule {
  id String @id @default(cuid())
  shift Shift
  milk Milk
  startsOn DateTime @db.Date
  endsBefore DateTime? @db.Date
  litres Decimal @db.Decimal(12,3)
  customerId String
  customer Customer @relation("MilkSchedule_customer", fields: [customerId], references: [id], onDelete: Restrict)
  @@unique([customerId, shift, milk, startsOn])
  @@index([shift, startsOn])
}

model MilkPrice {
  id String @id @default(cuid())
  effectiveOn DateTime @db.Date
  revision Int
  majah Decimal @db.Decimal(18,4)
  goka Decimal @db.Decimal(18,4)
  createdAt DateTime @db.Timestamptz(3) @default(now())
  authorId String?
  author Staff? @relation("MilkPrice_author", fields: [authorId], references: [userId], onDelete: Restrict)
  deliveries Attendance[] @relation("Attendance_price")
  @@unique([effectiveOn, revision])
}

model Attendance {
  id String @id @default(cuid())
  day DateTime @db.Date
  shift Shift
  milk Milk
  planned Decimal? @db.Decimal(12,3)
  lastPositive Decimal? @db.Decimal(12,3)
  delivered Decimal @db.Decimal(12,3)
  rate Decimal? @db.Decimal(18,4)
  charge Decimal @db.Decimal(18,2)
  version Int @default(1)
  createdAt DateTime @db.Timestamptz(3) @default(now())
  updatedAt DateTime @db.Timestamptz(3) @updatedAt
  customerId String
  customer Customer @relation("Attendance_customer", fields: [customerId], references: [id], onDelete: Restrict)
  priceId String?
  price MilkPrice? @relation("Attendance_price", fields: [priceId], references: [id], onDelete: Restrict)
  @@unique([customerId, day, shift, milk])
  @@index([day, shift, milk])
  @@index([priceId])
}

model AdditionalItem {
  id String @id @default(cuid())
  name String
  kind ItemKind
  unit String
  rate Decimal @db.Decimal(18,4)
  isActive Boolean @default(true)
  createdAt DateTime @db.Timestamptz(3) @default(now())
  updatedAt DateTime @db.Timestamptz(3) @updatedAt
  lines SaleLine[] @relation("SaleLine_item")
  @@index([isActive, name])
}

model Sale {
  id String @id @default(cuid())
  day DateTime @db.Date
  requestKey String @unique
  createdAt DateTime @db.Timestamptz(3) @default(now())
  customerId String
  customer Customer @relation("Sale_customer", fields: [customerId], references: [id], onDelete: Restrict)
  operatorId String?
  operator Staff? @relation("Sale_operator", fields: [operatorId], references: [userId], onDelete: Restrict)
  lines SaleLine[] @relation("SaleLine_sale")
  @@index([customerId, day])
  @@index([day])
}

model SaleLine {
  position Int
  itemName String
  kind ItemKind
  unit String?
  quantity Decimal @db.Decimal(18,6)
  rate Decimal @db.Decimal(18,4)
  charge Decimal @db.Decimal(18,2)
  saleId String
  sale Sale @relation("SaleLine_sale", fields: [saleId], references: [id], onDelete: Restrict)
  itemId String?
  item AdditionalItem? @relation("SaleLine_item", fields: [itemId], references: [id], onDelete: Restrict)
  @@id([saleId, position])
  @@index([itemId])
}

model MonthlyBill {
  id String @id @default(cuid())
  month DateTime @db.Date
  finalizedAt DateTime? @db.Timestamptz(3)
  customerId String
  customer Customer @relation("MonthlyBill_customer", fields: [customerId], references: [id], onDelete: Restrict)
  allocations PaymentAllocation[] @relation("PaymentAllocation_bill")
  @@unique([customerId, month])
  @@index([month, finalizedAt])
}

model Payment {
  id String @id @default(cuid())
  receiptNo String @unique
  requestKey String @unique
  method PayMethod
  externalRef String?
  received Decimal? @db.Decimal(18,2)
  applied Decimal @db.Decimal(18,2)
  change Decimal? @db.Decimal(18,2)
  cashierLabel String?
  day DateTime @db.Date
  paidAt DateTime @db.Timestamptz(3)
  receiptSnapshot Json?
  customerId String
  customer Customer @relation("Payment_customer", fields: [customerId], references: [id], onDelete: Restrict)
  cashierId String?
  cashier Staff? @relation("Payment_cashier", fields: [cashierId], references: [userId], onDelete: Restrict)
  allocations PaymentAllocation[] @relation("PaymentAllocation_payment")
  corrections PaymentCorrection[] @relation("PaymentCorrection_payment")
  @@unique([method, externalRef])
  @@index([customerId, day, paidAt])
}

model PaymentAllocation {
  id String @id @default(cuid())
  delta Decimal @db.Decimal(18,2)
  eventKey String @unique
  postedAt DateTime @db.Timestamptz(3) @default(now())
  paymentId String
  payment Payment @relation("PaymentAllocation_payment", fields: [paymentId], references: [id], onDelete: Restrict)
  billId String
  bill MonthlyBill @relation("PaymentAllocation_bill", fields: [billId], references: [id], onDelete: Restrict)
  @@index([paymentId, postedAt])
  @@index([billId, postedAt])
}

model PaymentCorrection {
  id String @id @default(cuid())
  kind CorrectionKind
  amount Decimal @db.Decimal(18,2)
  reason String
  requestKey String @unique
  day DateTime @db.Date
  postedAt DateTime @db.Timestamptz(3) @default(now())
  paymentId String
  payment Payment @relation("PaymentCorrection_payment", fields: [paymentId], references: [id], onDelete: Restrict)
  actorId String
  actor Staff @relation("PaymentCorrection_actor", fields: [actorId], references: [userId], onDelete: Restrict)
  @@index([paymentId, postedAt])
}

model AuditLog {
  id BigInt @id @default(autoincrement())
  action String
  entity String
  entityKey String
  operationId String
  reason String?
  before Json?
  after Json?
  recordedAt DateTime @db.Timestamptz(3) @default(now())
  actorId String?
  actor Staff? @relation("AuditLog_actor", fields: [actorId], references: [userId], onDelete: Restrict)
  @@unique([operationId, entity, entityKey, action])
  @@index([entity, entityKey, recordedAt])
  @@index([actorId, recordedAt])
}

model MigrationMapping {
  sourcePath String
  sourceDigest String
  part String
  archiveRef String
  runId String
  targetModel String?
  targetKey String?
  decision ImportDecision
  reason String?
  recordedAt DateTime @db.Timestamptz(3) @default(now())
  reviewerId String?
  reviewer Staff? @relation("MigrationMapping_reviewer", fields: [reviewerId], references: [userId], onDelete: Restrict)
  @@id([sourcePath, sourceDigest, part])
  @@index([targetModel, targetKey])
  @@index([runId, decision])
}
```

## Implementation gates

1. Resolve the five pending policies and review synthetic examples with the owner.
2. Pin Better Auth plugins, diff their generated models and approve PostgreSQL-only checks. Test an isolated schema and a restore before any real import.
3. Implement trusted identity, least privilege and account provisioning, then customer schedules and effective prices.
4. Implement transactional delivery, sales, closing, payments and corrections. Test retries, duplicate sources, two cashiers and historical reprints.
5. Rehearse a read-only export and isolated import, reconcile independently and require owner sign-off before a separate cutover. Keep legacy recovery available.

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
| Many-to-many connects multiple records on each side | Several payments settle several bills | Comma-separated bill IDs | A join row records the amount assigned. |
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
8. **How does a payment span three months?** One payment can have multiple allocation events without increasing the amount received.
9. **Why keep original receipt snapshots?** Later corrections change current balances while the original receipt documents what was shown then.
10. **When is an import safe to accept?** Every source has a disposition, all customer differences are explained and a rehearsed recovery plan exists.
