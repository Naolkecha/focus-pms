-- Quick SQL to create test staff user
-- Run this in phpMyAdmin or MySQL Workbench

USE focus_pms;

-- Create test staff user
INSERT INTO users (id, email, password, first_name, last_name, role, is_active, created_at, updated_at)
VALUES (
  UUID(),
  'staff@focus.org',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYfZRGvKe3u',
  'John',
  'Doe',
  'staff',
  1,
  NOW(),
  NOW()
)
ON DUPLICATE KEY UPDATE email = email;

-- Show the created user
SELECT 
  id, 
  email, 
  first_name, 
  last_name, 
  role, 
  is_active,
  created_at
FROM users 
WHERE email = 'staff@focus.org';

-- Login credentials:
-- Email: staff@focus.org
-- Password: staff123
