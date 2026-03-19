# Focus PMS - Staff Portal

A dedicated Ministry Partner Development (MPD) tracking system for staff members.

## Features

### Staff Capabilities
- **My Support Dashboard**: Track personal fundraising progress with real-time statistics
- **Partner Management**: Manage ministry support partners (add, edit, view)
- **Donation Tracking**: Record and monitor donations with receipt uploads
- **Verification Workflow**: All donations pending until admin/manager approval

### Technology Stack

#### Backend
- **TypeScript** with Node.js & Express.js
- **MySQL** database with Sequelize ORM
- **JWT Authentication** with refresh tokens
- **File Upload** support (Multer) for receipts
- **Comprehensive Validation** using Joi
- **Winston Logging** for debugging and monitoring

#### Frontend
- **React.js** with Vite
- **React Router DOM** for navigation
- **Tailwind CSS** for modern, responsive UI
- **Axios** for API communication with interceptors

## Project Structure

```
staff-portal/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth, upload, error handling
│   │   ├── models/          # Sequelize models (TypeScript)
│   │   ├── routes/          # API routes
│   │   ├── types/           # TypeScript type definitions
│   │   ├── utils/           # Utilities (validation, logger)
│   │   └── index.ts         # Entry point
│   ├── uploads/             # Uploaded files
│   ├── logs/                # Application logs
│   ├── .env                 # Environment variables
│   ├── tsconfig.json        # TypeScript configuration
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── assets/          # Images, logos
    │   ├── components/      # Reusable UI components
    │   ├── pages/           # Page components
    │   ├── services/        # API service layer
    │   ├── utils/           # Utility functions
    │   ├── App.jsx          # Main app component
    │   └── main.jsx         # Entry point
    ├── vite.config.js       # Vite configuration
    ├── tailwind.config.js   # Tailwind CSS config
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8 or higher)
- npm or yarn

### Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE focus_pms_staff;
```

2. Use the existing `focus_pms` database schema from the main project, or import the schema:
```bash
mysql -u root -p focus_pms_staff < ../../database_schema.sql
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd staff-portal/backend
```

2. Install dependencies (if not already done):
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=focus_pms
DB_USER=root
DB_PASSWORD=your_password

JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
```

5. Build TypeScript:
```bash
npm run build
```

6. Start the server:
```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm start
```

Backend will run on `http://localhost:4000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd staff-portal/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3002`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Staff login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/profile` - Get current user profile

### Partners
- `GET /api/partners` - Get all staff's partners
- `GET /api/partners/:id` - Get partner by ID
- `POST /api/partners` - Create new partner
- `PUT /api/partners/:id` - Update partner
- `DELETE /api/partners/:id` - Deactivate partner
- `GET /api/partners/stats` - Get partner statistics

### Donations
- `GET /api/donations` - Get all staff's donations
- `GET /api/donations/:id` - Get donation by ID
- `POST /api/donations` - Record new donation (with receipt upload)
- `PUT /api/donations/:id` - Update pending donation
- `DELETE /api/donations/:id` - Delete pending donation

### Dashboard
- `GET /api/dashboard/my-support` - Get MPD dashboard data

## Key Features

### 1. Ministry Partner Development (MPD) Model
Staff members track their personal fundraising:
- Each donation is automatically linked to the logged-in staff member
- Staff can only view/manage their own partners and donations
- Real-time statistics for total raised, monthly progress, and donor count

### 2. Donation Verification Workflow
- All donations start with `status: 'pending'`
- Admin/Manager must verify donations before they're marked as `completed`
- Staff can only edit/delete pending donations

### 3. Receipt Management
- Support for image (JPG, PNG) and PDF receipts
- Automatic file storage and serving
- Inline preview in donation details page

### 4. Security Features
- JWT-based authentication with refresh tokens
- Role-based access control (staff only)
- Password hashing with bcrypt
- Helmet.js security headers
- CORS protection
- Input validation with Joi

### 5. Mobile-Responsive UI
- Fully responsive design with Tailwind CSS
- Optimized for mobile, tablet, and desktop
- Touch-friendly interfaces

## Default Credentials

Create a staff user in the database:

```sql
INSERT INTO users (id, email, password, firstName, lastName, role, isActive)
VALUES (
  UUID(),
  'staff@focus.org',
  '$2a$12$hashed_password_here',
  'Staff',
  'Member',
  'staff',
  true
);
```

Password: Use bcrypt to hash your desired password.

## Development Notes

### Currency
- All amounts are in Ethiopian Birr (ETB)
- Default currency is set to 'ETB' in the system

### File Uploads
- Maximum file size: 5MB
- Allowed formats: JPG, JPEG, PNG, PDF
- Files stored in `backend/uploads/receipts/`

### Database Schema
This staff portal uses the same database schema as the main Focus PMS system. Key tables:
- `users` (role = 'staff')
- `partners` (linked via `relationshipOwnerId`)
- `donations` (linked via `donatedForStaffId`)

## Troubleshooting

### Port Already in Use
If port 4000 or 3002 is already in use:

**Backend (Port 4000):**
```bash
# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:4000 | xargs kill -9
```

**Frontend (Port 3002):**
Update `vite.config.js` to use a different port.

### Database Connection Issues
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists: `CREATE DATABASE focus_pms_staff;`

### Receipt Upload Issues
- Check `uploads/receipts/` directory exists and has write permissions
- Verify `MAX_FILE_SIZE` in `.env`
- Check file type is in `ALLOWED_FILE_TYPES`

## Production Deployment

1. Build backend:
```bash
cd backend
npm run build
```

2. Build frontend:
```bash
cd frontend
npm run build
```

3. Set environment variables:
- Update `NODE_ENV=production`
- Set strong `JWT_SECRET` and `JWT_REFRESH_SECRET`
- Configure production database credentials

4. Serve built files:
- Backend: `node dist/index.js`
- Frontend: Serve `dist/` folder with nginx or similar

## Support

For issues or questions, contact the development team.

---

**Focus PMS Staff Portal v1.0**  
Built with TypeScript, React, and Tailwind CSS
