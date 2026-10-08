-- AlterTable
ALTER TABLE "comments" ADD COLUMN     "parent_id" TEXT,
ADD COLUMN     "root_id" TEXT,
ADD COLUMN     "depth" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "reply_count" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "comments_article_id_parent_id_created_at_idx" ON "comments"("article_id", "parent_id", "created_at");

-- CreateIndex
CREATE INDEX "comments_article_id_root_id_created_at_idx" ON "comments"("article_id", "root_id", "created_at");

-- CreateIndex
CREATE INDEX "comments_parent_id_idx" ON "comments"("parent_id");

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_root_id_fkey" FOREIGN KEY ("root_id") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
