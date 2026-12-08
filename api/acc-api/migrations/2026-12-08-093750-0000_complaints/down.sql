-- This file should undo anything in `up.sql`
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS complaint_documents;
DROP TABLE IF EXISTS complaint_ai_analyses;
DROP TYPE IF EXISTS complaint_status;
