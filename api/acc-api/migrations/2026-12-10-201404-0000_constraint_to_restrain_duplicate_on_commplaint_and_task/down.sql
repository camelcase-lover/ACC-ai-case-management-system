-- This file should undo anything in `up.sql`
ALTER TABLE complaint_ai_analyses DROP CONSTRAINT IF EXISTS unique_complaint_ai_task;
