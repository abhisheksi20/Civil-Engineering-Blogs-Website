-- AlterTable
ALTER TABLE "users" ADD COLUMN "product_updates_seen_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "product_updates" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "released_at" TIMESTAMP(3) NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_updates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_updates_is_published_released_at_idx" ON "product_updates"("is_published", "released_at" DESC);

-- Seed initial product updates (ids stable for reference)
INSERT INTO "product_updates" ("id", "title", "summary", "body", "released_at", "is_published", "sort_order", "created_at", "updated_at") VALUES
(
    'clpu001nestedcomments01',
    'Reply to comments',
    'Readers can reply once to top-level comments on published articles.',
    'Open an article, use Reply under a comment, and post your response. Authors and readers both see threaded replies.',
    CURRENT_TIMESTAMP - INTERVAL '4 days',
    true,
    40,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'clpu002sidebarlayout02',
    'Sidebar topics & following',
    'Browse civil engineering domains from the left sidebar and see authors you follow when signed in.',
    'Topics moved from the home feed chips into a unified sidebar. Following lists your followed authors with quick links to their profiles.',
    CURRENT_TIMESTAMP - INTERVAL '3 days',
    true,
    30,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'clpu003imageuploads003',
    'Images in the editor',
    'Upload photos in the article editor with progress feedback; images are stored on Cloudinary.',
    'Click where you want an image in the body, use the Image tool, and wait for the upload toast. Images appear in published articles at the position you chose.',
    CURRENT_TIMESTAMP - INTERVAL '2 days',
    true,
    20,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'clpu004whatnewpanel004',
    'What''s new',
    'See recent product improvements from the header—this panel is driven by our database so we can announce features clearly.',
    'Tap What''s new anytime to read release notes. Signed-in users get a badge when there are unread announcements.',
    CURRENT_TIMESTAMP - INTERVAL '1 day',
    true,
    10,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);
