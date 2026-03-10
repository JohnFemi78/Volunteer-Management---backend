/*
  Warnings:

  - A unique constraint covering the columns `[volunteerId,projectId]` on the table `volunteerProjects` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "volunteerProjects_volunteerId_projectId_key" ON "volunteerProjects"("volunteerId", "projectId");
