-- CreateTable
CREATE TABLE "article_contents" (
    "article_id" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "article_contents_pkey" PRIMARY KEY ("article_id")
);

-- Backfill from articles.content
INSERT INTO "article_contents" ("article_id", "content", "created_at", "updated_at")
SELECT "id", "content", "created_at", "updated_at"
FROM "articles";

-- DropColumn
ALTER TABLE "articles" DROP COLUMN "content";

-- AddForeignKey
ALTER TABLE "article_contents" ADD CONSTRAINT "article_contents_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
