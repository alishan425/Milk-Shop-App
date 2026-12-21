-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "StaffRole" AS ENUM ('ADMIN', 'EMPLOYEE');

-- CreateEnum
CREATE TYPE "Shift" AS ENUM ('MORNING', 'EVENING');

-- CreateEnum
CREATE TYPE "Milk" AS ENUM ('MAJAH', 'GOKA');

-- CreateEnum
CREATE TYPE "ItemKind" AS ENUM ('WEIGHT', 'UNIT');

-- CreateEnum
CREATE TYPE "PayMethod" AS ENUM ('CASH', 'JAZZCASH', 'CARD');

-- CreateEnum
CREATE TYPE "ImportDecision" AS ENUM ('IMPORTED', 'LINKED', 'EVIDENCE', 'REVIEW');

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMPTZ(3),
    "refreshTokenExpiresAt" TIMESTAMPTZ(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Staff" (
    "userId" TEXT NOT NULL,
    "firebaseUid" TEXT,
    "role" "StaffRole" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Staff_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "Invitation" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "StaffRole" NOT NULL,
    "legacyUid" TEXT,
    "tokenDigest" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "consumedAt" TIMESTAMPTZ(3),
    "revokedAt" TIMESTAMPTZ(3),
    "issuerId" TEXT NOT NULL,
    "recipientId" TEXT,

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Customer" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "block" TEXT NOT NULL,
    "houseNo" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MilkSchedule" (
    "id" TEXT NOT NULL,
    "shift" "Shift" NOT NULL,
    "milk" "Milk" NOT NULL,
    "startsOn" DATE NOT NULL,
    "endsBefore" DATE,
    "litres" DECIMAL(12,3) NOT NULL,
    "customerId" TEXT NOT NULL,

    CONSTRAINT "MilkSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MilkPrice" (
    "id" TEXT NOT NULL,
    "effectiveOn" DATE NOT NULL,
    "revision" INTEGER NOT NULL,
    "majah" DECIMAL(18,4) NOT NULL,
    "goka" DECIMAL(18,4) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "authorId" TEXT,

    CONSTRAINT "MilkPrice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attendance" (
    "id" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "shift" "Shift" NOT NULL,
    "milk" "Milk" NOT NULL,
    "planned" DECIMAL(12,3),
    "lastPositive" DECIMAL(12,3),
    "delivered" DECIMAL(12,3) NOT NULL,
    "rate" DECIMAL(18,4),
    "charge" DECIMAL(30,7) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "customerId" TEXT NOT NULL,
    "priceId" TEXT,

    CONSTRAINT "Attendance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdditionalItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "ItemKind" NOT NULL,
    "unit" TEXT NOT NULL,
    "rate" DECIMAL(18,4) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "AdditionalItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sale" (
    "id" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "requestKey" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "customerId" TEXT NOT NULL,
    "operatorId" TEXT,

    CONSTRAINT "Sale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SaleLine" (
    "position" INTEGER NOT NULL,
    "itemName" TEXT NOT NULL,
    "kind" "ItemKind" NOT NULL,
    "unit" TEXT,
    "quantity" DECIMAL(18,6) NOT NULL,
    "rate" DECIMAL(18,4) NOT NULL,
    "charge" DECIMAL(36,10) NOT NULL,
    "saleId" TEXT NOT NULL,
    "itemId" TEXT,

    CONSTRAINT "SaleLine_pkey" PRIMARY KEY ("saleId","position")
);

-- CreateTable
CREATE TABLE "MonthlyBill" (
    "id" TEXT NOT NULL,
    "month" DATE NOT NULL,
    "finalizedAt" TIMESTAMPTZ(3),
    "customerId" TEXT NOT NULL,

    CONSTRAINT "MonthlyBill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "receiptNo" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "method" "PayMethod" NOT NULL,
    "externalRef" TEXT,
    "received" DECIMAL(18,2),
    "applied" DECIMAL(18,2) NOT NULL,
    "change" DECIMAL(18,2),
    "balanceBefore" DECIMAL(18,2),
    "balanceAfter" DECIMAL(18,2),
    "cashierLabel" TEXT,
    "day" DATE NOT NULL,
    "paidAt" TIMESTAMPTZ(3) NOT NULL,
    "receiptSnapshot" JSONB,
    "customerId" TEXT NOT NULL,
    "cashierId" TEXT,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentReversal" (
    "id" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "reason" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "postedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,

    CONSTRAINT "PaymentReversal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefundDue" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "correctionId" BIGINT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefundDue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Refund" (
    "dueId" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "reason" TEXT NOT NULL,
    "requestKey" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "postedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Refund_pkey" PRIMARY KEY ("dueId")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" BIGSERIAL NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityKey" TEXT NOT NULL,
    "operationId" TEXT NOT NULL,
    "reason" TEXT,
    "before" JSONB,
    "after" JSONB,
    "recordedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actorId" TEXT,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MigrationMapping" (
    "sourcePath" TEXT NOT NULL,
    "sourceDigest" TEXT NOT NULL,
    "part" TEXT NOT NULL,
    "archiveRef" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "targetModel" TEXT,
    "targetKey" TEXT,
    "decision" "ImportDecision" NOT NULL,
    "reason" TEXT,
    "recordedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewerId" TEXT,

    CONSTRAINT "MigrationMapping_pkey" PRIMARY KEY ("sourcePath","sourceDigest","part")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "account_providerId_accountId_key" ON "account"("providerId", "accountId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "Staff_firebaseUid_key" ON "Staff"("firebaseUid");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_tokenDigest_key" ON "Invitation"("tokenDigest");

-- CreateIndex
CREATE UNIQUE INDEX "Invitation_recipientId_key" ON "Invitation"("recipientId");

-- CreateIndex
CREATE INDEX "Invitation_email_expiresAt_idx" ON "Invitation"("email", "expiresAt");

-- CreateIndex
CREATE INDEX "Customer_contact_idx" ON "Customer"("contact");

-- CreateIndex
CREATE INDEX "Customer_block_houseNo_idx" ON "Customer"("block", "houseNo");

-- CreateIndex
CREATE INDEX "Customer_name_idx" ON "Customer"("name");

-- CreateIndex
CREATE INDEX "MilkSchedule_shift_startsOn_idx" ON "MilkSchedule"("shift", "startsOn");

-- CreateIndex
CREATE UNIQUE INDEX "MilkSchedule_customerId_shift_milk_startsOn_key" ON "MilkSchedule"("customerId", "shift", "milk", "startsOn");

-- CreateIndex
CREATE UNIQUE INDEX "MilkPrice_effectiveOn_revision_key" ON "MilkPrice"("effectiveOn", "revision");

-- CreateIndex
CREATE INDEX "Attendance_day_shift_milk_idx" ON "Attendance"("day", "shift", "milk");

-- CreateIndex
CREATE INDEX "Attendance_priceId_idx" ON "Attendance"("priceId");

-- CreateIndex
CREATE UNIQUE INDEX "Attendance_customerId_day_shift_milk_key" ON "Attendance"("customerId", "day", "shift", "milk");

-- CreateIndex
CREATE INDEX "AdditionalItem_isActive_name_idx" ON "AdditionalItem"("isActive", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Sale_requestKey_key" ON "Sale"("requestKey");

-- CreateIndex
CREATE INDEX "Sale_customerId_day_idx" ON "Sale"("customerId", "day");

-- CreateIndex
CREATE INDEX "Sale_day_idx" ON "Sale"("day");

-- CreateIndex
CREATE INDEX "SaleLine_itemId_idx" ON "SaleLine"("itemId");

-- CreateIndex
CREATE INDEX "MonthlyBill_month_finalizedAt_idx" ON "MonthlyBill"("month", "finalizedAt");

-- CreateIndex
CREATE UNIQUE INDEX "MonthlyBill_customerId_month_key" ON "MonthlyBill"("customerId", "month");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_receiptNo_key" ON "Payment"("receiptNo");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_requestKey_key" ON "Payment"("requestKey");

-- CreateIndex
CREATE INDEX "Payment_customerId_day_paidAt_idx" ON "Payment"("customerId", "day", "paidAt");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_method_externalRef_key" ON "Payment"("method", "externalRef");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentReversal_requestKey_key" ON "PaymentReversal"("requestKey");

-- CreateIndex
CREATE INDEX "PaymentReversal_paymentId_postedAt_idx" ON "PaymentReversal"("paymentId", "postedAt");

-- CreateIndex
CREATE UNIQUE INDEX "RefundDue_correctionId_key" ON "RefundDue"("correctionId");

-- CreateIndex
CREATE INDEX "RefundDue_customerId_createdAt_idx" ON "RefundDue"("customerId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RefundDue_id_amount_key" ON "RefundDue"("id", "amount");

-- CreateIndex
CREATE UNIQUE INDEX "Refund_requestKey_key" ON "Refund"("requestKey");

-- CreateIndex
CREATE INDEX "Refund_day_idx" ON "Refund"("day");

-- CreateIndex
CREATE UNIQUE INDEX "Refund_dueId_amount_key" ON "Refund"("dueId", "amount");

-- CreateIndex
CREATE INDEX "AuditLog_entity_entityKey_recordedAt_idx" ON "AuditLog"("entity", "entityKey", "recordedAt");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_recordedAt_idx" ON "AuditLog"("actorId", "recordedAt");

-- CreateIndex
CREATE UNIQUE INDEX "AuditLog_operationId_entity_entityKey_action_key" ON "AuditLog"("operationId", "entity", "entityKey", "action");

-- CreateIndex
CREATE INDEX "MigrationMapping_targetModel_targetKey_idx" ON "MigrationMapping"("targetModel", "targetKey");

-- CreateIndex
CREATE INDEX "MigrationMapping_runId_decision_idx" ON "MigrationMapping"("runId", "decision");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_issuerId_fkey" FOREIGN KEY ("issuerId") REFERENCES "Staff"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MilkSchedule" ADD CONSTRAINT "MilkSchedule_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MilkPrice" ADD CONSTRAINT "MilkPrice_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Staff"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attendance" ADD CONSTRAINT "Attendance_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attendance" ADD CONSTRAINT "Attendance_priceId_fkey" FOREIGN KEY ("priceId") REFERENCES "MilkPrice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_operatorId_fkey" FOREIGN KEY ("operatorId") REFERENCES "Staff"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SaleLine" ADD CONSTRAINT "SaleLine_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SaleLine" ADD CONSTRAINT "SaleLine_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "AdditionalItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyBill" ADD CONSTRAINT "MonthlyBill_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_cashierId_fkey" FOREIGN KEY ("cashierId") REFERENCES "Staff"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentReversal" ADD CONSTRAINT "PaymentReversal_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentReversal" ADD CONSTRAINT "PaymentReversal_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "Staff"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefundDue" ADD CONSTRAINT "RefundDue_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefundDue" ADD CONSTRAINT "RefundDue_correctionId_fkey" FOREIGN KEY ("correctionId") REFERENCES "AuditLog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_dueId_amount_fkey" FOREIGN KEY ("dueId", "amount") REFERENCES "RefundDue"("id", "amount") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "Staff"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "Staff"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MigrationMapping" ADD CONSTRAINT "MigrationMapping_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "Staff"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Phase 3D: hand-written row checks. Preserve this section on future reviews.
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_identity_check"
    CHECK (
        "id" ~ '[^[:space:]]'
        AND "name" ~ '[^[:space:]]'
    );

ALTER TABLE "MilkSchedule" ADD CONSTRAINT "MilkSchedule_litres_check"
    CHECK (
        "litres" > 0
        AND "litres" < 'NaN'::numeric
    );

ALTER TABLE "MilkSchedule" ADD CONSTRAINT "MilkSchedule_period_check"
    CHECK (
        isfinite("startsOn")
        AND ("endsBefore" IS NULL
            OR (isfinite("endsBefore") AND "endsBefore" > "startsOn"))
    );

ALTER TABLE "MilkPrice" ADD CONSTRAINT "MilkPrice_tariff_check"
    CHECK (
        "revision" > 0
        AND "majah" > 0
        AND "majah" < 'NaN'::numeric
        AND "goka" > 0
        AND "goka" < 'NaN'::numeric
        AND isfinite("effectiveOn")
    );

ALTER TABLE "Attendance" ADD CONSTRAINT "Attendance_quantity_check"
    CHECK (
        "version" > 0
        AND "delivered" >= 0
        AND "delivered" < 'NaN'::numeric
        AND ("planned" IS NULL
            OR ("planned" >= 0 AND "planned" < 'NaN'::numeric))
        AND ("lastPositive" IS NULL
            OR ("lastPositive" > 0 AND "lastPositive" < 'NaN'::numeric))
    );

ALTER TABLE "Attendance" ADD CONSTRAINT "Attendance_charge_check"
    CHECK (
        "charge" >= 0
        AND "charge" < 'NaN'::numeric
        AND ("rate" IS NULL
            OR ("rate" > 0 AND "rate" < 'NaN'::numeric))
        AND (("delivered" = 0 AND "charge" = 0)
            OR ("delivered" > 0 AND "charge" > 0 AND (("rate" IS NULL AND "priceId" IS NULL) OR ("rate" IS NOT NULL AND "charge" = "delivered" * "rate"))))
    );

ALTER TABLE "AdditionalItem" ADD CONSTRAINT "AdditionalItem_rate_check"
    CHECK (
        "rate" >= 0
        AND "rate" < 'NaN'::numeric
    );

ALTER TABLE "SaleLine" ADD CONSTRAINT "SaleLine_values_check"
    CHECK (
        "position" > 0
        AND "quantity" > 0
        AND "quantity" < 'NaN'::numeric
        AND "rate" >= 0
        AND "rate" < 'NaN'::numeric
        AND "charge" >= 0
        AND "charge" < 'NaN'::numeric
        AND ("rate" > 0
            OR "charge" = 0)
    );

ALTER TABLE "MonthlyBill" ADD CONSTRAINT "MonthlyBill_month_check"
    CHECK (
        isfinite("month")
        AND EXTRACT(DAY FROM "month") = 1
    );

ALTER TABLE "Payment" ADD CONSTRAINT "Payment_identity_check"
    CHECK (
        "receiptNo" ~ '[^[:space:]]'
        AND "requestKey" ~ '[^[:space:]]'
        AND ("externalRef" IS NULL
            OR "externalRef" ~ '[^[:space:]]')
    );

ALTER TABLE "Payment" ADD CONSTRAINT "Payment_applied_check"
    CHECK (
        "applied" > 0
        AND "applied" < 'NaN'::numeric
    );

ALTER TABLE "Payment" ADD CONSTRAINT "Payment_tender_check"
    CHECK (
        ("received" IS NULL AND "change" IS NULL)
        OR ("received" IS NOT NULL AND "change" IS NOT NULL AND "received" < 'NaN'::numeric AND "change" >= 0 AND "change" < 'NaN'::numeric AND "received" = "applied" + "change" AND ("method" = 'CASH' OR "change" = 0))
    );

ALTER TABLE "Payment" ADD CONSTRAINT "Payment_balances_check"
    CHECK (
        ("balanceBefore" IS NULL AND "balanceAfter" IS NULL)
        OR ("balanceBefore" IS NOT NULL AND "balanceAfter" IS NOT NULL AND "balanceBefore" < 'NaN'::numeric AND "balanceAfter" >= 0 AND "balanceAfter" < 'NaN'::numeric AND "balanceAfter" = "balanceBefore" - "applied" AND ("method" <> 'CASH' OR "change" IS NULL OR "change" = 0 OR "balanceAfter" = 0))
    );

ALTER TABLE "PaymentReversal" ADD CONSTRAINT "PaymentReversal_amount_check"
    CHECK (
        "amount" > 0
        AND "amount" < 'NaN'::numeric
    );

ALTER TABLE "RefundDue" ADD CONSTRAINT "RefundDue_amount_check"
    CHECK (
        "amount" > 0
        AND "amount" < 'NaN'::numeric
    );

ALTER TABLE "Refund" ADD CONSTRAINT "Refund_amount_check"
    CHECK (
        "amount" > 0
        AND "amount" < 'NaN'::numeric
    );

ALTER TABLE "PaymentReversal" ADD CONSTRAINT "PaymentReversal_evidence_check"
    CHECK (
        "reason" ~ '[^[:space:]]'
        AND "requestKey" ~ '[^[:space:]]'
    );

ALTER TABLE "Refund" ADD CONSTRAINT "Refund_evidence_check"
    CHECK (
        "reason" ~ '[^[:space:]]'
        AND "requestKey" ~ '[^[:space:]]'
    );

ALTER TABLE "Sale" ADD CONSTRAINT "Sale_request_check"
    CHECK (
        "requestKey" ~ '[^[:space:]]'
    );

ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_identity_check"
    CHECK (
        "action" ~ '[^[:space:]]'
        AND "entity" ~ '[^[:space:]]'
        AND "entityKey" ~ '[^[:space:]]'
        AND "operationId" ~ '[^[:space:]]'
    );

ALTER TABLE "Invitation" ADD CONSTRAINT "Invitation_lifecycle_check"
    CHECK (
        "expiresAt" > "createdAt"
        AND ("consumedAt" IS NULL
            OR ("consumedAt" >= "createdAt" AND "consumedAt" < "expiresAt" AND "revokedAt" IS NULL))
    );
