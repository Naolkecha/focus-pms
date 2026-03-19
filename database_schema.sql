-- ============================================================
-- Focus PMS Staff Portal - Database Schema
-- ============================================================
-- Description: Complete database schema for staff-only portal
-- Version: 1.0
-- Date: 2026-03-16
-- ============================================================

-- Create database
CREATE DATABASE IF NOT EXISTS focus_pms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE focus_pms;

-- ============================================================
-- Table: users
-- Description: Staff member accounts and authentication
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY COMMENT 'UUID primary key',
  email VARCHAR(255) NOT NULL UNIQUE COMMENT 'Unique email for authentication',
  password VARCHAR(255) NOT NULL COMMENT 'Bcrypt hashed password',
  first_name VARCHAR(50) NOT NULL COMMENT 'Staff first name',
  last_name VARCHAR(50) NOT NULL COMMENT 'Staff last name',
  role ENUM('admin', 'manager', 'staff', 'volunteer', 'partner') NOT NULL DEFAULT 'staff' COMMENT 'User role (staff-only in this portal)',
  is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Account active status',
  last_login_at DATETIME NULL COMMENT 'Last successful login timestamp',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation time',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record last update time',
  
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Staff member accounts and authentication';

-- ============================================================
-- Table: partners
-- Description: Ministry partners (donors) managed by staff
-- ============================================================

