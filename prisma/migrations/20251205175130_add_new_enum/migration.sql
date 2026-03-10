/*
  Warnings:

  - A unique constraint covering the columns `[volunteerId,projectId,date]` on the table `attendance` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `status` on the `attendance` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'EXCUSED');

-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "status",
ADD COLUMN     "status" "AttendanceStatus" NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "attendance_volunteerId_projectId_date_key" ON "attendance"("volunteerId", "projectId", "date");
