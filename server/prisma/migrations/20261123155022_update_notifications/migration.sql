/*
  Warnings:

  - Added the required column `recipient_id` to the `notifications` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationType" ADD VALUE 'ACCOUNT_CREATED';
ALTER TYPE "NotificationType" ADD VALUE 'REOPEN_REQUESTED';
ALTER TYPE "NotificationType" ADD VALUE 'GOALS_READY_FOR_VERIFICATION';
ALTER TYPE "NotificationType" ADD VALUE 'SELF_ASSESSMENT_DEADLINE_PASSED';

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_review_id_fkey";

-- AlterTable
ALTER TABLE "notifications" ADD COLUMN     "recipient_id" TEXT NOT NULL,
ALTER COLUMN "review_id" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "notifications_recipient_id_idx" ON "notifications"("recipient_id");

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("id") ON DELETE SET NULL ON UPDATE CASCADE;
