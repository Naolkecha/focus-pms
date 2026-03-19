# Quick Start Guide - Focus PMS Staff Portal

## 🚀 Getting Started in 5 Minutes

### Step 1: Database Setup
The staff portal uses the same database as the main Focus PMS system.

```sql
-- If using the main database (recommended)
-- No action needed, just ensure focus_pms database exists

-- OR create a separate database
CREATE DATABASE focus_pms_staff;
```

### Step 2: Backend Setup

```bash
cd staff-portal/backend

# Install dependencies (if needed)
npm install

# Configure environment
# Edit .env file with your database credentials

# Start backend
npm run dev
```

Backend runs on: `http://localhost:4000`

### Step 3: Frontend Setup

```bash
cd staff-portal/frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

Frontend runs on: `http://localhost:3002`

### Step 4: Login

**Default Staff Credentials:**
- Email: `staff@focus.org`
- Password: `staff123`

(Create this user in the database if it doesn't exist)

## 🎯 Quick Commands

### Start Everything (Windows)
```powershell
.\start.ps1
```

### Start Backend Only
```bash
cd backend
npm run dev
```

### Start Frontend Only
```bash
cd frontend
npm run dev
```

### Build for Production
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
```

## 📋 What Staff Can Do

1. **View Dashboard**: See total raised, donor count, monthly progress
2. **Manage Partners**: Add, edit, and track ministry support partners
3. **Record Donations**: Submit donations with receipt uploads
4. **Track Progress**: Monitor pending and completed donations

## 🔒 What Staff Cannot Do

- View other staff members' data
- Approve/verify donations (admin only)
- Access admin features (campaigns, events, communications)
- Modify system settings

## 🆘 Common Issues

### Port Already in Use
```powershell
# Kill process on port 4000 (backend)
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Kill process on port 3002 (frontend)
netstat -ano | findstr :3002
taskkill /PID <PID> /F
```

### Database Connection Failed
- Check MySQL is running
- Verify credentials in `backend/.env`
- Ensure database exists

### Cannot Upload Receipts
- Check `backend/uploads/receipts/` directory exists
- Verify file size < 5MB
- Ensure file type is JPG, PNG, or PDF

## 📚 API Documentation

See `STAFF_API_DOCUMENTATION.md` in the root folder for complete API reference.

## 🎨 Technology

- **Backend**: TypeScript, Express.js, Sequelize, MySQL
- **Frontend**: React, Vite, Tailwind CSS, React Router
- **Auth**: JWT with refresh tokens
- **File Upload**: Multer (images & PDFs)

---

**Need Help?** Check the main README.md for detailed documentation.
