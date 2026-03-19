# Entity Relationship Diagram - Focus PMS Staff Portal

## Visual ER Diagram

```mermaid
erDiagram
    USERS ||--o{ PARTNERS : "owns/manages"
    USERS ||--o{ DONATIONS : "receives support"
    PARTNERS ||--o{ DONATIONS : "makes"

    USERS {
        uuid id PK "Primary Key"
        varchar email UK "Unique email"
        varchar password "Bcrypt hashed"
        varchar first_name "Staff first name"
        varchar last_name "Staff last name"
        enum role "staff only"
        boolean is_active "Account status"
        datetime last_login_at "Last login"
        datetime created_at "Created timestamp"
        datetime updated_at "Updated timestamp"
    }

    PARTNERS {
        uuid id PK "Primary Key"
        enum type "individual|organization|church|corporate"
        varchar first_name "For individuals"
        varchar last_name "For individuals"
        varchar organization_name "For organizations"
        varchar email "Contact email"
        varchar phone "Contact phone"
        varchar address "Street address"
        varchar city "City"
        varchar state "State/Province"
        varchar zip_code "Postal code"
        varchar country "Country (default: Ethiopia)"
        uuid relationship_owner_id FK "Staff who manages"
        json interests "Ministry interests"
        text notes "Partner notes"
        boolean is_active "Active status"
        decimal total_donated "Sum of completed donations"
        datetime last_donation_at "Most recent donation"
        datetime created_at "Created timestamp"
        datetime updated_at "Updated timestamp"
    }

    DONATIONS {
        uuid id PK "Primary Key"
        uuid partner_id FK "Partner who donated"
        uuid donated_for_staff_id FK "Staff receiving support"
        decimal amount "Donation amount"
        varchar currency "Currency code (ETB)"
        enum payment_method "Payment method"
        varchar payment_reference "Transaction ref"
        enum status "pending|completed|failed|refunded"
        datetime donation_date "Date received"
        text notes "Additional notes"
        varchar receipt_file_path "Receipt file path"
        varchar receipt_file_name "Receipt filename"
        datetime created_at "Created timestamp"
        datetime updated_at "Updated timestamp"
    }
```

## Detailed Relationship Descriptions

### 1. USERS → PARTNERS (One-to-Many)

**Relationship**: "owns/manages"

- **Cardinality**: 1:N (One staff member manages many partners)
- **Foreign Key**: `partners.relationship_owner_id` → `users.id`
- **Delete Rule**: CASCADE (deleting user deletes their partners)
- **Business Logic**: 
  - Each partner must be owned by exactly one staff member
  - Staff members can only view/edit their own partners
  - Partners cannot exist without an owner

**Example**:
```
Staff Member "Naol Kecha" (id: 9e826333...)
  ├── Partner: John Smith (individual)
  ├── Partner: Grace Church (church)
  └── Partner: Faith Organization (organization)
```

---

### 2. USERS → DONATIONS (One-to-Many)

**Relationship**: "receives support"

- **Cardinality**: 1:N (One staff member receives many donations)
- **Foreign Key**: `donations.donated_for_staff_id` → `users.id`
- **Delete Rule**: CASCADE (deleting user deletes donations for them)
- **Business Logic**:
  - Each donation must be designated for a specific staff member
  - Staff members can only view donations designated for them
  - This tracks MPD (Ministry Partner Development) support

**Example**:
```
Staff Member "Naol Kecha" (id: 9e826333...)
  ├── Donation: 1000 ETB from John Smith
  ├── Donation: 2500 ETB from Grace Church
  └── Donation: 500 ETB from Sarah Johnson
```

---

### 3. PARTNERS → DONATIONS (One-to-Many)

**Relationship**: "makes"

- **Cardinality**: 1:N (One partner makes many donations)
- **Foreign Key**: `donations.partner_id` → `partners.id`
- **Delete Rule**: CASCADE (deleting partner deletes their donations)
- **Business Logic**:
  - Each donation must come from a specific partner
  - Partners can make multiple donations over time
  - Donation history tracks partner engagement

