# Focus PMS Staff Portal - API Documentation

## Base URL
```
http://localhost:4000/api
```

## Authentication

All endpoints (except `/auth/login` and `/auth/refresh`) require a JWT token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## 1. Authentication Endpoints

### 1.1 Login
**POST** `/auth/login`

Login as a staff member.

**Request Body:**
```json
{
  "email": "staff@focus.org",
  "password": "staff123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "staff@focus.org",
      "firstName": "John",
      "lastName": "Doe",
      "role": "staff"
    },
    "accessToken": "jwt-token-here",
    "refreshToken": "refresh-token-here"
  }
}
```

**Errors:**
- `404`: User not found
- `401`: Invalid credentials
- `403`: Not a staff member

---

### 1.2 Refresh Token
**POST** `/auth/refresh`

Get a new access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "refresh-token-here"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "new-jwt-token-here"
  }
}
```

---

### 1.3 Get Profile
**GET** `/auth/profile`

Get current logged-in user's profile.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "email": "staff@focus.org",
    "firstName": "John",
    "lastName": "Doe",
    "role": "staff",
    "isActive": true,
    "lastLoginAt": "2026-03-16T10:30:00.000Z",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-03-16T10:30:00.000Z"
  }
}
```

---

## 2. Partner Endpoints

### 2.1 Get All Partners
**GET** `/partners`

Get all partners owned by the logged-in staff member.

**Query Parameters:**
- `search` (optional): Search by name, email
- `type` (optional): Filter by type (individual, organization, church, corporate)
- `isActive` (optional): Filter by active status (true/false)

**Example:**
```
GET /partners?type=individual&isActive=true
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-here",
      "type": "individual",
      "firstName": "Jane",
      "lastName": "Smith",
      "organizationName": null,
      "email": "jane@example.com",
      "phone": "+251911234567",
      "address": "123 Main St",
      "city": "Addis Ababa",
      "state": "Addis Ababa",
      "zipCode": "1000",
      "country": "Ethiopia",
      "relationshipOwnerId": "staff-uuid",
      "interests": ["education", "health"],
      "notes": "Regular monthly supporter",
      "isActive": true,
      "totalDonated": "5000.00",
      "lastDonationAt": "2026-03-15T00:00:00.000Z",
      "createdAt": "2026-01-01T00:00:00.000Z",
      "updatedAt": "2026-03-15T00:00:00.000Z"
    }
  ]
}
```

---

### 2.2 Get Partner by ID
**GET** `/partners/:id`

Get a specific partner by ID (must be owned by logged-in staff).

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "type": "organization",
    "organizationName": "Tech Corp",
    "email": "contact@techcorp.com",
    "phone": "+251911234567",
    "country": "Ethiopia",
    "relationshipOwnerId": "staff-uuid",
    "isActive": true,
    "totalDonated": "15000.00",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-03-15T00:00:00.000Z"
  }
}
```

**Errors:**
- `404`: Partner not found or access denied

---

### 2.3 Create Partner
**POST** `/partners`

Create a new partner (automatically linked to logged-in staff).

**Request Body (Individual):**
```json
{
  "type": "individual",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+251911234567",
  "address": "456 Oak Ave",
  "city": "Addis Ababa",
  "state": "Addis Ababa",
  "country": "Ethiopia",
  "notes": "Met at church event"
}
```

**Request Body (Organization):**
```json
{
  "type": "organization",
  "organizationName": "ABC Foundation",
  "email": "info@abc.org",
  "phone": "+251911234567",
  "address": "789 Business Blvd",
  "city": "Addis Ababa",
  "country": "Ethiopia",
  "notes": "Corporate partner"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Partner created successfully",
  "data": {
    "id": "new-uuid",
    "type": "individual",
    "firstName": "John",
    "lastName": "Doe",
    "relationshipOwnerId": "staff-uuid",
    "isActive": true,
    "totalDonated": "0.00",
    "createdAt": "2026-03-16T10:00:00.000Z",
    "updatedAt": "2026-03-16T10:00:00.000Z"
  }
}
```

**Validation Rules:**
- `type`: Required, must be one of: individual, organization, church, corporate
- `firstName`, `lastName`: Required for type='individual'
- `organizationName`: Required for type != 'individual'
- `email`: Optional, must be valid email format
- `phone`: Optional, must be valid phone format
- `country`: Defaults to 'Ethiopia'

---

### 2.4 Update Partner
**PUT** `/partners/:id`

Update a partner (must be owned by logged-in staff).

**Request Body:**
```json
{
  "email": "newemail@example.com",
  "phone": "+251922334455",
  "notes": "Updated contact information"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Partner updated successfully",
  "data": {
    "id": "uuid-here",
    "email": "newemail@example.com",
    "phone": "+251922334455",
    "updatedAt": "2026-03-16T10:30:00.000Z"
  }
}
```

**Errors:**
- `404`: Partner not found or access denied

---

### 2.5 Deactivate Partner
**DELETE** `/partners/:id`

Deactivate a partner (soft delete).

**Response (200):**
```json
{
  "success": true,
  "message": "Partner deactivated successfully"
}
```

**Errors:**
- `404`: Partner not found or access denied

---

### 2.6 Get Partner Statistics
**GET** `/partners/stats`

Get statistics for staff's partners.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalPartners": 25,
    "activePartners": 23,
    "inactivePartners": 2
  }
}
```

