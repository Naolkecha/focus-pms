# Focus PMS Staff Portal - System Overview

## What is This?

The Focus PMS Staff Portal is a **standalone, staff-only version** of the Focus Partner Management System. It's specifically designed for ministry staff members to track their personal fundraising efforts using the Ministry Partner Development (MPD) model.

## Key Differences from Main System

| Feature | Main System | Staff Portal |
|---------|-------------|--------------|
| **Backend Language** | JavaScript | **TypeScript** |
| **User Roles** | Admin, Manager, Staff, Volunteer, Partner | **Staff Only** |
| **Features** | Full PMS (Campaigns, Events, Communications, etc.) | **MPD Tracking Only** |
| **Access Control** | Multi-role RBAC | **Single-role (Staff)** |
| **Database** | Shared `focus_pms` | **Same database** |
| **Ports** | Backend: 3000, Frontend: 3002 | **Backend: 4000, Frontend: 3002** |
| **Complexity** | High (full system) | **Low (focused)** |

## Architecture

### Backend (TypeScript)
```
staff-portal/backend/
├── src/
│   ├── config/
│   │   ├── config.ts          # Environment configuration
│   │   └── database.ts        # Sequelize setup
│   ├── controllers/
│   │   ├── AuthController.ts  # Login, token refresh
│   │   ├── PartnerController.ts  # Partner CRUD
│   │   ├── DonationController.ts # Donation CRUD
│   │   └── DashboardController.ts # MPD stats
│   ├── middleware/
│   │   ├── auth.ts            # JWT authentication
│   │   ├── upload.ts          # Multer file upload
│   │   └── errorHandler.ts   # Error handling
│   ├── models/
│   │   ├── User.ts            # Staff user model
│   │   ├── Partner.ts         # Partner model
│   │   ├── Donation.ts        # Donation model
│   │   └── index.ts           # Model associations
│   ├── routes/
│   │   ├── auth.ts            # Auth routes
│   │   ├── partners.ts        # Partner routes
│   │   ├── donations.ts       # Donation routes
│   │   └── dashboard.ts       # Dashboard routes
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   ├── utils/
│   │   ├── validation.ts      # Joi schemas
│   │   └── logger.ts          # Winston logger
│   ├── app.ts                 # Express app setup
│   └── index.ts               # Server entry point
├── uploads/receipts/          # Receipt storage
├── logs/                      # Application logs
├── dist/                      # Compiled JavaScript
├── .env                       # Environment variables
├── tsconfig.json              # TypeScript config
└── package.json
```

### Frontend (React)
```
staff-portal/frontend/
├── src/
│   ├── assets/
│   │   └── focus_logo.png     # Focus logo
│   ├── components/
│   │   ├── Layout.jsx         # Main layout wrapper
│   │   ├── Sidebar.jsx        # Navigation sidebar
│   │   ├── Modal.jsx          # Reusable modal
│   │   └── LoadingSpinner.jsx # Loading indicator
│   ├── pages/
│   │   ├── Login.jsx          # Login page
│   │   ├── Dashboard.jsx      # My Support dashboard
│   │   ├── Partners.jsx       # Partner management
│   │   ├── Donations.jsx      # Donation list
│   │   └── DonationDetails.jsx # Donation details
│   ├── services/
│   │   └── api.js             # Axios API client
│   ├── utils/
│   │   └── format.js          # Formatting utilities
│   ├── App.jsx                # Main app component
│   ├── main.jsx               # Entry point
│   └── index.css              # Tailwind styles
├── dist/                      # Production build
├── vite.config.js             # Vite configuration
├── tailwind.config.js         # Tailwind config
└── package.json
```

## Core Features

### 1. My Support Dashboard
Staff members see:
- **Total Raised**: Sum of all completed donations (ETB)
- **Active Partners**: Count of unique donors
- **This Month**: Current month's completed donations
- **Total Donations**: Count of all donations
- **Completed Donations**: Count and amount
- **Pending Verification**: Count and amount awaiting approval
- **Recent Support Donations**: Last 3 donations
- **Top Supporting Partners**: Top 5 partners by donation amount

### 2. Partner Management
Staff can:
- View all their partners
- Add new partners (individual, organization, church, corporate)
- Edit partner information
- Deactivate partners
- Search and filter partners

**Partner Types:**
- **Individual**: Person (requires firstName, lastName)
- **Organization**: Non-profit, NGO
- **Church**: Church or religious organization
- **Corporate**: Business or company

**Partner Ownership:**
- Each partner is automatically linked to the staff member who created it
- Staff can only view/edit their own partners
- `relationshipOwnerId` field tracks ownership

### 3. Donation Tracking
Staff can:
- Record new donations with receipt uploads
- View all their donations
- Update pending donations
- Delete pending donations
- View detailed donation information
- Filter by status, date range

**Donation Workflow:**
1. Staff records donation → Status: `pending`
2. Admin/Manager verifies → Status: `completed`
3. Stats update automatically

**Receipt Handling:**
- Supports images (JPG, PNG) and PDFs
- Max file size: 5MB
- Inline preview in details page
- Secure file storage

### 4. Data Isolation
- Staff can only see their own data
- Partners filtered by `relationshipOwnerId`
- Donations filtered by `donatedForStaffId`
- No access to other staff members' data
- No access to admin features

## Technology Stack

### Backend
- **TypeScript 5.7**: Type-safe backend code
- **Node.js 18+**: Runtime environment
- **Express.js 4.21**: Web framework
- **Sequelize 6.37**: ORM for MySQL
- **MySQL 8+**: Database
- **JWT**: Authentication (jsonwebtoken)
- **Bcrypt**: Password hashing
- **Multer**: File upload handling
- **Joi**: Request validation
- **Winston**: Logging
- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing

