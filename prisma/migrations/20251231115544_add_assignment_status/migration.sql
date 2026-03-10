-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'SUSPENDED');

-- AlterTable
ALTER TABLE "volunteerProjects" ADD COLUMN     "status" "AssignmentStatus" NOT NULL DEFAULT 'ACTIVE';
