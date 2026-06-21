/*
  Warnings:

  - A unique constraint covering the columns `[frappe_app_id]` on the table `local_users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "local_users" ADD COLUMN "academic_stage" TEXT;
ALTER TABLE "local_users" ADD COLUMN "frappe_app_id" TEXT;
ALTER TABLE "local_users" ADD COLUMN "vtc_center" TEXT;
ALTER TABLE "local_users" ADD COLUMN "vtc_course" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "local_users_frappe_app_id_key" ON "local_users"("frappe_app_id");
