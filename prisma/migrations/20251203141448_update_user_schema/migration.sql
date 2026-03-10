/*
  Warnings:

  - You are about to drop the column `firstName` on the `volunteers` table. All the data in the column will be lost.
  - You are about to drop the column `lastName` on the `volunteers` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "volunteers" DROP COLUMN "firstName",
DROP COLUMN "lastName";
