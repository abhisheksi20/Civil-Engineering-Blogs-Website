-- Login name is required and unique. Email stays optional so it can be added later.
ALTER TABLE "users" ADD COLUMN "username" TEXT;

UPDATE "users" AS u
SET "username" = lower(u."slug")
WHERE u."username" IS NULL;

ALTER TABLE "users" ALTER COLUMN "username" SET NOT NULL;

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

ALTER TABLE "users" ALTER COLUMN "email" DROP NOT NULL;
