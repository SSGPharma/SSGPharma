-- CreateTable
CREATE TABLE "Condition" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "imageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ConditionProduct" (
    "conditionId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY ("conditionId", "productId"),
    CONSTRAINT "ConditionProduct_conditionId_fkey" FOREIGN KEY ("conditionId") REFERENCES "Condition" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ConditionProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Condition_name_key" ON "Condition"("name");
CREATE UNIQUE INDEX "Condition_slug_key" ON "Condition"("slug");
CREATE INDEX "Condition_slug_idx" ON "Condition"("slug");
CREATE INDEX "Condition_isPublished_idx" ON "Condition"("isPublished");
CREATE INDEX "Condition_sortOrder_idx" ON "Condition"("sortOrder");
CREATE UNIQUE INDEX "ConditionProduct_conditionId_productId_key" ON "ConditionProduct"("conditionId", "productId");
CREATE INDEX "ConditionProduct_conditionId_idx" ON "ConditionProduct"("conditionId");
CREATE INDEX "ConditionProduct_productId_idx" ON "ConditionProduct"("productId");
