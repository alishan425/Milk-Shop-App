# Milk shop relationships

Phase 3C schema definitions. [Dictionary](DATA_DICTIONARY.md) · [Schema](DATABASE_DESIGN.md) · [Financial logic](FINANCIAL_BUSINESS_RULES.md)

Read each edge from parent to child. Exactly one is ||, zero or one is o| or |o, and zero or more is o{. Dashed lines indicate an independent child identity. Solid lines identify a child by a parent key. PK means primary key, FK foreign key and UK individually unique. Composite rules are in the schema. Optional actors accommodate incomplete legacy evidence. New staff actions always require verified identity.

## Authentication and authorization

A User can have many sessions and at most one Staff profile. Only an enabled profile grants business access. A staff issuer can invite many people. A pending invitation has no recipient yet. Verification uses framework identifiers without an invented user FK.

```mermaid
erDiagram
    User {
        String id PK
        String name
        String email UK
        Boolean emailVerified
        String image

        DateTime createdAt
        DateTime updatedAt
    }
    Session {
        String id PK
        String token UK
        DateTime expiresAt
        String ipAddress
        String userAgent
        DateTime createdAt
        DateTime updatedAt
        String userId FK
    }
    Account {
        String id PK
        String accountId
        String providerId
        String accessToken
        String refreshToken
        String idToken
        DateTime accessTokenExpiresAt
        DateTime refreshTokenExpiresAt
        String scope
        String password
        DateTime createdAt
        DateTime updatedAt
        String userId FK
    }
    Verification {
        String id PK
        String identifier
        String value
        DateTime expiresAt
        DateTime createdAt
        DateTime updatedAt
    }
    Staff {
        String userId PK, FK
        String firebaseUid UK
        StaffRole role
        Boolean enabled
        DateTime updatedAt
    }
    Invitation {
        String id PK
        String email
        StaffRole role
        String legacyUid
        String tokenDigest UK
        DateTime createdAt
        DateTime expiresAt
        DateTime consumedAt
        DateTime revokedAt
        String issuerId FK
        String recipientId FK, UK
    }
    AuditLog {
        BigInt id PK
        String action
        String entity
        String entityKey
        String operationId
        String reason
        Json before
        Json after
        DateTime recordedAt
        String actorId FK
    }
    User ||..o{ Session : "userId"
    User ||..o{ Account : "userId"

    User ||--o| Staff : "userId"
    Staff ||..o{ Invitation : "issuerId"
    User |o..o| Invitation : "recipientId"
    Staff |o..o{ AuditLog : "actorId"
```

## Customers and milk scheduling

One plan row describes one shift and milk over a date interval. Multiple plan rows can supply four combinations. Actual delivery belongs to the customer independently, so a missing historical schedule never erases attendance.

```mermaid
erDiagram
    Customer {
        String id PK
        String name
        String contact
        String block
        String houseNo
        Boolean isActive
        DateTime createdAt
        DateTime updatedAt
    }
    MilkSchedule {
        String id PK
        Shift shift
        Milk milk
        DateTime startsOn
        DateTime endsBefore
        Decimal litres
        String customerId FK
    }
    Attendance {
        String id PK
        DateTime day
        Shift shift
        Milk milk
        Decimal planned
        Decimal lastPositive
        Decimal delivered
        Decimal rate
        Decimal charge
        Int version
        DateTime createdAt
        DateTime updatedAt
        String customerId FK
        String priceId FK
    }
    Customer ||..o{ MilkSchedule : "customerId"
    Customer ||..o{ Attendance : "customerId"
```

## Attendance and pricing

The selected price version supplies both tariffs. The attendance row stores the applied rate and exact charge. Select the schedule by customer, day, shift and milk. Missing evidence may leave priceId null.

```mermaid
erDiagram
    Staff {
        String userId PK, FK
        String firebaseUid UK
        StaffRole role
        Boolean enabled
        DateTime updatedAt
    }
    Customer {
        String id PK
        String name
        String contact
        String block
        String houseNo
        Boolean isActive
        DateTime createdAt
        DateTime updatedAt
    }
    MilkSchedule {
        String id PK
        Shift shift
        Milk milk
        DateTime startsOn
        DateTime endsBefore
        Decimal litres
        String customerId FK
    }
    MilkPrice {
        String id PK
        DateTime effectiveOn
        Int revision
        Decimal majah
        Decimal goka
        DateTime createdAt
        String authorId FK
    }
    Attendance {
        String id PK
        DateTime day
        Shift shift
        Milk milk
        Decimal planned
        Decimal lastPositive
        Decimal delivered
        Decimal rate
        Decimal charge
        Int version
        DateTime createdAt
        DateTime updatedAt
        String customerId FK
        String priceId FK
    }
    Customer ||..o{ MilkSchedule : "customerId"
    Staff |o..o{ MilkPrice : "authorId"
    Customer ||..o{ Attendance : "customerId"
    MilkPrice |o..o{ Attendance : "priceId"
```

## Billing and payments

Payments settle customer debt. RefundDue references the audit event that created the obligation. Only one Refund can settle it. The composite reference includes the amount to require a full payout. SaleLine belongs to exactly one sale. Each posted sale needs at least one line. Compute bill membership by matching customer and calendar month on Attendance.day or Sale.day. This derived match does not introduce a second charge or an FK.

```mermaid
erDiagram
    Staff {
        String userId PK, FK
        String firebaseUid UK
        StaffRole role
        Boolean enabled
        DateTime updatedAt
    }
    Customer {
        String id PK
        String name
        String contact
        String block
        String houseNo
        Boolean isActive
        DateTime createdAt
        DateTime updatedAt
    }
    Attendance {
        String id PK
        DateTime day
        Shift shift
        Milk milk
        Decimal planned
        Decimal lastPositive
        Decimal delivered
        Decimal rate
        Decimal charge
        Int version
        DateTime createdAt
        DateTime updatedAt
        String customerId FK
        String priceId FK
    }
    AdditionalItem {
        String id PK
        String name
        ItemKind kind
        String unit
        Decimal rate
        Boolean isActive
        DateTime createdAt
        DateTime updatedAt
    }
    Sale {
        String id PK
        DateTime day
        String requestKey UK
        DateTime createdAt
        String customerId FK
        String operatorId FK
    }
    SaleLine {
        Int position PK
        String itemName
        ItemKind kind
        String unit
        Decimal quantity
        Decimal rate
        Decimal charge
        String saleId PK, FK
        String itemId FK
    }
    MonthlyBill {
        String id PK
        DateTime month
        DateTime finalizedAt
        String customerId FK
    }
    Payment {
        String id PK
        String receiptNo UK
        String requestKey UK
        PayMethod method
        String externalRef
        Decimal received
        Decimal applied
        Decimal change
        Decimal balanceBefore
        Decimal balanceAfter
        String cashierLabel
        DateTime day
        DateTime paidAt
        Json receiptSnapshot
        String customerId FK
        String cashierId FK
    }
    RefundDue {
        String id PK
        String customerId FK
        BigInt correctionId FK, UK
        Decimal amount
        DateTime createdAt
    }
    Refund {
        String dueId PK, FK
        Decimal amount FK
        String reason
        String requestKey UK
        String actorId FK
        DateTime day
        DateTime postedAt
    }
    PaymentReversal {
        String id PK

        Decimal amount
        String reason
        String requestKey UK
        DateTime day
        DateTime postedAt
        String paymentId FK
        String actorId FK
    }
    Customer ||..o{ Attendance : "customerId"
    Customer ||..o{ Sale : "customerId"
    Staff |o..o{ Sale : "operatorId"
    Sale ||--o{ SaleLine : "saleId"
    AdditionalItem |o..o{ SaleLine : "itemId"
    Customer ||..o{ MonthlyBill : "customerId"
    Customer ||..o{ Payment : "customerId"
    Staff |o..o{ Payment : "cashierId"


    Customer ||..o{ RefundDue : "customerId"
    AuditLog ||..o| RefundDue : "correctionId"
    RefundDue ||--o| Refund : "dueId, amount"
    Staff ||..o{ Refund : "actorId"
    Payment ||..o{ PaymentReversal : "paymentId"
    Staff ||..o{ PaymentReversal : "actorId"
```

## Complete database

All 20 models and 24 FK relationships. AuditLog entity keys and MigrationMapping target keys are validated logical references across entity types. They are deliberately excluded from the FK count. A receipt is a Payment snapshot. An issued bill version is an immutable AuditLog snapshot.

```mermaid
erDiagram
    User {
        String id PK
    }
    Session {
        String id PK
        String userId FK
    }
    Account {
        String id PK
        String accountId
        String providerId
        String userId FK
    }
    Verification {
        String id PK
    }
    Staff {
        String userId PK, FK
    }
    Invitation {
        String id PK
        String issuerId FK
        String recipientId FK, UK
    }
    Customer {
        String id PK
    }
    MilkSchedule {
        String id PK
        String customerId FK
    }
    MilkPrice {
        String id PK
        String authorId FK
    }
    Attendance {
        String id PK
        String customerId FK
        String priceId FK
    }
    AdditionalItem {
        String id PK
    }
    Sale {
        String id PK
        String customerId FK
        String operatorId FK
    }
    SaleLine {
        Int position PK
        String saleId PK, FK
        String itemId FK
    }
    MonthlyBill {
        String id PK
        String customerId FK
    }
    Payment {
        String id PK
        String customerId FK
        String cashierId FK
    }
    RefundDue {
        String id PK
        String customerId FK
        BigInt correctionId FK, UK
        Decimal amount
        DateTime createdAt
    }
    Refund {
        String dueId PK, FK
        Decimal amount FK
        String reason
        String requestKey UK
        String actorId FK
        DateTime day
        DateTime postedAt
    }
    PaymentReversal {
        String id PK
        String paymentId FK
        String actorId FK
    }
    AuditLog {
        BigInt id PK
        String operationId
        String actorId FK
    }
    MigrationMapping {
        String sourcePath PK
        String sourceDigest PK
        String part PK
        String runId
        String reviewerId FK
    }
    User ||..o{ Session : "userId"
    User ||..o{ Account : "userId"

    User ||--o| Staff : "userId"
    Staff ||..o{ Invitation : "issuerId"
    User |o..o| Invitation : "recipientId"
    Customer ||..o{ MilkSchedule : "customerId"
    Staff |o..o{ MilkPrice : "authorId"
    Customer ||..o{ Attendance : "customerId"
    MilkPrice |o..o{ Attendance : "priceId"
    Customer ||..o{ Sale : "customerId"
    Staff |o..o{ Sale : "operatorId"
    Sale ||--o{ SaleLine : "saleId"
    AdditionalItem |o..o{ SaleLine : "itemId"
    Customer ||..o{ MonthlyBill : "customerId"
    Customer ||..o{ Payment : "customerId"
    Staff |o..o{ Payment : "cashierId"


    Customer ||..o{ RefundDue : "customerId"
    AuditLog ||..o| RefundDue : "correctionId"
    RefundDue ||--o| Refund : "dueId, amount"
    Staff ||..o{ Refund : "actorId"
    Payment ||..o{ PaymentReversal : "paymentId"
    Staff ||..o{ PaymentReversal : "actorId"
    Staff |o..o{ AuditLog : "actorId"
    Staff |o..o{ MigrationMapping : "reviewerId"
```
