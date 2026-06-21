/*
  Warnings:

  - A unique constraint covering the columns `[admission_number]` on the table `local_users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "local_users" ADD COLUMN "admission_number" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "local_users_admission_number_key" ON "local_users"("admission_number");
