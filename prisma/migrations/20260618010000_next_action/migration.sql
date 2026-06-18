-- AlterTable: add next action fields to Prospect
ALTER TABLE "Prospect" ADD COLUMN "nextAction" TEXT;
ALTER TABLE "Prospect" ADD COLUMN "nextActionDate" DATETIME;

-- CreateIndex
CREATE INDEX "Prospect_nextActionDate_idx" ON "Prospect"("nextActionDate");
