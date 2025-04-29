-- First add the avatarUrl column if it doesn't exist
ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "avatarUrl" TEXT;

-- Then update existing projects with null avatarUrl to use a default one
UPDATE "Project"
SET "avatarUrl" = 'https://api.dicebear.com/7.x/shapes/svg?seed=' || "name"
WHERE "avatarUrl" IS NULL; 