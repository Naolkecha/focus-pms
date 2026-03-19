# Deployment Guide - Focus PMS Staff Portal

## Overview

This guide covers deploying the Focus PMS Staff Portal to a production environment using cPanel hosting (Gojo Host or Yegara Host).

## Prerequisites

- cPanel hosting account with:
  - Node.js support (v18+)
  - MySQL database access
  - SSH access (recommended)
  - File manager or FTP access

## Deployment Steps

### 1. Prepare the Application

#### Backend Build
```bash
cd staff-portal/backend
npm install
npm run build
```

This creates a `dist/` folder with compiled JavaScript.

#### Frontend Build
```bash
cd staff-portal/frontend
npm install
npm run build
```

This creates a `dist/` folder with optimized static files.

### 2. Database Setup

#### Create Database
1. Log into cPanel
2. Go to MySQL Databases
3. Create database: `focus_pms_staff` (or use existing `focus_pms`)
4. Create database user with all privileges
5. Note credentials for `.env` file

#### Import Schema
Upload and run `database_schema.sql` via phpMyAdmin or MySQL command line.

#### Create Staff User
Run `setup-test-user.sql` or create users manually via phpMyAdmin.

### 3. Upload Files

#### Option A: Using File Manager (cPanel)
1. Compress `staff-portal/` folder to `staff-portal.zip`
2. Upload to cPanel File Manager
3. Extract in desired location (e.g., `~/staff-portal/`)

#### Option B: Using FTP
1. Connect via FTP client (FileZilla, WinSCP)
2. Upload entire `staff-portal/` folder
3. Ensure proper permissions (755 for directories, 644 for files)

#### Option C: Using Git (Recommended)
```bash
# On server via SSH
cd ~/
git clone <your-repo-url> staff-portal
cd staff-portal
```

### 4. Backend Configuration

#### Install Dependencies
```bash
cd ~/staff-portal/backend
npm install --production
```

#### Configure Environment
Create/edit `.env` file:
```env
NODE_ENV=production
PORT=4000
API_BASE_URL=https://yourdomain.com

DB_HOST=localhost
DB_PORT=3306
DB_NAME=focus_pms_staff
DB_USER=your_db_user
DB_PASSWORD=your_db_password

JWT_SECRET=your-strong-secret-key-here
JWT_REFRESH_SECRET=your-strong-refresh-secret-here
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=jpg,jpeg,png,pdf

LOG_LEVEL=info
LOG_FILE=./logs/app.log
```

#### Create Required Directories
```bash
mkdir -p uploads/receipts
mkdir -p logs
chmod 755 uploads
chmod 755 logs
```

### 5. Setup Node.js Application (cPanel)

#### Using cPanel Node.js App Manager
1. Go to cPanel → Setup Node.js App
2. Click "Create Application"
3. Configure:
   - Node.js version: 18.x or higher
   - Application mode: Production
   - Application root: `staff-portal/backend`
   - Application URL: Choose subdomain or path
   - Application startup file: `dist/index.js`
   - Environment variables: Add from `.env`

4. Click "Create"
5. Note the application URL and port

#### Using PM2 (via SSH)
```bash
# Install PM2 globally
npm install -g pm2

# Start backend
cd ~/staff-portal/backend
pm2 start dist/index.js --name focus-pms-staff-backend

# Save PM2 configuration
pm2 save

# Setup PM2 to start on reboot
pm2 startup
```

### 6. Frontend Deployment

#### Option A: Serve via Node.js (Express)
Create a simple server in `staff-portal/frontend-server.js`:
```javascript
const express = require('express');
const path = require('path');
const app = express();

app.use(express.static(path.join(__dirname, 'frontend/dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/dist/index.html'));
});

const PORT = process.env.FRONTEND_PORT || 3002;
app.listen(PORT, () => {
  console.log(`Frontend running on port ${PORT}`);
});
```

Start with PM2:
```bash
pm2 start frontend-server.js --name focus-pms-staff-frontend
```

#### Option B: Serve via Apache/Nginx (Recommended)

**Apache (.htaccess in frontend/dist/):**
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