**Example**:
```
Partner "John Smith" (id: abc123...)
  ├── Donation: 1000 ETB on 2026-01-15
  ├── Donation: 1000 ETB on 2026-02-15
  └── Donation: 1000 ETB on 2026-03-15
```

---

## Simplified Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                      STAFF MEMBER (USER)                      │
│  • Manages multiple partners                                  │
│  • Receives donations from partners                           │
│  • Tracks MPD (Ministry Partner Development)                  │
└───────────────────┬──────────────────┬───────────────────────┘
                    │                  │
        ┌───────────┘                  └───────────┐
        │ owns                               receives│
        │                                            │
        ▼                                            ▼
┌─────────────────┐                      ┌─────────────────┐
│    PARTNERS     │                      │   DONATIONS     │
│  • Individual   │─────makes donation──→│  • Amount       │
│  • Organization │                      │  • Status       │
│  • Church       │                      │  • Date         │
│  • Corporate    │                      │  • Receipt      │
└─────────────────┘                      └─────────────────┘
```

---

## Data Flow Diagram

### Partner Management Flow
```
┌─────────┐     creates      ┌─────────┐
│  STAFF  │─────────────────→│ PARTNER │
└─────────┘                  └─────────┘
     │                            │
     │ manages                    │
     └────────────────────────────┘
```

### Donation Recording Flow
```
┌─────────┐                  ┌──────────┐
│ PARTNER │──gives donation─→│   STAFF  │
└─────────┘                  └──────────┘
     │                            │
     │                            │ records
     ▼                            ▼
