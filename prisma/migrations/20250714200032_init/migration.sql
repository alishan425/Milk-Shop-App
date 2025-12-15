-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Customer" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "houseNo" TEXT NOT NULL,
    "block" TEXT NOT NULL,
    "milkType" TEXT NOT NULL DEFAULT 'Majah',
    "shift" TEXT NOT NULL DEFAULT 'Morning',
    "litres" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "MilkPrice" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dateFrom" TEXT NOT NULL,
    "price" REAL NOT NULL,
    "editedBy" TEXT
);

-- CreateTable
CREATE TABLE "Attendance" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" DATETIME NOT NULL,
    "quantityLtr" REAL NOT NULL,
    "totalRs" REAL NOT NULL,
    "synced" BOOLEAN NOT NULL DEFAULT false,
    "customerId" INTEGER NOT NULL,
    CONSTRAINT "Attendance_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Billing" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "month" TEXT NOT NULL,
    "totalLitres" REAL NOT NULL,
    "totalAmountRs" REAL NOT NULL,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "customerId" INTEGER NOT NULL,
    CONSTRAINT "Billing_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_contact_key" ON "Customer"("contact");

-- CreateIndex
CREATE INDEX "Customer_block_idx" ON "Customer"("block");

-- CreateIndex
CREATE INDEX "Customer_shift_idx" ON "Customer"("shift");

-- CreateIndex
CREATE INDEX "MilkPrice_dateFrom_idx" ON "MilkPrice"("dateFrom");

-- CreateIndex
CREATE INDEX "Attendance_date_idx" ON "Attendance"("date");

-- CreateIndex
CREATE UNIQUE INDEX "Attendance_customerId_date_key" ON "Attendance"("customerId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "Billing_customerId_month_key" ON "Billing"("customerId", "month");
