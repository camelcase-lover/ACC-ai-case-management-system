-- This file should undo anything in `up.sql`
ALTER TABLE otps
DROP COLUMN IF EXISTS used;
