# Create Test Staff User

## Quick Method

Run this SQL script in your MySQL client (phpMyAdmin, MySQL Workbench, or command line):

```sql
USE focus_pms;

-- Create test staff user
-- Email: staff@focus.org
-- Password: staff123

INSERT INTO users (id, email, password, first_name, last_name, role, is_active, created_at, updated_at)
VALUES (
  UUID(),
  'staff@focus.org',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYfZRGvKe3u',
  'John',
  'Doe',
  'staff',
  true,
  NOW(),
  NOW()
)
ON DUPLICATE KEY UPDATE email = email;

-- Verify the user was created
SELECT id, email, first_name, last_name, role, is_active 
FROM users 
WHERE email = 'staff@focus.org';
```

## Alternative: Using MySQL Command Line

If you have MySQL in your PATH:

```bash
mysql -u root -p focus_pms < setup-test-user.sql
```

## Alternative: Using phpMyAdmin

1. Open phpMyAdmin
2. Select `focus_pms` database
3. Go to SQL tab
4. Paste the SQL above
5. Click "Go"

## Verify User Created

After running the SQL, you should see:

```
+--------------------------------------+------------------+-----------+----------+-------+----------+
| id                                   | email            | firstName | lastName | role  | isActive |
+--------------------------------------+------------------+-----------+----------+-------+----------+
| <some-uuid>                          | staff@focus.org  | John      | Doe      | staff | 1        |
+--------------------------------------+------------------+-----------+----------+-------+----------+
```

## Login Credentials

Once created, you can login at http://localhost:3004 with:

- **Email**: `staff@focus.org`
- **Password**: `staff123`

---

**Note**: The password `staff123` is already hashed in the SQL above using bcrypt.
