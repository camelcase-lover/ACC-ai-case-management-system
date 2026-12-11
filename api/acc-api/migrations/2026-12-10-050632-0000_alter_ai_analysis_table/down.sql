-- This file should undo anything in `up.sql`
ALTER TABLE complaint_ai_analyses
ALTER COLUMN results DROP NOT NULL;
