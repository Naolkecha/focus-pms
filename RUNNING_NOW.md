# ✅ Focus PMS Staff Portal - Currently Running

## 🟢 Server Status

### Backend (TypeScript)
- **Status**: ✅ Running
- **URL**: http://localhost:4000
- **Health Check**: http://localhost:4000/health
- **Technology**: TypeScript + Express.js
- **Database**: Connected to `focus_pms`

### Frontend (React)
- **Status**: ✅ Running  
- **URL**: http://localhost:3004
- **Technology**: React + Vite + Tailwind CSS

## 🔑 Test Login

**Open**: http://localhost:3004

**Credentials**:
- Email: `staff@focus.org`
- Password: `staff123`

**Note**: You need to create this test user first. Run:
```bash
mysql -u root -p focus_pms < setup-test-user.sql
```

## 📍 Quick Links

- **Login Page**: http://localhost:3004/login
- **Dashboard**: http://localhost:3004/dashboard (after login)
- **Partners**: http://localhost:3004/partners
- **Donations**: http://localhost:3004/donations
- **API Health**: http://localhost:4000/health

## 🧪 Test the API

### Health Check
```bash
curl http://localhost:4000/health
```

### Login Test
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"staff@focus.org\",\"password\":\"staff123\"}"
```

## 🎯 What to Test

1. **Login**: Try logging in at http://localhost:3004
2. **Dashboard**: View your MPD statistics
3. **Add Partner**: Create a new partner (individual or organization)
4. **Record Donation**: Submit a donation with receipt upload
5. **View Details**: Click on a donation to see full details
6. **Mobile View**: Resize browser to test responsive design

## 📊 Features to Explore

### My Support Dashboard
- Total raised amount
- Active partner count
- This month's donations
- Completed vs pending donations
- Recent donations list
- Top supporting partners

### Partner Management
- Add new partners (4 types: individual, organization, church, corporate)
- Edit partner information
- View partner list
- Search and filter

### Donation Tracking
- Record donations with receipt uploads
- View all your donations
- Filter by status and date
- View detailed donation information
- See inline receipt preview (images & PDFs)

## 🛑 Stop Servers

If you need to stop the servers:

**Backend**: Press `Ctrl+C` in the backend terminal

**Frontend**: Press `Ctrl+C` in the frontend terminal

Or kill processes:
```powershell
# Backend (port 4000)
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# Frontend (port 3004)
netstat -ano | findstr :3004
taskkill /PID <PID> /F
```

## 🔄 Restart Servers

```bash
# Backend
cd staff-portal/backend
npm run dev

# Frontend
cd staff-portal/frontend
npm run dev
```

## 📝 Important Notes

1. **Port Change**: Frontend is running on port **3004** (not 3002) because 3002 was already in use
2. **Database**: Using the same `focus_pms` database as the main system
3. **Test User**: You need to create the test staff user using `setup-test-user.sql`
4. **Receipts**: Upload folder is at `backend/uploads/receipts/`

## 🐛 If Something Doesn't Work

1. **Can't login**: Make sure test user exists in database
2. **API errors**: Check backend terminal for error messages
3. **UI issues**: Check browser console (F12) for errors
4. **Database errors**: Verify MySQL is running and credentials are correct

## 📚 Documentation

- `README.md` - Complete documentation
- `QUICKSTART.md` - 5-minute setup guide
- `API_DOCUMENTATION.md` - API reference
- `GET_STARTED.md` - Beginner guide

---

**Ready to test!** Open http://localhost:3004 in your browser.
