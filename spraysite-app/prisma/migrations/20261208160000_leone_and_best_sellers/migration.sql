-- AlterTable
ALTER TABLE "Product" ADD COLUMN "bestSeller" BOOLEAN NOT NULL DEFAULT false;

-- Every shop shows the new Sierra Leonean leone.
UPDATE "Business" SET "currency" = 'NLe';