---

## 3. Donation Endpoints

### 3.1 Get All Donations
**GET** `/donations`

Get all donations for the logged-in staff member.

**Query Parameters:**
- `status` (optional): Filter by status (pending, completed, failed, refunded)
- `startDate` (optional): Filter by start date (ISO format)
- `endDate` (optional): Filter by end date (ISO format)
- `limit` (optional): Limit number of results

**Example:**
```
GET /donations?status=completed&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-here",
      "partnerId": "partner-uuid",
      "donatedForStaffId": "staff-uuid",
      "amount": "1000.00",
      "currency": "ETB",
      "paymentMethod": "bank_transfer",
      "paymentReference": "FT123456789",
      "status": "completed",
      "donationDate": "2026-03-15T00:00:00.000Z",
      "notes": "Monthly support",
      "receiptFilePath": "uploads/receipts/uuid-receipt.png",
      "receiptFileName": "uuid-receipt.png",
      "receiptUrl": "/uploads/receipts/uuid-receipt.png",
      "createdAt": "2026-03-15T10:00:00.000Z",
      "updatedAt": "2026-03-15T10:00:00.000Z",
      "partner": {
        "id": "partner-uuid",
        "type": "individual",
        "firstName": "Jane",
        "lastName": "Smith",
        "organizationName": null,
        "email": "jane@example.com"
      }
    }
  ]
}
```

---

### 3.2 Get Donation by ID
**GET** `/donations/:id`

Get a specific donation (must belong to logged-in staff).

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "partnerId": "partner-uuid",
    "donatedForStaffId": "staff-uuid",
    "amount": "1000.00",
    "currency": "ETB",
    "paymentMethod": "bank_transfer",
    "paymentReference": "FT123456789",
    "status": "pending",
    "donationDate": "2026-03-16T00:00:00.000Z",
    "notes": "March support",
    "receiptFilePath": "uploads/receipts/uuid-receipt.pdf",
    "receiptFileName": "uuid-receipt.pdf",
    "receiptUrl": "/uploads/receipts/uuid-receipt.pdf",
    "partner": {
      "id": "partner-uuid",
      "type": "individual",
      "firstName": "Jane",
      "lastName": "Smith",
      "email": "jane@example.com"
    },
    "donatedForStaff": {
      "id": "staff-uuid",
      "firstName": "John",
      "lastName": "Doe",
      "email": "staff@focus.org"
    }
  }
}
```

**Errors:**
- `404`: Donation not found or access denied

---

### 3.3 Record New Donation
**POST** `/donations`

Record a new donation with optional receipt upload.

**Content-Type:** `multipart/form-data`

**Form Data:**
- `partnerId` (required): UUID of the partner
- `amount` (required): Donation amount (positive number)
- `paymentMethod` (required): One of: cash, check, credit_card, bank_transfer, mobile_money, online, other
- `paymentReference` (optional): FT number or transaction reference
- `donationDate` (optional): ISO date string (defaults to today)
- `notes` (optional): Additional notes
- `receipt` (optional): File upload (image or PDF, max 5MB)

**cURL Example:**
```bash
curl -X POST http://localhost:4000/api/donations \
  -H "Authorization: Bearer <token>" \
  -F "partnerId=partner-uuid" \
  -F "amount=1000" \
  -F "paymentMethod=bank_transfer" \
  -F "paymentReference=FT123456789" \
  -F "donationDate=2026-03-16" \
  -F "notes=Monthly support" \
  -F "receipt=@/path/to/receipt.png"
