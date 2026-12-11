-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- Platform categories, including bags and shoes.
INSERT INTO "Category" ("id", "name", "sortOrder", "updatedAt")
VALUES
    (gen_random_uuid()::text, 'Perfume', 0, CURRENT_TIMESTAMP),
    (gen_random_uuid()::text, 'Body spray', 1, CURRENT_TIMESTAMP),
    (gen_random_uuid()::text, 'Bags', 2, CURRENT_TIMESTAMP),
    (gen_random_uuid()::text, 'Shoes', 3, CURRENT_TIMESTAMP);

-- Keep any category name already used by a product.
INSERT INTO "Category" ("id", "name", "sortOrder", "updatedAt")
SELECT gen_random_uuid()::text, existing."category", 100 + row_number() OVER (ORDER BY existing."category"), CURRENT_TIMESTAMP
FROM (SELECT DISTINCT "category" FROM "Product") AS existing
WHERE NOT EXISTS (
    SELECT 1 FROM "Category" WHERE "Category"."name" = existing."category"
);

-- AlterTable
ALTER TABLE "Product" ADD COLUMN "categoryId" TEXT;

UPDATE "Product" AS product
SET "categoryId" = category."id"
FROM "Category" AS category
WHERE category."name" = product."category";

ALTER TABLE "Product" ALTER COLUMN "categoryId" SET NOT NULL;

ALTER TABLE "Product" DROP COLUMN "category";

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");
