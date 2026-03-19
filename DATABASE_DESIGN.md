# Database Design - Focus PMS Staff Portal

## Overview

The Focus PMS Staff Portal uses a MySQL database with three core tables to manage Ministry Partner Development (MPD) tracking for staff members. This document provides a comprehensive overview of the database schema, relationships, and design decisions.

---

## Database Schema

### 1. Users Table

Stores staff member authentication and profile information.

```sql
CREATE TABLE users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  role ENUM('admin', 'manager', 'staff', 'volunteer', 'partner') NOT NULL DEFAULT 'staff',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Fields:**
- `id`: UUID primary key
- `email`: Unique email address for authentication
- `password`: Bcrypt hashed password (10 rounds)
- `first_name`: Staff member's first name
- `last_name`: Staff member's last name
- `role`: User role (staff-only in this portal)
- `is_active`: Account status flag
- `last_login_at`: Timestamp of last successful login
- `created_at`: Record creation timestamp
- `updated_at`: Record last update timestamp

**Constraints:**
- Email must be unique and valid email format
- Password is automatically hashed before storage using bcrypt
- Role is restricted to 'staff' in this portal

---

### 2. Partners Table

Stores information about ministry partners (donors) managed by staff members.

```sql
CREATE TABLE partners (
  id CHAR(36) PRIMARY KEY,
  type ENUM('individual', 'organization', 'church', 'corporate') NOT NULL DEFAULT 'individual',
  first_name VARCHAR(50) NULL,
  last_name VARCHAR(50) NULL,
  organization_name VARCHAR(100) NULL,
  email VARCHAR(255) NULL,
  phone VARCHAR(20) NULL,
  address VARCHAR(500) NULL,
  city VARCHAR(50) NULL,
  state VARCHAR(50) NULL,
  zip_code VARCHAR(20) NULL,
  country VARCHAR(50) NOT NULL DEFAULT 'Ethiopia',
  relationship_owner_id CHAR(36) NOT NULL,
  interests JSON NULL,
  notes TEXT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  total_donated DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  last_donation_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (relationship_owner_id) REFERENCES users(id) ON DELETE CASCADE,
  
  INDEX idx_relationship_owner (relationship_owner_id),
  INDEX idx_type (type),
  INDEX idx_is_active (is_active),
  INDEX idx_email (email),
  INDEX idx_total_donated (total_donated),
  INDEX idx_last_donation_at (last_donation_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Fields:**
- `id`: UUID primary key
- `type`: Partner type (individual, organization, church, corporate)
- `first_name`: First name (for individuals)
- `last_name`: Last name (for individuals)
- `organization_name`: Organization name (for non-individuals)
- `email`: Contact email
- `phone`: Contact phone number
- `address`: Street address
- `city`: City
- `state`: State/Province
- `zip_code`: Postal code
- `country`: Country (defaults to Ethiopia)
- `relationship_owner_id`: Foreign key to staff member who manages this partner
- `interests`: JSON array of partner interests/ministry areas
- `notes`: Free-form notes about the partner
- `is_active`: Active status flag
- `total_donated`: Aggregate total of all completed donations
- `last_donation_at`: Timestamp of most recent donation
- `created_at`: Record creation timestamp
- `updated_at`: Record last update timestamp

**Business Rules:**
- Each partner is owned by exactly one staff member
- For individuals: first_name and last_name are required
- For organizations/churches/corporate: organization_name is required
- total_donated is automatically calculated from completed donations
- Deleting a staff member cascades to delete their partners

---

### 3. Donations Table

Stores donation records from partners to staff members.

```sql
CREATE TABLE donations (
  id CHAR(36) PRIMARY KEY,
  partner_id CHAR(36) NOT NULL,
  donated_for_staff_id CHAR(36) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'ETB',
  payment_method ENUM('cash', 'check', 'credit_card', 'bank_transfer', 'mobile_money', 'online', 'other') NOT NULL DEFAULT 'bank_transfer',
  payment_reference VARCHAR(100) NULL,
  status ENUM('pending', 'completed', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  donation_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes TEXT NULL,
  receipt_file_path VARCHAR(500) NULL,
  receipt_file_name VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
  FOREIGN KEY (donated_for_staff_id) REFERENCES users(id) ON DELETE CASCADE,
  
  INDEX idx_partner (partner_id),
  INDEX idx_staff (donated_for_staff_id),
  INDEX idx_status (status),
  INDEX idx_donation_date (donation_date),
  INDEX idx_payment_method (payment_method),
  INDEX idx_composite_staff_status (donated_for_staff_id, status),
  INDEX idx_composite_staff_date (donated_for_staff_id, donation_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Fields:**
- `id`: UUID primary key
- `partner_id`: Foreign key to partner who made the donation
- `donated_for_staff_id`: Foreign key to staff member receiving the support
- `amount`: Donation amount (positive decimal)
- `currency`: Currency code (defaults to ETB - Ethiopian Birr)
- `payment_method`: Method of payment
- `payment_reference`: Transaction reference/check number
- `status`: Donation verification status
- `donation_date`: Date when donation was received
- `notes`: Additional notes about the donation
- `receipt_file_path`: Server path to uploaded receipt file
- `receipt_file_name`: Original filename of receipt
- `created_at`: Record creation timestamp
- `updated_at`: Record last update timestamp

**Business Rules:**
- Amount must be greater than 0.01
- Status defaults to 'pending' when created by staff
- Staff can only create donations for themselves (donated_for_staff_id is auto-set from JWT)
- Receipt files are optional but recommended
- Deleting a partner or staff member cascades to delete their donations

---

## Entity Relationships

### ER Diagram

```
┌─────────────────┐
│     USERS       │
│  (Staff Only)   │
├─────────────────┤
│ PK: id          │
│    email        │
│    password     │
│    first_name   │
│    last_name    │
│    role         │
│    is_active    │
│    last_login_at│
└────────┬────────┘
         │
         │ 1:N (owns)
         │
         ├──────────────────────────┐
         │                          │
         ▼                          ▼
┌─────────────────┐        ┌─────────────────┐
│    PARTNERS     │        │   DONATIONS     │
├─────────────────┤        ├─────────────────┤
│ PK: id          │        │ PK: id          │
│    type         │◄───────│ FK: partner_id  │
│    first_name   │  1:N   │ FK: donated_for │
│    last_name    │        │     _staff_id   │
│    org_name     │        │    amount       │
│    email        │        │    currency     │
│    phone        │        │    payment_     │
│    address      │        │      method     │
│ FK: relationship│        │    status       │
│     _owner_id   │        │    donation_date│
│    interests    │        │    receipt_*    │
│    notes        │        │    notes        │
│    is_active    │        └─────────────────┘
│    total_donated│
│    last_donation│
│      _at        │
└─────────────────┘
```

### Relationship Details

1. **User → Partners (1:N)**
   - One staff member can manage many partners
   - `partners.relationship_owner_id` → `users.id`
   - Cascade delete: Deleting a user deletes their partners

2. **User → Donations (1:N)**
   - One staff member can receive many donations
   - `donations.donated_for_staff_id` → `users.id`
   - Cascade delete: Deleting a user deletes donations for them

3. **Partner → Donations (1:N)**
   - One partner can make many donations
   - `donations.partner_id` → `partners.id`
   - Cascade delete: Deleting a partner deletes their donations

---

## Indexes and Performance

### Primary Indexes
- All tables use UUID primary keys for better distribution and security

### Foreign Key Indexes
- `partners.relationship_owner_id` - Fast lookup of staff's partners
- `donations.partner_id` - Fast lookup of partner's donations
- `donations.donated_for_staff_id` - Fast lookup of staff's donations

### Query Optimization Indexes
- `users.email` - Fast authentication lookups
- `users.role` - Role-based filtering
- `partners.is_active` - Active partner filtering
- `partners.total_donated` - Top donors queries
- `donations.status` - Status-based filtering
- `donations.donation_date` - Date range queries

### Composite Indexes
- `(donated_for_staff_id, status)` - Staff dashboard stats
- `(donated_for_staff_id, donation_date)` - Recent donations for staff

---

## Data Types and Constraints

### UUID Format
- All IDs use UUID v4 format (36 characters with hyphens)
- Example: `9e826333-8106-4d6a-b7a2-d8608de98a6a`

### ENUM Types
- **User Role**: admin, manager, staff, volunteer, partner
- **Partner Type**: individual, organization, church, corporate
- **Payment Method**: cash, check, credit_card, bank_transfer, mobile_money, online, other
- **Donation Status**: pending, completed, failed, refunded

### Decimal Precision
- All monetary amounts use DECIMAL(10, 2)
- Supports up to 99,999,999.99 (100 million - 0.01)
- Currency: Ethiopian Birr (ETB)

### Text Fields
- Short text: VARCHAR with specific lengths
- Long text: TEXT for notes and descriptions
- JSON: For structured arrays (interests)

---

## Naming Conventions

### Column Naming
- **Database**: snake_case (e.g., `first_name`, `donated_for_staff_id`)
- **TypeScript/JavaScript**: camelCase (e.g., `firstName`, `donatedForStaffId`)
- Sequelize automatically maps between conventions with `underscored: true`

### Table Naming
- Plural lowercase (e.g., `users`, `partners`, `donations`)

---

## Security Considerations

### Password Security
- Passwords hashed using bcrypt with 10 rounds
- Never stored or transmitted in plain text
- Automatic hashing via Sequelize hooks

### Access Control
- Staff can only access their own partners and donations
- All queries filtered by `relationshipOwnerId` or `donatedForStaffId`
- JWT tokens contain user ID for automatic filtering

### Data Integrity
- Foreign key constraints enforce referential integrity
- Cascade deletes prevent orphaned records
- NOT NULL constraints on critical fields

---

## Sample Queries

### Get Staff's Dashboard Stats

```sql
-- Total raised (completed donations)
SELECT SUM(amount) as total_raised
FROM donations
WHERE donated_for_staff_id = ? AND status = 'completed';

-- Unique donor count
SELECT COUNT(DISTINCT partner_id) as donor_count
FROM donations
WHERE donated_for_staff_id = ? AND status = 'completed';

-- This month's donations
SELECT SUM(amount) as this_month
FROM donations
WHERE donated_for_staff_id = ?
  AND status = 'completed'
  AND donation_date >= DATE_FORMAT(NOW(), '%Y-%m-01');

-- Recent donations with partner info
SELECT d.*, p.first_name, p.last_name, p.organization_name
FROM donations d
LEFT JOIN partners p ON d.partner_id = p.id
WHERE d.donated_for_staff_id = ?
ORDER BY d.donation_date DESC
LIMIT 3;

-- Top partners by total donated
SELECT *
FROM partners
WHERE relationship_owner_id = ?
  AND total_donated > 0
ORDER BY total_donated DESC
LIMIT 5;
```

### Get Staff's Partners

```sql
SELECT *
FROM partners
WHERE relationship_owner_id = ?
  AND is_active = TRUE
ORDER BY created_at DESC;
```

### Get Staff's Donations

```sql
SELECT d.*, p.first_name, p.last_name, p.organization_name, p.email
FROM donations d
LEFT JOIN partners p ON d.partner_id = p.id
WHERE d.donated_for_staff_id = ?
ORDER BY d.donation_date DESC;
```

### Create New Donation (Staff)

```sql
INSERT INTO donations (
  id, partner_id, donated_for_staff_id, amount, currency,
  payment_method, payment_reference, status, donation_date,
  notes, receipt_file_path, receipt_file_name
) VALUES (
  UUID(), ?, ?, ?, 'ETB',
  ?, ?, 'pending', ?,
  ?, ?, ?
);
```

---

## Data Flow

### 1. Staff Registration/Login
```
User → Authentication → JWT Token → Access to Portal
```

### 2. Partner Management
```
Staff creates Partner → Stored with relationship_owner_id = staff.id
Staff views Partners → Filtered by relationship_owner_id
```

### 3. Donation Recording
```
Staff selects Partner → Creates Donation → Auto-set donated_for_staff_id from JWT
Donation saved with status='pending' → Admin verifies → Status updated to 'completed'
Partner.total_donated updated → Partner.last_donation_at updated
```

### 4. Dashboard Stats Calculation
```
Query all donations for staff → Filter by status
Calculate totals, counts, date ranges → Return aggregated stats
```

---

## Aggregation and Calculated Fields

### Partners.total_donated
- Automatically updated when donations are verified
- Represents sum of all completed donations from this partner
- Used for "Top Partners" ranking

### Partners.last_donation_at
- Updated to most recent donation date
- Used for partner engagement tracking

### Dashboard Statistics
- Calculated in real-time from donations table
- No denormalized stats tables (keeps data consistent)
- Efficient with proper indexes

---

## File Storage

### Receipt Files
- Stored in `staff-portal/backend/uploads/receipts/`
- Filename format: `{uuid}-{original-filename}`
- Path stored in `donations.receipt_file_path`
- Original name stored in `donations.receipt_file_name`
- Served via Express static middleware at `/uploads/receipts/`

---

## Migration Strategy

### From Existing Database
If migrating from the main Focus PMS database:

```sql
-- Copy staff users
INSERT INTO focus_pms.users
SELECT id, email, password, first_name, last_name, role, is_active, last_login_at, created_at, updated_at
FROM main_pms.users
WHERE role = 'staff';

-- Copy partners owned by staff
INSERT INTO focus_pms.partners
SELECT p.*
FROM main_pms.partners p
INNER JOIN main_pms.users u ON p.relationship_owner_id = u.id
WHERE u.role = 'staff';

-- Copy donations for staff
INSERT INTO focus_pms.donations
SELECT d.*
FROM main_pms.donations d
INNER JOIN main_pms.users u ON d.donated_for_staff_id = u.id
WHERE u.role = 'staff';
```

---

## Backup and Maintenance

### Recommended Backup Strategy
```bash
# Daily full backup
mysqldump -u root -p focus_pms > backup_$(date +%Y%m%d).sql

# Weekly backup with compression
mysqldump -u root -p focus_pms | gzip > backup_$(date +%Y%m%d).sql.gz
```

### Maintenance Queries

```sql
-- Check database size
SELECT 
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
FROM information_schema.TABLES
WHERE table_schema = 'focus_pms'
ORDER BY (data_length + index_length) DESC;

-- Orphaned records check (should return 0)
SELECT COUNT(*) FROM partners WHERE relationship_owner_id NOT IN (SELECT id FROM users);
SELECT COUNT(*) FROM donations WHERE partner_id NOT IN (SELECT id FROM partners);
SELECT COUNT(*) FROM donations WHERE donated_for_staff_id NOT IN (SELECT id FROM users);

-- Inactive partners with no donations
SELECT * FROM partners 
WHERE is_active = FALSE 
  AND total_donated = 0 
  AND created_at < DATE_SUB(NOW(), INTERVAL 6 MONTH);
```

---

## Performance Considerations

### Query Optimization
1. All foreign keys are indexed
2. Composite indexes for common query patterns
3. Date-based queries use indexed columns
4. Aggregations use indexed status fields

### Scalability
- Current schema supports millions of records
- Partitioning by date possible for donations table if needed
- Archive strategy: Move old donations to archive table after 2+ years

### Connection Pooling
```javascript
// Sequelize connection pool configuration
{
  max: 10,        // Maximum connections
  min: 2,         // Minimum connections
  acquire: 30000, // Max time to get connection
  idle: 10000     // Max idle time before release
}
```

---

## Data Validation

### Application-Level (Sequelize)
- Email format validation
- Amount minimum value (0.01)
- Required field validation
- Enum value validation

### Database-Level
- NOT NULL constraints
- FOREIGN KEY constraints
- UNIQUE constraints
- DEFAULT values
- CHECK constraints (via ENUM)

---

## Test Data

### Create Test Staff User

```sql
INSERT INTO users (
  id, email, password, first_name, last_name, role, is_active, created_at, updated_at
) VALUES (
  '9e826333-8106-4d6a-b7a2-d8608de98a6a',
  'naolkecha23@gmail.com',
  '$2a$10$YourHashedPasswordHere',
  'Naol',
  'Kecha',
  'staff',
  TRUE,
  NOW(),
  NOW()
);
```

### Create Test Partner

```sql
INSERT INTO partners (
  id, type, first_name, last_name, email, phone, country,
  relationship_owner_id, is_active, total_donated, created_at, updated_at
) VALUES (
  UUID(),
  'individual',
  'John',
  'Doe',
  'john.doe@example.com',
  '+251911234567',
  'Ethiopia',
  '9e826333-8106-4d6a-b7a2-d8608de98a6a',
  TRUE,
  5000.00,
  NOW(),
  NOW()
);
```

### Create Test Donation

```sql
INSERT INTO donations (
  id, partner_id, donated_for_staff_id, amount, currency,
  payment_method, status, donation_date, notes, created_at, updated_at
) VALUES (
  UUID(),
  'partner-uuid-here',
  '9e826333-8106-4d6a-b7a2-d8608de98a6a',
  1000.00,
  'ETB',
  'bank_transfer',
  'completed',
  NOW(),
  'Monthly support donation',
  NOW(),
  NOW()
);
```

---

## Database Configuration

### Connection Settings

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=focus_pms
DB_USER=root
DB_PASSWORD=your_password
DB_DIALECT=mysql
```

### Character Set
- **Database**: utf8mb4
- **Collation**: utf8mb4_unicode_ci
- Supports full Unicode including emojis

### Time Zone
- Server: UTC
- Application converts to local time for display
- All timestamps stored in UTC

---

## Future Enhancements

### Potential Schema Extensions

1. **Audit Log Table**
```sql
CREATE TABLE audit_logs (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  action VARCHAR(50) NOT NULL,
  table_name VARCHAR(50) NOT NULL,
  record_id CHAR(36) NOT NULL,
  old_values JSON NULL,
  new_values JSON NULL,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

2. **Donation Comments/Notes**
```sql
CREATE TABLE donation_comments (
  id CHAR(36) PRIMARY KEY,
  donation_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  comment TEXT NOT NULL,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

3. **Partner Communication Log**
```sql
CREATE TABLE partner_communications (
  id CHAR(36) PRIMARY KEY,
  partner_id CHAR(36) NOT NULL,
  staff_id CHAR(36) NOT NULL,
  type ENUM('email', 'phone', 'meeting', 'letter') NOT NULL,
  subject VARCHAR(200) NULL,
  notes TEXT NULL,
  communication_date DATETIME NOT NULL,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
  FOREIGN KEY (staff_id) REFERENCES users(id)
);
```

---

## Database Setup Script

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS focus_pms_staff
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE focus_pms_staff;

-- Create tables (in order to respect foreign key constraints)
-- 1. Users table (no dependencies)
-- 2. Partners table (depends on users)
-- 3. Donations table (depends on users and partners)

-- See full CREATE TABLE statements above

-- Create initial admin/staff user
INSERT INTO users (id, email, password, first_name, last_name, role, is_active)
VALUES (
  UUID(),
  'admin@focusministry.org',
  '$2a$10$hashed_password_here',
  'Admin',
  'User',
  'staff',
  TRUE
);
```

---

## Monitoring and Analytics

### Key Metrics to Track

1. **System Health**
   - Total active users
   - Total active partners
   - Total donations (by status)
   - Average donation amount

2. **Staff Performance**
   - Partners per staff member
   - Donations per staff member
   - Average partner engagement

3. **Financial Metrics**
   - Total raised (all staff)
   - Monthly trends
   - Payment method distribution
   - Pending vs completed ratio

### Sample Analytics Queries

```sql
-- Staff with most partners
SELECT 
  u.first_name, u.last_name, u.email,
  COUNT(p.id) as partner_count,
  SUM(p.total_donated) as total_raised
FROM users u
LEFT JOIN partners p ON u.id = p.relationship_owner_id
WHERE u.role = 'staff' AND u.is_active = TRUE
GROUP BY u.id
ORDER BY total_raised DESC;

-- Monthly donation trends
SELECT 
  DATE_FORMAT(donation_date, '%Y-%m') as month,
  COUNT(*) as donation_count,
  SUM(amount) as total_amount,
  AVG(amount) as avg_amount
FROM donations
WHERE status = 'completed'
GROUP BY DATE_FORMAT(donation_date, '%Y-%m')
ORDER BY month DESC
LIMIT 12;

-- Payment method distribution
SELECT 
  payment_method,
  COUNT(*) as count,
  SUM(amount) as total_amount,
  ROUND(SUM(amount) / (SELECT SUM(amount) FROM donations WHERE status = 'completed') * 100, 2) as percentage
FROM donations
WHERE status = 'completed'
GROUP BY payment_method
ORDER BY total_amount DESC;
```

---

## Conclusion

This database design provides a solid foundation for the Focus PMS Staff Portal, with:
- Clear separation of concerns (users, partners, donations)
- Strong referential integrity through foreign keys
- Optimized queries through strategic indexing
- Scalable architecture for growth
- Security-first approach to data access

The schema supports the core MPD (Ministry Partner Development) workflow while maintaining simplicity and performance.