┌─────────────────────────────────────────┐
│            DONATION RECORD               │
│  • Links partner to staff                │
│  • Status: pending → completed           │
│  • Updates partner.total_donated         │
└─────────────────────────────────────────┘
```

### Dashboard Stats Calculation
```
┌──────────────────────────────────────────┐
│         DONATIONS TABLE                   │
│  • Filter by donated_for_staff_id        │
│  • Group by status                        │
│  • Aggregate amounts                      │
└──────────────┬───────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────┐
│         DASHBOARD STATS                   │
│  • Total Raised (completed)              │
│  • Donor Count (unique partners)         │
│  • This Month (date filtered)            │
│  • Pending Count & Amount                │
│  • Recent Donations (top 3)              │
│  • Top Partners (by total_donated)       │
└──────────────────────────────────────────┘
```

---

## Key Design Decisions

### 1. UUID Primary Keys
- **Why**: Better security, no sequential guessing, distributed systems friendly
- **Trade-off**: Slightly larger storage than INT, but negligible for this scale

### 2. Snake_case in Database, camelCase in Application
- **Why**: Database convention (snake_case) vs JavaScript convention (camelCase)
- **Solution**: Sequelize ORM with `underscored: true` handles automatic mapping

### 3. Soft Deletes vs Hard Deletes
- **Current**: Hard deletes with CASCADE
- **Why**: Simpler implementation, data privacy compliance
- **Alternative**: Could add `deleted_at` field for soft deletes if audit trail needed

### 4. Denormalized total_donated Field
- **Why**: Performance optimization for common queries
- **Trade-off**: Requires triggers/updates to maintain consistency
- **Benefit**: Instant access to partner totals without aggregation

### 5. Status-based Workflow
- **Pending**: Staff records donation, awaits verification
- **Completed**: Admin/manager verifies, updates partner totals
- **Failed**: Payment failed or bounced
- **Refunded**: Donation returned to partner

### 6. No Campaign/Event Tables
- **Why**: Staff-only portal focuses on MPD tracking
- **Scope**: Campaigns and events managed in main admin system
- **Benefit**: Simpler schema, faster queries, focused functionality

---

## Database Normalization

### Current Normal Form: 3NF (Third Normal Form)

**1NF (First Normal Form)**: ✅
- All columns contain atomic values
- Each column contains only one value
- Each row is unique (primary key)

**2NF (Second Normal Form)**: ✅
- Meets 1NF requirements
- All non-key attributes fully depend on primary key
- No partial dependencies

**3NF (Third Normal Form)**: ✅
- Meets 2NF requirements
- No transitive dependencies
- Exception: `total_donated` is denormalized for performance

### Denormalization Trade-offs

**Denormalized Field**: `partners.total_donated`
- **Normalized Alternative**: Calculate from donations table on each query
- **Why Denormalized**: 
  - Frequently accessed in dashboard and partner lists
  - Expensive to calculate on every request
  - Maintained via triggers for consistency
- **Consistency**: Triggers ensure automatic updates

---

## Scalability Considerations

### Current Capacity
- **Users**: Supports thousands of staff members
- **Partners**: Millions of partner records
- **Donations**: Tens of millions of donation records

### Optimization Strategies

1. **Indexing**
   - Composite indexes for common query patterns
   - Covering indexes for frequently accessed columns

2. **Partitioning** (future)
   - Partition donations by year if volume grows
   - Archive old data to separate tables

3. **Caching** (future)
   - Redis cache for dashboard stats
   - Cache invalidation on donation updates

4. **Read Replicas** (future)
   - Separate read/write databases
   - Route analytics queries to replicas

---

## Security Model

### Row-Level Security
- Staff can only access their own data
- Enforced at application layer via JWT user ID
- All queries filtered by `relationship_owner_id` or `donated_for_staff_id`

### Data Encryption
- **At Rest**: MySQL encryption (optional, configured at DB level)
- **In Transit**: TLS/SSL connections (production)
- **Passwords**: Bcrypt hashing with salt

### Audit Trail
- `created_at` and `updated_at` on all tables
- Future: Add audit_logs table for compliance

---

## Database Maintenance Schedule

### Daily
- Automated backups
- Monitor slow queries
- Check disk space

### Weekly
- Analyze table statistics
- Review index usage
- Check for orphaned records

### Monthly
- Optimize tables
- Archive old data (if applicable)
- Review and clean up test data

### Quarterly
- Full database audit
- Review and update indexes
- Performance tuning

---

## Connection Information

### Development
```
Host: localhost
Port: 3306
Database: focus_pms
User: root
Password: [from .env]
```

### Production (recommended)
```
Host: [your-db-host]
Port: 3306
Database: focus_pms_prod
User: focus_pms_app (limited privileges)
SSL: Enabled
Connection Pool: 10 max, 2 min
```

---

## Troubleshooting

### Common Issues

1. **"Unknown column 'firstName'"**
   - Cause: Sequelize using camelCase instead of snake_case
   - Fix: Ensure `underscored: true` in model config and `field: 'snake_case_name'` mappings

2. **Foreign key constraint fails**
   - Cause: Trying to insert record with non-existent foreign key
   - Fix: Ensure referenced records exist first

3. **Duplicate entry for email**
   - Cause: Email already exists in users table
   - Fix: Use unique email or update existing user

4. **Connection timeout**
   - Cause: Database not running or wrong credentials
   - Fix: Check MySQL service, verify .env credentials

---

## Quick Reference

### Table Sizes (Approximate)
- **users**: ~1 KB per record
- **partners**: ~2 KB per record
- **donations**: ~1.5 KB per record

### Common Query Patterns
1. Staff dashboard: Filter by `donated_for_staff_id`
2. Partner list: Filter by `relationship_owner_id`
3. Donation history: Join donations + partners, filter by staff
4. Top donors: Order by `total_donated DESC`

### Important Constraints
- Email must be unique across users
- Amount must be > 0 in donations
- Foreign keys must reference existing records
- Status transitions: pending → completed/failed/refunded

---

## Additional Resources

- **Sequelize Models**: `staff-portal/backend/src/models/`
- **API Documentation**: `staff-portal/API_DOCUMENTATION.md`
- **Setup Guide**: `staff-portal/GET_STARTED.md`
- **SQL Schema**: `staff-portal/database_schema.sql`

---

**Last Updated**: March 16, 2026  
**Schema Version**: 1.0  
**Database Engine**: MySQL 8.0+  
**ORM**: Sequelize 6.x with TypeScript