### Frontend
- **React 18**: UI library
- **Vite 8**: Build tool & dev server
- **React Router DOM 7**: Client-side routing
- **Axios**: HTTP client with interceptors
- **Tailwind CSS 4**: Utility-first CSS framework

## Database Schema

Uses the same schema as main Focus PMS:

### Key Tables
1. **users**: Staff user accounts (role = 'staff')
2. **partners**: Ministry support partners
3. **donations**: Donation records

### Relationships
- `users.id` ← `partners.relationshipOwnerId` (one-to-many)
- `users.id` ← `donations.donatedForStaffId` (one-to-many)
- `partners.id` ← `donations.partnerId` (one-to-many)

## Security Features

### Authentication
- JWT-based authentication
- Access tokens (24h expiry)
- Refresh tokens (7d expiry)
- Automatic token refresh on expiry
- Secure password hashing (bcrypt, 12 rounds)

### Authorization
- Role-based access control (staff only)
- Data isolation (staff can only access their own data)
- Protected API endpoints
- Frontend route guards

### Data Protection
- Input validation (Joi schemas)
- SQL injection prevention (Sequelize ORM)
- XSS protection (Helmet.js)
- CORS configuration
- File type validation
- File size limits

### Best Practices
- Environment variable validation
- Graceful error handling
- Comprehensive logging
- Request/response logging
- Audit trail (timestamps)

## API Summary

### Authentication (3 endpoints)
- `POST /api/auth/login` - Staff login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/profile` - Get profile

### Partners (6 endpoints)
- `GET /api/partners` - List partners
- `GET /api/partners/:id` - Get partner
- `POST /api/partners` - Create partner
- `PUT /api/partners/:id` - Update partner
- `DELETE /api/partners/:id` - Deactivate partner
- `GET /api/partners/stats` - Partner stats

### Donations (5 endpoints)
- `GET /api/donations` - List donations
- `GET /api/donations/:id` - Get donation
- `POST /api/donations` - Record donation (with receipt)
- `PUT /api/donations/:id` - Update donation
- `DELETE /api/donations/:id` - Delete donation

### Dashboard (1 endpoint)
- `GET /api/dashboard/my-support` - MPD dashboard data

**Total: 15 API endpoints**

## MPD (Ministry Partner Development) Model

### What is MPD?
Staff members raise their own financial support through personal relationships with partners (donors). This system helps staff:
- Track individual fundraising progress
- Manage partner relationships
- Monitor monthly support goals
- Record and verify donations

### How It Works
1. **Staff builds relationships** with potential partners
2. **Partners commit** to monthly or one-time support
3. **Staff records donations** in the system with receipts
4. **Admin/Manager verifies** donations
5. **System tracks progress** toward support goals

### Key Metrics
- Total raised (lifetime)
- Monthly support (current month)
- Number of active partners
- Pending vs. completed donations

## Deployment

### Development
```bash
# Backend
cd staff-portal/backend
npm run dev

# Frontend
cd staff-portal/frontend
npm run dev
```

### Production
```bash
# Backend
cd staff-portal/backend
npm run build
npm start

# Frontend
cd staff-portal/frontend
npm run build
# Serve dist/ folder with nginx/apache
```

### Quick Start (Windows)
```powershell
.\start.ps1
```

## File Structure Summary

```
staff-portal/
├── backend/              # TypeScript backend
│   ├── src/             # Source code
│   ├── dist/            # Compiled JS (after build)
│   ├── uploads/         # Uploaded files
│   ├── logs/            # Application logs
│   └── .env             # Environment config
│
├── frontend/            # React frontend
│   ├── src/             # Source code
│   ├── dist/            # Production build
│   └── public/          # Static assets
│
├── README.md            # Main documentation
├── QUICKSTART.md        # Quick start guide
├── API_DOCUMENTATION.md # Complete API reference
├── DEPLOYMENT.md        # Deployment guide
├── SYSTEM_OVERVIEW.md   # This file
├── setup-test-user.sql  # Test user SQL script
└── start.ps1            # Windows startup script
```

## Default Credentials

**Test Staff User:**
- Email: `staff@focus.org`
- Password: `staff123`

**Create using:** `setup-test-user.sql`

## URLs

### Development
- Backend API: `http://localhost:4000`
- Frontend UI: `http://localhost:3002`
- Health Check: `http://localhost:4000/health`

### Production
- Backend API: `https://yourdomain.com/api`
- Frontend UI: `https://staff.yourdomain.com`

## Key Benefits

### For Staff
- Simple, focused interface
- Track personal fundraising
- Manage partner relationships
- Mobile-friendly design
- Real-time progress tracking

### For Organization
- Isolated staff system
- Same database as main PMS
- TypeScript for type safety
- Production-ready architecture
- Easy to deploy and maintain

### Technical
- Modern TypeScript backend
- Type-safe development
- Comprehensive error handling
- Detailed logging
- Scalable architecture
- Well-documented API

## Next Steps

1. **Setup Database**: Run `setup-test-user.sql`
2. **Configure Backend**: Update `backend/.env`
3. **Start Services**: Run `start.ps1` or start manually
4. **Login**: Use test credentials
5. **Add Partners**: Create your first partner
6. **Record Donations**: Track your first donation

## Support & Documentation

- **Quick Start**: See `QUICKSTART.md`
- **API Reference**: See `API_DOCUMENTATION.md`
- **Deployment**: See `DEPLOYMENT.md`
- **Main README**: See `README.md`

---

**Focus PMS Staff Portal v1.0**  
A focused, TypeScript-powered MPD tracking system for ministry staff
