/*
  Warnings:

  - You are about to drop the column `editedBy` on the `MilkPrice` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `MilkPrice` table. All the data in the column will be lost.
  - You are about to alter the column `dateFrom` on the `MilkPrice` table. The data in that column could be lost. The data in that column will be cast from `String` to `DateTime`.
  - Added the required column `priceGoka` to the `MilkPrice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `priceMajah` to the `MilkPrice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `MilkPrice` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_MilkPrice" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dateFrom" DATETIME NOT NULL,
    "priceGoka" REAL NOT NULL,
    "priceMajah" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_MilkPrice" ("dateFrom", "id") SELECT "dateFrom", "id" FROM "MilkPrice";
DROP TABLE "MilkPrice";
ALTER TABLE "new_MilkPrice" RENAME TO "MilkPrice";
CREATE INDEX "MilkPrice_dateFrom_idx" ON "MilkPrice"("dateFrom");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
