-- Your SQL goes here
ALTER TABLE complaint_ai_analyses
ADD CONSTRAINT unique_complaint_ai_task
UNIQUE (complaint_id, task_type);
