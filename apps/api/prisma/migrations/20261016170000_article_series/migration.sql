ALTER TABLE "articles" ADD COLUMN "series_title" TEXT NOT NULL DEFAULT '';
ALTER TABLE "articles" ADD COLUMN "series_part" INTEGER;

CREATE INDEX "articles_author_id_series_title_idx" ON "articles"("author_id", "series_title");