```

**JavaScript Example:**
```javascript
const formData = new FormData();
formData.append('partnerId', 'partner-uuid');
formData.append('amount', '1000');
formData.append('paymentMethod', 'bank_transfer');
formData.append('paymentReference', 'FT123456789');
formData.append('donationDate', '2026-03-16');
formData.append('notes', 'Monthly support');
formData.append('receipt', fileInput.files[0]);

const response = await fetch('http://localhost:4000/api/donations', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${accessToken}`
  },
  body: formData
});
```

**Response (201):**
```json
{
  "success": true,
  "message": "Donation recorded successfully. Awaiting verification.",
  "data": {
    "id": "new-uuid",
    "partnerId": "partner-uuid",
    "donatedForStaffId": "staff-uuid",
    "amount": "1000.00",
    "currency": "ETB",
    "paymentMethod": "bank_transfer",
    "status": "pending",
    "receiptUrl": "/uploads/receipts/uuid-receipt.png"
  }
}
```

**Important Notes:**
- `donatedForStaffId` is automatically set from the logged-in staff's token
- `status` is always set to 'pending' (requires admin verification)
- `currency` is automatically set to 'ETB'
- Partner must be owned by the logged-in staff member

**Errors:**
- `403`: Partner not found or access denied
- `400`: Validation error

---

### 3.4 Update Donation
**PUT** `/donations/:id`

Update a pending donation (staff can only update their own pending donations).

**Content-Type:** `multipart/form-data`

**Form Data:** Same as create donation

**Response (200):**
```json
{
  "success": true,
  "message": "Donation updated successfully",
  "data": {
    "id": "uuid-here",
    "amount": "1500.00",
    "updatedAt": "2026-03-16T11:00:00.000Z"
  }
}
```

**Errors:**
- `404`: Donation not found
- `403`: Cannot update non-pending donations

---

### 3.5 Delete Donation
**DELETE** `/donations/:id`

Delete a pending donation (staff can only delete their own pending donations).

**Response (200):**
```json
{
  "success": true,
  "message": "Donation deleted successfully"
}
```

**Errors:**
- `404`: Donation not found
- `403`: Cannot delete non-pending donations

---

## 4. Dashboard Endpoints

### 4.1 Get My Support Dashboard
**GET** `/dashboard/my-support`

Get comprehensive MPD dashboard data for the logged-in staff member.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalRaised": 45000.00,
      "donorCount": 15,
      "thisMonth": 5000.00,
      "completedCount": 42,
      "completedAmount": 45000.00,
      "pendingCount": 3,
      "pendingAmount": 2500.00,
      "totalDonations": 45
    },
    "recentDonations": [
      {
        "id": "uuid-1",
        "amount": "1000.00",
        "status": "pending",
        "donationDate": "2026-03-16T00:00:00.000Z",
        "partner": {
          "id": "partner-uuid",
          "type": "individual",
          "firstName": "Jane",
          "lastName": "Smith",
          "organizationName": null
        }
      }
    ],
    "topPartners": [
      {
        "id": "partner-uuid",
        "type": "organization",
        "organizationName": "ABC Foundation",
        "totalDonated": "10000.00"
      }
    ]
  }
}
```

**Data Breakdown:**
- `totalRaised`: Sum of all completed donations
- `donorCount`: Number of unique partners who donated (completed only)
- `thisMonth`: Sum of completed donations this month
- `completedCount`: Number of completed donations
- `completedAmount`: Total amount of completed donations
- `pendingCount`: Number of pending donations
- `pendingAmount`: Total amount of pending donations
- `totalDonations`: Total count of all donations (all statuses)
- `recentDonations`: Last 3 donations (all statuses)
- `topPartners`: Top 5 partners by total donated amount

---

## 5. Common Error Responses

### 401 Unauthorized
```json
{
  "error": "Access token required"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied. Staff only."
}
```

### 404 Not Found
```json
{
  "error": "Partner not found"
}
```

### 400 Bad Request
```json
{
  "error": "\"amount\" must be a positive number"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## 6. Data Models

### User (Staff)
```typescript
{
  id: string (UUID)
  email: string
  password: string (hashed)
  firstName: string
  lastName: string
  role: 'staff'
  isActive: boolean
  lastLoginAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

### Partner
```typescript
{
  id: string (UUID)
  type: 'individual' | 'organization' | 'church' | 'corporate'
  firstName?: string (required for individual)
  lastName?: string (required for individual)
  organizationName?: string (required for non-individual)
  email?: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country: string (default: 'Ethiopia')
  relationshipOwnerId: string (UUID, auto-set to logged-in staff)
  interests?: string[]
  notes?: string
  isActive: boolean (default: true)
  totalDonated: number (auto-calculated)
  lastDonationAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

### Donation
```typescript
{
  id: string (UUID)
  partnerId: string (UUID)
  donatedForStaffId: string (UUID, auto-set to logged-in staff)
  amount: number (positive, 2 decimal places)
  currency: string (always 'ETB')
  paymentMethod: 'cash' | 'check' | 'credit_card' | 'bank_transfer' | 'mobile_money' | 'online' | 'other'
  paymentReference?: string
  status: 'pending' | 'completed' | 'failed' | 'refunded' (default: 'pending')
  donationDate: Date
  notes?: string
  receiptFilePath?: string
  receiptFileName?: string
  receiptUrl?: string (virtual field)
  createdAt: Date
  updatedAt: Date
}
```

---

## 7. File Upload Specifications

### Allowed File Types
- Images: JPG, JPEG, PNG
- Documents: PDF

### File Size Limit
- Maximum: 5MB per file

### Storage Location
- Backend: `backend/uploads/receipts/`
- URL format: `/uploads/receipts/filename.ext`

### Access
- Files are served statically via Express
- Access URL: `http://localhost:4000/uploads/receipts/filename.ext`

---

## 8. Security & Best Practices

### Authentication Flow
1. Login with email/password → Receive access & refresh tokens
2. Store tokens securely (localStorage or secure cookie)
3. Include access token in Authorization header for all requests
4. When access token expires (401), use refresh token to get new access token
5. If refresh fails, redirect to login

### Token Expiration
- Access Token: 24 hours
- Refresh Token: 7 days

### Data Access Rules
- Staff can only access their own partners and donations
- Staff cannot view other staff members' data
- Staff cannot approve/verify donations (admin/manager only)
- Staff can only edit/delete pending donations

### File Upload Security
- File type validation on backend
- File size limits enforced
- Unique filenames (UUID-based) to prevent collisions
- Files stored outside web root for security

---

## 9. Testing with cURL

### Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"staff@focus.org","password":"staff123"}'
```

### Get Partners
```bash
curl -X GET http://localhost:4000/api/partners \
  -H "Authorization: Bearer <token>"
```

### Create Partner
```bash
curl -X POST http://localhost:4000/api/partners \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "individual",
    "firstName": "Test",
    "lastName": "Partner",
    "email": "test@example.com",
    "country": "Ethiopia"
  }'
```

### Record Donation with Receipt
```bash
curl -X POST http://localhost:4000/api/donations \
  -H "Authorization: Bearer <token>" \
  -F "partnerId=partner-uuid" \
  -F "amount=1000" \
  -F "paymentMethod=bank_transfer" \
  -F "paymentReference=FT123456" \
  -F "donationDate=2026-03-16" \
  -F "receipt=@receipt.png"
```

### Get Dashboard
```bash
curl -X GET http://localhost:4000/api/dashboard/my-support \
  -H "Authorization: Bearer <token>"
```

---

## 10. Development Tips

### Enable Debug Logging
Set in `.env`:
```
LOG_LEVEL=debug
```

### Test Database Queries
Use MySQL client:
```bash
mysql -u root -p focus_pms
```

### Monitor Logs
```bash
tail -f backend/logs/app.log
```

### Clear Uploads (Development)
```bash
rm -rf backend/uploads/receipts/*
```

---

**Focus PMS Staff Portal API v1.0**  
Built with TypeScript & Express.js
