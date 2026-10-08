-- CreateTable
CREATE TABLE "article_read_history" (
    "user_id" TEXT NOT NULL,
    "article_id" TEXT NOT NULL,
    "last_viewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "view_count" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "article_read_history_pkey" PRIMARY KEY ("user_id","article_id")
);

-- CreateIndex
CREATE INDEX "article_read_history_user_id_last_viewed_at_idx" ON "article_read_history"("user_id", "last_viewed_at" DESC);

-- AddForeignKey
ALTER TABLE "article_read_history" ADD CONSTRAINT "article_read_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_read_history" ADD CONSTRAINT "article_read_history_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
