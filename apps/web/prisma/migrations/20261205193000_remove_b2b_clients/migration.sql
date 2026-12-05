-- Drop tenant (B2B client) tables and client_id columns; B2C uses userId only.

ALTER TABLE "watchlist_items" DROP CONSTRAINT IF EXISTS "watchlist_items_client_id_fkey";
ALTER TABLE "watchlist_items" DROP COLUMN IF EXISTS "client_id";

ALTER TABLE "auth_tokens" DROP CONSTRAINT IF EXISTS "auth_tokens_client_id_fkey";
ALTER TABLE "auth_tokens" DROP COLUMN IF EXISTS "client_id";

ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_client_id_fkey";
DROP INDEX IF EXISTS "users_client_id_idx";
ALTER TABLE "users" DROP COLUMN IF EXISTS "client_id";

DROP TABLE IF EXISTS "client_settings";
DROP TABLE IF EXISTS "clients";