**Nginx:**
```nginx
server {
  listen 80;
  server_name staff.yourdomain.com;
  
  root /home/user/staff-portal/frontend/dist;
  index index.html;
  
  location / {
    try_files $uri $uri/ /index.html;
  }
  
  location /api {
    proxy_pass http://localhost:4000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

### 7. Configure Reverse Proxy (cPanel)

If using cPanel's Node.js app manager:
1. Go to cPanel → Setup Node.js App
2. Edit your application
3. Note the assigned port (e.g., 4000)
4. Setup subdomain or proxy in cPanel

### 8. SSL Certificate (HTTPS)

#### Using cPanel AutoSSL
1. Go to cPanel → SSL/TLS Status
2. Enable AutoSSL for your domain
3. Wait for certificate generation

#### Using Let's Encrypt
```bash
# Via SSH
certbot --apache -d staff.yourdomain.com
```

### 9. Update Frontend API URL

After deployment, update frontend to use production API URL:

**Option A: Environment Variable**
Create `frontend/.env.production`:
```env
VITE_API_BASE_URL=https://yourdomain.com/api
```

Update `frontend/src/services/api.js`:
```javascript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
```

Rebuild frontend:
```bash
npm run build
```

**Option B: Direct Update**
Edit `frontend/src/services/api.js`:
```javascript
const API_BASE_URL = 'https://yourdomain.com/api';
```

### 10. Post-Deployment Checks

#### Health Check
```bash
curl https://yourdomain.com/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2026-03-16T10:00:00.000Z",
  "uptime": 12345
}
```

#### Test Login
```bash
curl -X POST https://yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"staff@focus.org","password":"staff123"}'
```

#### Monitor Logs
```bash
# PM2
pm2 logs focus-pms-staff-backend

# Direct file
tail -f ~/staff-portal/backend/logs/app.log
```

### 11. Maintenance

#### Update Application
```bash
# Pull latest code
cd ~/staff-portal
git pull

# Rebuild backend
cd backend
npm install --production
npm run build
pm2 restart focus-pms-staff-backend

# Rebuild frontend
cd ../frontend
npm install
npm run build
pm2 restart focus-pms-staff-frontend
```

#### Database Backup
```bash
mysqldump -u user -p focus_pms_staff > backup_$(date +%Y%m%d).sql
```

#### Monitor Application
```bash
# PM2 status
pm2 status

# View logs
pm2 logs

# Monitor resources
pm2 monit
```

### 12. Troubleshooting

#### Application Won't Start
- Check Node.js version: `node --version` (should be 18+)
- Verify database connection in `.env`
- Check logs: `pm2 logs` or `cat logs/app.log`
- Ensure all dependencies installed: `npm install`

#### Database Connection Failed
- Verify MySQL is running
- Check database credentials in `.env`
- Test connection: `mysql -u user -p -h localhost database_name`
- Check firewall rules

#### File Upload Issues
- Verify `uploads/receipts/` directory exists
- Check directory permissions: `chmod 755 uploads`
- Verify `MAX_FILE_SIZE` in `.env`
- Check disk space: `df -h`

#### Port Already in Use
```bash
# Find process using port
lsof -i :4000

# Kill process
kill -9 <PID>
```

#### Frontend Not Loading
- Check if backend is running: `curl http://localhost:4000/health`
- Verify API_BASE_URL in frontend
- Check browser console for CORS errors
- Verify reverse proxy configuration

### 13. Security Checklist

- [ ] Change default JWT secrets in `.env`
- [ ] Use strong database passwords
- [ ] Enable HTTPS/SSL
- [ ] Set `NODE_ENV=production`
- [ ] Disable directory listing in Apache/Nginx
- [ ] Set proper file permissions (755 for dirs, 644 for files)
- [ ] Enable firewall (allow only necessary ports)
- [ ] Regular security updates: `npm audit fix`
- [ ] Backup database regularly
- [ ] Monitor application logs

### 14. Performance Optimization

#### Backend
- Enable gzip compression
- Use connection pooling (already configured in Sequelize)
- Implement caching for frequently accessed data
- Monitor database query performance

#### Frontend
- Vite automatically optimizes build
- Enable CDN for static assets
- Implement lazy loading for routes
- Use production build (minified, tree-shaken)

### 15. Monitoring & Logging

#### Setup Log Rotation
```bash
# Install logrotate
sudo apt-get install logrotate

# Create config: /etc/logrotate.d/focus-pms-staff
/home/user/staff-portal/backend/logs/*.log {
  daily
  rotate 7
  compress
  delaycompress
  missingok
  notifempty
}
```

#### Monitor with PM2
```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs focus-pms-staff-backend --lines 100

# Restart on high memory usage
pm2 start dist/index.js --max-memory-restart 500M
```

---

## Support

For deployment issues:
1. Check application logs
2. Verify environment configuration
3. Test database connection
4. Review cPanel error logs
5. Contact hosting support if needed

---

**Focus PMS Staff Portal - Production Ready**  
TypeScript Backend + React Frontend
