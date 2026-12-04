-- AlterTable
ALTER TABLE "auth_tokens" ADD COLUMN "kind" TEXT,
ADD COLUMN "family_id" TEXT;

-- CreateIndex
CREATE INDEX "auth_tokens_family_id_idx" ON "auth_tokens"("family_id");