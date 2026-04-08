-- Add college_name + grade fields (and ensure student/admin roles only)
-- Run after: mysql -u root -p greenquest_edu < config/database.sql
USE greenquest_edu;

-- Convert legacy teachers -> students (if any remain)
UPDATE users SET role = 'student' WHERE role NOT IN ('student','admin');

ALTER TABLE users MODIFY COLUMN role ENUM('student','admin') NOT NULL DEFAULT 'student';

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS college_name VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS grade VARCHAR(100) NULL;

