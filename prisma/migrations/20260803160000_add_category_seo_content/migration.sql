-- CreateTable
CREATE TABLE "CategoryContent" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "introText" TEXT,
    "buyingGuideTitle" TEXT,
    "buyingGuide" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CategoryContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CategoryFAQ" (
    "id" TEXT NOT NULL,
    "categoryContentId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CategoryFAQ_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CategoryContent_categoryId_key" ON "CategoryContent"("categoryId");

-- CreateIndex
CREATE INDEX "CategoryContent_categoryId_idx" ON "CategoryContent"("categoryId");

-- CreateIndex
CREATE INDEX "CategoryFAQ_categoryContentId_order_idx" ON "CategoryFAQ"("categoryContentId", "order");

-- AddForeignKey
ALTER TABLE "CategoryContent" ADD CONSTRAINT "CategoryContent_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CategoryFAQ" ADD CONSTRAINT "CategoryFAQ_categoryContentId_fkey" FOREIGN KEY ("categoryContentId") REFERENCES "CategoryContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
