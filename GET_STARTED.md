# Get Started with Focus PMS Staff Portal

## 🎯 What You Have

A complete, production-ready staff-only system with:
- ✅ TypeScript backend (compiled and ready)
- ✅ React frontend with Tailwind CSS
- ✅ JWT authentication
- ✅ File upload for receipts
- ✅ Mobile-responsive UI
- ✅ Comprehensive documentation

## 📦 What's Included

```
staff-portal/
├── backend/              # TypeScript backend (Port 4000)
├── frontend/             # React frontend (Port 3002)
├── README.md             # Main documentation
├── QUICKSTART.md         # 5-minute setup guide
├── API_DOCUMENTATION.md  # Complete API reference
├── DEPLOYMENT.md         # Production deployment guide
├── SYSTEM_OVERVIEW.md    # Architecture overview
├── setup-test-user.sql   # Test user creation script
└── start.ps1             # Windows startup script
```

## 🚀 Start in 3 Steps

### Step 1: Setup Database
```sql
-- Option A: Use existing database (recommended)
USE focus_pms;

-- Option B: Create new database
CREATE DATABASE focus_pms_staff;
```

Run the test user script:
```bash
mysql -u root -p focus_pms < setup-test-user.sql
```

### Step 2: Start Backend
```bash
cd staff-portal/backend
npm run dev
```

Backend will run on `http://localhost:4000`

### Step 3: Start Frontend
```bash
cd staff-portal/frontend
npm run dev
```

Frontend will run on `http://localhost:3002`

## 🔑 Login

Open `http://localhost:3002` and login with:
- **Email**: `staff@focus.org`
- **Password**: `staff123`

## ✨ What Staff Can Do

### 1. My Support Dashboard
- View total raised amount
- Track active partners
- Monitor monthly progress
- See pending vs completed donations
- View recent donations
- See top supporting partners

### 2. Manage Partners
- Add new partners (individual, organization, church, corporate)
- Edit partner information
- View partner donation history
- Deactivate partners
- Search and filter partners

### 3. Track Donations
- Record new donations with receipt uploads
- View all donations
- Update pending donations
- Delete pending donations
- View detailed donation information
- Filter by status and date range

## 🎨 UI Features

- Modern, clean design with Tailwind CSS
- Fully responsive (mobile, tablet, desktop)
- Sidebar navigation
- Loading indicators
- Success/error modal popups
- Inline receipt preview (images & PDFs)
- Compact number formatting (K, M, B)
- Ethiopian Birr (ETB) currency

## 🔒 Security

- JWT authentication with refresh tokens
- Password hashing (bcrypt)
- Role-based access control (staff only)
- Data isolation (staff see only their data)
- Input validation (Joi)
- File upload validation
- Helmet.js security headers
- CORS protection

## 📊 Data Flow

### Recording a Donation
1. Staff selects a partner (or adds new partner)
2. Staff enters donation details
3. Staff uploads receipt (optional)
4. System creates donation with `status: 'pending'`
5. System auto-assigns `donatedForStaffId` from token
6. Admin/Manager verifies donation
7. Status changes to `completed`
8. Partner stats update automatically

### Partner Ownership
1. Staff creates partner
2. System auto-assigns `relationshipOwnerId` from token
3. Partner is linked to staff member
4. Staff can only view/edit their own partners
5. Donations can only be recorded for owned partners

## 🛠️ Development Commands

### Backend
```bash
cd backend

# Development (with hot reload)
npm run dev

# Build TypeScript
npm run build

# Production
npm start

# Watch mode (auto-rebuild)
npm run watch
```

### Frontend
```bash
cd frontend

# Development
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## 📝 Important Files

### Backend Configuration
- `backend/.env` - Environment variables
- `backend/tsconfig.json` - TypeScript config
- `backend/src/config/config.ts` - App configuration

### Frontend Configuration
- `frontend/vite.config.js` - Vite config (port 3002)
- `frontend/tailwind.config.js` - Tailwind config
- `frontend/src/services/api.js` - API client

## 🔍 Testing the System

### 1. Test Authentication
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"staff@focus.org","password":"staff123"}'
```

### 2. Test Health Check
```bash
curl http://localhost:4000/health
```

### 3. Test Frontend
Open `http://localhost:3002` in browser and:
- Login with test credentials
- View dashboard
- Add a partner
- Record a donation

## 🐛 Troubleshooting

### Backend Won't Start
```bash
# Check if port 4000 is in use
netstat -ano | findstr :4000

# Kill process if needed
taskkill /PID <PID> /F
```

### Frontend Won't Start
```bash
# Check if port 3002 is in use
netstat -ano | findstr :3002

# Kill process if needed
taskkill /PID <PID> /F
```

### Database Connection Failed
- Verify MySQL is running
- Check credentials in `backend/.env`
- Ensure database exists: `SHOW DATABASES;`

### TypeScript Build Errors
```bash
cd backend
npm run build
# Fix any errors shown
```

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| `README.md` | Main documentation & features |
| `QUICKSTART.md` | 5-minute setup guide |
| `API_DOCUMENTATION.md` | Complete API reference with examples |
| `DEPLOYMENT.md` | Production deployment guide |
| `SYSTEM_OVERVIEW.md` | Architecture & design decisions |
| `GET_STARTED.md` | This file - quick start guide |

## 🎓 Learning Resources

### TypeScript Backend
- TypeScript interfaces in `src/types/index.ts`
- Model definitions in `src/models/`
- Controller logic in `src/controllers/`
- Middleware in `src/middleware/`

### React Frontend
- Components in `src/components/`
- Pages in `src/pages/`
- API service in `src/services/api.js`
- Utilities in `src/utils/`

## 💡 Tips

1. **Use the API Documentation**: `API_DOCUMENTATION.md` has complete examples
2. **Check Logs**: Backend logs are in `backend/logs/app.log`
3. **Monitor Console**: Browser console shows frontend errors
4. **Use Health Check**: `http://localhost:4000/health` to verify backend
5. **Test with cURL**: Use examples in API docs to test endpoints

## 🚢 Ready to Deploy?

See `DEPLOYMENT.md` for complete production deployment instructions for cPanel hosting.

## ⚡ Quick Commands

```bash
# Start everything (Windows)
.\start.ps1

# Backend only
cd backend && npm run dev

# Frontend only
cd frontend && npm run dev

# Build for production
cd backend && npm run build
cd frontend && npm run build

# Create test user
mysql -u root -p focus_pms < setup-test-user.sql
```

## 🎉 You're Ready!

Your Focus PMS Staff Portal is complete and ready to use. Start the servers and login to begin tracking your ministry support!

---

**Questions?** Check the documentation files or review the code - it's well-commented and organized.

**Focus PMS Staff Portal v1.0** - Built with TypeScript, React, and Tailwind CSS