CREATE TABLE IF NOT EXISTS partners (
  id CHAR(36) PRIMARY KEY COMMENT 'UUID primary key',
  type ENUM('individual', 'organization', 'church', 'corporate') NOT NULL DEFAULT 'individual' COMMENT 'Partner type',
  first_name VARCHAR(50) NULL COMMENT 'First name (for individuals)',
  last_name VARCHAR(50) NULL COMMENT 'Last name (for individuals)',
  organization_name VARCHAR(100) NULL COMMENT 'Organization name (for non-individuals)',
  email VARCHAR(255) NULL COMMENT 'Contact email',
  phone VARCHAR(20) NULL COMMENT 'Contact phone',
  address VARCHAR(500) NULL COMMENT 'Street address',
  city VARCHAR(50) NULL COMMENT 'City',
  state VARCHAR(50) NULL COMMENT 'State/Province',
  zip_code VARCHAR(20) NULL COMMENT 'Postal code',
  country VARCHAR(50) NOT NULL DEFAULT 'Ethiopia' COMMENT 'Country',
  relationship_owner_id CHAR(36) NOT NULL COMMENT 'Staff member who manages this partner',
  interests JSON NULL COMMENT 'Array of partner interests/ministry areas',
  notes TEXT NULL COMMENT 'Free-form notes about partner',
  is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Active status',
  total_donated DECIMAL(10, 2) NOT NULL DEFAULT 0.00 COMMENT 'Sum of all completed donations',
  last_donation_at DATETIME NULL COMMENT 'Most recent donation timestamp',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation time',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record last update time',
  
  FOREIGN KEY (relationship_owner_id) REFERENCES users(id) ON DELETE CASCADE,
  
  INDEX idx_relationship_owner (relationship_owner_id),
  INDEX idx_type (type),
  INDEX idx_is_active (is_active),
  INDEX idx_email (email),
  INDEX idx_total_donated (total_donated),
  INDEX idx_last_donation_at (last_donation_at),
  INDEX idx_created_at (created_at),
  INDEX idx_composite_owner_active (relationship_owner_id, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Ministry partners (donors) managed by staff members';

-- ============================================================
-- Table: donations
-- Description: Donation records from partners to staff
-- ============================================================

CREATE TABLE IF NOT EXISTS donations (
  id CHAR(36) PRIMARY KEY COMMENT 'UUID primary key',
  partner_id CHAR(36) NOT NULL COMMENT 'Partner who made the donation',
  donated_for_staff_id CHAR(36) NOT NULL COMMENT 'Staff member receiving the support',
  amount DECIMAL(10, 2) NOT NULL COMMENT 'Donation amount',
  currency VARCHAR(3) NOT NULL DEFAULT 'ETB' COMMENT 'Currency code (Ethiopian Birr)',
  payment_method ENUM('cash', 'check', 'credit_card', 'bank_transfer', 'mobile_money', 'online', 'other') NOT NULL DEFAULT 'bank_transfer' COMMENT 'Payment method',
  payment_reference VARCHAR(100) NULL COMMENT 'Transaction reference/check number',
  status ENUM('pending', 'completed', 'failed', 'refunded') NOT NULL DEFAULT 'pending' COMMENT 'Verification status',
  donation_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Date donation was received',
  notes TEXT NULL COMMENT 'Additional notes',
  receipt_file_path VARCHAR(500) NULL COMMENT 'Server path to receipt file',
  receipt_file_name VARCHAR(255) NULL COMMENT 'Original receipt filename',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation time',
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record last update time',
  
  FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
  FOREIGN KEY (donated_for_staff_id) REFERENCES users(id) ON DELETE CASCADE,
  
  INDEX idx_partner (partner_id),
  INDEX idx_staff (donated_for_staff_id),
  INDEX idx_status (status),
  INDEX idx_donation_date (donation_date),
  INDEX idx_payment_method (payment_method),
  INDEX idx_created_at (created_at),
  INDEX idx_composite_staff_status (donated_for_staff_id, status),
  INDEX idx_composite_staff_date (donated_for_staff_id, donation_date),
  INDEX idx_composite_partner_date (partner_id, donation_date),
  
  CONSTRAINT chk_amount_positive CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Donation records from partners to staff members';

-- ============================================================
-- Views for Common Queries
-- ============================================================

-- View: Staff Dashboard Summary
CREATE OR REPLACE VIEW v_staff_dashboard_summary AS
SELECT 
  u.id as staff_id,
  u.first_name,
  u.last_name,
  u.email,
  COUNT(DISTINCT p.id) as total_partners,
  COUNT(DISTINCT CASE WHEN p.is_active = TRUE THEN p.id END) as active_partners,
  COUNT(d.id) as total_donations,
  COUNT(CASE WHEN d.status = 'completed' THEN 1 END) as completed_donations,
  COUNT(CASE WHEN d.status = 'pending' THEN 1 END) as pending_donations,
  COALESCE(SUM(CASE WHEN d.status = 'completed' THEN d.amount END), 0) as total_raised,
  COALESCE(SUM(CASE WHEN d.status = 'pending' THEN d.amount END), 0) as pending_amount,
  MAX(d.donation_date) as last_donation_date
FROM users u
LEFT JOIN partners p ON u.id = p.relationship_owner_id
LEFT JOIN donations d ON u.id = d.donated_for_staff_id
WHERE u.role = 'staff' AND u.is_active = TRUE
GROUP BY u.id, u.first_name, u.last_name, u.email;

-- View: Partner Summary
CREATE OR REPLACE VIEW v_partner_summary AS
SELECT 
  p.id,
  p.type,
  p.first_name,
  p.last_name,
  p.organization_name,
  p.email,
  p.phone,
  p.relationship_owner_id,
  p.is_active,
  p.total_donated,
  p.last_donation_at,
  COUNT(d.id) as donation_count,
  COUNT(CASE WHEN d.status = 'completed' THEN 1 END) as completed_count,
  COUNT(CASE WHEN d.status = 'pending' THEN 1 END) as pending_count,
  CONCAT(u.first_name, ' ', u.last_name) as staff_name
FROM partners p
LEFT JOIN donations d ON p.id = d.partner_id
LEFT JOIN users u ON p.relationship_owner_id = u.id
GROUP BY p.id, p.type, p.first_name, p.last_name, p.organization_name, 
         p.email, p.phone, p.relationship_owner_id, p.is_active, 
         p.total_donated, p.last_donation_at, u.first_name, u.last_name;

-- ============================================================
-- Stored Procedures
-- ============================================================

DELIMITER //

-- Procedure: Update Partner Totals
-- Called after donation status changes
CREATE PROCEDURE sp_update_partner_totals(IN p_partner_id CHAR(36))
BEGIN
  UPDATE partners
  SET 
    total_donated = (
      SELECT COALESCE(SUM(amount), 0)
      FROM donations
      WHERE partner_id = p_partner_id AND status = 'completed'
    ),
    last_donation_at = (
      SELECT MAX(donation_date)
      FROM donations
      WHERE partner_id = p_partner_id AND status = 'completed'
    )
  WHERE id = p_partner_id;
END//

-- Procedure: Get Staff Dashboard Stats
CREATE PROCEDURE sp_get_staff_dashboard(IN p_staff_id CHAR(36))
BEGIN
  -- Total raised
  SELECT 
    COALESCE(SUM(CASE WHEN status = 'completed' THEN amount END), 0) as total_raised,
    COUNT(DISTINCT CASE WHEN status = 'completed' THEN partner_id END) as donor_count,
    COUNT(*) as total_donations,
    COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_count,
    COALESCE(SUM(CASE WHEN status = 'completed' THEN amount END), 0) as completed_amount,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count,
    COALESCE(SUM(CASE WHEN status = 'pending' THEN amount END), 0) as pending_amount,
    COALESCE(SUM(CASE WHEN status = 'completed' AND donation_date >= DATE_FORMAT(NOW(), '%Y-%m-01') THEN amount END), 0) as this_month
  FROM donations
  WHERE donated_for_staff_id = p_staff_id;
  
  -- Recent donations
  SELECT d.*, p.first_name, p.last_name, p.organization_name
  FROM donations d
  LEFT JOIN partners p ON d.partner_id = p.id
  WHERE d.donated_for_staff_id = p_staff_id
  ORDER BY d.donation_date DESC
  LIMIT 3;
  
  -- Top partners
  SELECT *
  FROM partners
  WHERE relationship_owner_id = p_staff_id AND total_donated > 0
  ORDER BY total_donated DESC
  LIMIT 5;
END//

DELIMITER ;

-- ============================================================
-- Triggers
-- ============================================================

DELIMITER //

-- Trigger: Update partner totals after donation insert
CREATE TRIGGER trg_after_donation_insert
AFTER INSERT ON donations
FOR EACH ROW
BEGIN
  IF NEW.status = 'completed' THEN
    CALL sp_update_partner_totals(NEW.partner_id);
  END IF;
END//

-- Trigger: Update partner totals after donation update
CREATE TRIGGER trg_after_donation_update
AFTER UPDATE ON donations
FOR EACH ROW
BEGIN
  IF OLD.status != NEW.status OR OLD.amount != NEW.amount THEN
    CALL sp_update_partner_totals(NEW.partner_id);
  END IF;
END//

-- Trigger: Update partner totals after donation delete
CREATE TRIGGER trg_after_donation_delete
AFTER DELETE ON donations
FOR EACH ROW
BEGIN
  CALL sp_update_partner_totals(OLD.partner_id);
END//

DELIMITER ;

-- ============================================================
-- Sample Data (for testing)
-- ============================================================

-- Insert test staff user
INSERT INTO users (id, email, password, first_name, last_name, role, is_active, created_at, updated_at)
VALUES (
  '9e826333-8106-4d6a-b7a2-d8608de98a6a',
  'naolkecha23@gmail.com',
  '$2a$10$YourBcryptHashedPasswordHere',
  'Naol',
  'Kecha',
  'staff',
  TRUE,
  NOW(),
  NOW()
) ON DUPLICATE KEY UPDATE email = email;

-- Insert sample partners
INSERT INTO partners (id, type, first_name, last_name, email, phone, country, relationship_owner_id, is_active, total_donated, created_at, updated_at)
VALUES 
  (UUID(), 'individual', 'John', 'Smith', 'john.smith@example.com', '+251911111111', 'Ethiopia', '9e826333-8106-4d6a-b7a2-d8608de98a6a', TRUE, 0, NOW(), NOW()),
  (UUID(), 'individual', 'Sarah', 'Johnson', 'sarah.j@example.com', '+251922222222', 'Ethiopia', '9e826333-8106-4d6a-b7a2-d8608de98a6a', TRUE, 0, NOW(), NOW()),
  (UUID(), 'church', NULL, NULL, 'info@gracechurch.org', '+251933333333', 'Ethiopia', '9e826333-8106-4d6a-b7a2-d8608de98a6a', TRUE, 0, NOW(), NOW()),
  (UUID(), 'organization', NULL, NULL, 'contact@faithorg.org', '+251944444444', 'Ethiopia', '9e826333-8106-4d6a-b7a2-d8608de98a6a', TRUE, 0, NOW(), NOW());

-- Note: Sample donations can be added after partners are created
-- Use the partner IDs from the above inserts

-- ============================================================
-- Utility Queries
-- ============================================================

-- Check table sizes
SELECT 
  table_name,
  table_rows,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb,
  ROUND((data_length / 1024 / 1024), 2) AS data_mb,
  ROUND((index_length / 1024 / 1024), 2) AS index_mb
FROM information_schema.TABLES
WHERE table_schema = 'focus_pms'
ORDER BY (data_length + index_length) DESC;

-- Verify foreign key integrity
SELECT 
  'partners_without_owner' as issue,
  COUNT(*) as count
FROM partners 
WHERE relationship_owner_id NOT IN (SELECT id FROM users)
UNION ALL
SELECT 
  'donations_without_partner' as issue,
  COUNT(*) as count
FROM donations 
WHERE partner_id NOT IN (SELECT id FROM partners)
UNION ALL
SELECT 
  'donations_without_staff' as issue,
  COUNT(*) as count
FROM donations 
WHERE donated_for_staff_id NOT IN (SELECT id FROM users);

-- Database statistics
SELECT 
  (SELECT COUNT(*) FROM users WHERE is_active = TRUE) as active_staff,
  (SELECT COUNT(*) FROM partners WHERE is_active = TRUE) as active_partners,
  (SELECT COUNT(*) FROM donations WHERE status = 'completed') as completed_donations,
  (SELECT COUNT(*) FROM donations WHERE status = 'pending') as pending_donations,
  (SELECT COALESCE(SUM(amount), 0) FROM donations WHERE status = 'completed') as total_raised;

-- ============================================================
-- Maintenance Queries
-- ============================================================

-- Clean up old pending donations (older than 90 days)
-- Run this periodically to clean up stale pending records
-- DELETE FROM donations 
-- WHERE status = 'pending' 
--   AND created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);

-- Find inactive partners with no donations
-- SELECT * FROM partners 
-- WHERE is_active = FALSE 
--   AND total_donated = 0 
--   AND created_at < DATE_SUB(NOW(), INTERVAL 180 DAY);

-- ============================================================
-- Backup and Restore Commands
-- ============================================================

-- Backup database
-- mysqldump -u root -p focus_pms > backup_focus_pms_$(date +%Y%m%d).sql

-- Restore database
-- mysql -u root -p focus_pms < backup_focus_pms_20260316.sql

-- Backup with compression
-- mysqldump -u root -p focus_pms | gzip > backup_focus_pms_$(date +%Y%m%d).sql.gz

-- Restore from compressed backup
-- gunzip < backup_focus_pms_20260316.sql.gz | mysql -u root -p focus_pms

-- ============================================================
-- Performance Optimization
-- ============================================================

-- Analyze tables for query optimization
ANALYZE TABLE users, partners, donations;

-- Optimize tables (defragment)
OPTIMIZE TABLE users, partners, donations;

-- Check index usage
SELECT 
  TABLE_NAME,
  INDEX_NAME,
  SEQ_IN_INDEX,
  COLUMN_NAME,
  CARDINALITY
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'focus_pms_staff'
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- ============================================================
-- End of Schema
-- ============================================================
