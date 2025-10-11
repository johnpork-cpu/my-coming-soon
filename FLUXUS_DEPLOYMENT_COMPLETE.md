# Fluxus - Complete Deployment & Setup Guide

## 🎯 Overview
Fluxus is now fully configured and ready to deploy to IONOS hosting with MySQL 8.0 database integration.

## ✅ What's Been Implemented

### 1. **Database Configuration** 
- ✅ MySQL 8.0 connection with SSL support
- ✅ Automatic table initialization on first connection
- ✅ Connection pooling for performance
- ✅ All required tables created automatically:
  - `users` - User accounts with approval system
  - `mood_logs` - Daily mood tracking
  - `steps_logs` - Step counting
  - `exercise_logs` - Exercise tracking
  - `habits` - Habit tracking
  - `habit_completions` - Habit completion records
  - `tasks` - Task management

### 2. **Authentication System**
- ✅ User registration (anyone can register)
- ✅ Approval workflow (users wait for admin approval)
- ✅ Admin authentication with secret key
- ✅ JWT-based user sessions
- ✅ Secure password hashing with bcrypt
- ✅ HTTP-only cookies for security

### 3. **Admin Panel** (`/fluxus/admin`)
- ✅ Admin key authentication: `admin-approval-key-2025`
- ✅ View all pending user registrations
- ✅ Approve users (they can then log in)
- ✅ Reject users (removes them from database)
- ✅ Real-time updates

### 4. **User Flow**
- ✅ Users register at `/fluxus`
- ✅ Admin approves at `/fluxus/admin?key=admin-approval-key-2025`
- ✅ Users log in at `/fluxus`
- ✅ Users see personal dashboard at `/fluxus/dashboard`

### 5. **API Endpoints** (All Dynamic)
All endpoints properly configured for server-side rendering:

**Authentication:**
- `POST /api/fluxus/auth/register` - Register new user
- `POST /api/fluxus/auth/login` - User login
- `POST /api/fluxus/auth/logout` - User logout
- `GET /api/fluxus/auth/verify` - Verify authentication

**Admin:**
- `GET /api/fluxus/admin/pending-users` - List pending users
- `POST /api/fluxus/admin/approve-user` - Approve user
- `POST /api/fluxus/admin/reject-user` - Reject user

**User Data:**
- `GET /api/fluxus/dashboard` - Get user dashboard data
- `GET/POST /api/fluxus/mood` - Mood tracking
- `GET/POST /api/fluxus/steps` - Step counting
- `GET/POST /api/fluxus/exercises` - Exercise logging
- `GET/POST /api/fluxus/habits` - Habit tracking
- `GET/POST /api/fluxus/tasks` - Task management

## 🔐 Environment Configuration

Your `.env.local` file is properly configured:

```env
# Database Configuration (IONOS MySQL)
FLUXUS_DB_HOST=db14710790.hosting-data.io
FLUXUS_DB_USER=dbs14710790
FLUXUS_DB_PASSWORD=SQLL@buti96!86512
FLUXUS_DB_NAME=dbs14710790
FLUXUS_DB_PORT=3306
FLUXUS_DB_SSL=true

# JWT Secret (for session tokens)
FLUXUS_JWT_SECRET=fluxus-super-secret-jwt-key-2024-change-this

# Admin Configuration
FLUXUS_ADMIN_KEY=admin-approval-key-2025
```

## 🚀 Deployment Steps

### Step 1: Install Dependencies
```bash
npm install
```

Required packages (already in package.json):
- `mysql2` - MySQL database driver
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `@types/bcryptjs` - TypeScript types
- `@types/jsonwebtoken` - TypeScript types

### Step 2: Build for Production
```bash
npm run build
```

✅ **Build Status:** Successfully built with all Fluxus features!

### Step 3: Deploy to IONOS

**Option A: Full Next.js Server (Recommended)**
1. Upload entire project to IONOS
2. Install dependencies: `npm install --production`
3. Set environment variables in IONOS panel (from `.env.local`)
4. Start server: `npm start`

**Option B: Using Node.js on IONOS Plus**
IONOS Plus hosting supports Node.js applications:
1. Use FTP/SFTP to upload:
   - `.next/` directory
   - `public/` directory
   - `node_modules/` directory
   - `package.json`
   - `.env.local` (or configure in IONOS panel)
2. Configure Node.js app in IONOS panel
3. Set entry point to: `.next/standalone/server.js` (if using standalone output)

### Step 4: Verify Database Connection
Once deployed, the first API request will:
1. Connect to IONOS MySQL database
2. Create all required tables automatically
3. Log success messages to console

**Note:** Next.js requires a Node.js server environment. Static HTML export is not supported for Fluxus features.

## 📋 How to Use

### For Admin (You):

1. **Access Admin Panel:**
   - Go to: `https://yourdomain.com/fluxus/admin`
   - Enter admin key: `admin-approval-key-2025`
   - Or direct link: `https://yourdomain.com/fluxus/admin?key=admin-approval-key-2025`

2. **Approve Users:**
   - See list of pending users
   - Click "Approve" to grant access
   - Click "Reject" to remove user

### For Regular Users:

1. **Register:**
   - Go to: `https://yourdomain.com/fluxus`
   - Click "Sign Up"
   - Enter username and password
   - Wait for admin approval

2. **Log In (After Approval):**
   - Go to: `https://yourdomain.com/fluxus`
   - Click "Sign In"
   - Enter credentials
   - Redirected to personal dashboard

3. **Use Dashboard:**
   - Access at: `https://yourdomain.com/fluxus/dashboard`
   - Track mood, steps, exercises, habits, tasks
   - All data is personal and private

## 🔒 Security Features

- ✅ **Passwords:** Hashed with bcrypt (never stored in plain text)
- ✅ **Sessions:** JWT tokens with 7-day expiry
- ✅ **Cookies:** HTTP-only, Secure, SameSite=Strict
- ✅ **Database:** SSL/TLS encrypted connection
- ✅ **Admin:** Secret key required for admin access
- ✅ **Approval:** Users can't access dashboard until approved

## 🗄️ Database Schema

Tables are created automatically on first connection:

### users
- `id` - Primary key
- `username` - Unique username
- `password_hash` - Hashed password
- `approved` - Admin approval status
- `is_admin` - Admin flag
- `created_at`, `updated_at` - Timestamps

### mood_logs
- Tracks daily mood ratings (1-10)
- Links to user via `user_id`

### steps_logs
- Daily step counts
- One entry per user per day

### exercise_logs
- Exercise type, duration, notes
- Multiple entries per day allowed

### habits
- Habit tracking with streaks
- Active/inactive status

### tasks
- Task management
- Difficulty levels, completion status, grading

## 🧪 Testing the Setup

### Test 1: User Registration
```bash
curl -X POST http://localhost:3000/api/fluxus/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}'
```

Expected: `{"success":true,"message":"User registered successfully..."}`

### Test 2: Admin Access
1. Open browser
2. Go to: `http://localhost:3000/fluxus/admin?key=admin-approval-key-2025`
3. Should see pending users list

### Test 3: User Login (After Approval)
```bash
curl -X POST http://localhost:3000/api/fluxus/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}'
```

Expected: `{"success":true,"token":"...","user":{...}}`

## 📊 Database Connection Info

The system will:
1. ✅ Connect to IONOS MySQL on first API request
2. ✅ Create all tables if they don't exist
3. ✅ Use SSL/TLS encryption
4. ✅ Maintain connection pool for performance

Console will show:
```
✅ Database connection established successfully
🔧 Initializing database tables...
✅ Database tables initialized successfully
```

## 🐛 Troubleshooting

### Database Connection Issues:
- Check IONOS database credentials
- Verify database is active in IONOS panel
- Ensure SSL is enabled

### Admin Can't Log In:
- Verify admin key matches: `admin-approval-key-2025`
- Check `.env.local` file has `FLUXUS_ADMIN_KEY`

### User Can't Log In:
- Verify user is approved in admin panel
- Check username/password are correct
- Ensure user exists in database

### Tables Not Created:
- Check database user has CREATE TABLE permissions
- View server logs for error messages
- Manually run SQL from `src/app/fluxus/lib/schema.sql`

## 📝 Important Notes

1. **Admin Key:** The admin key is `admin-approval-key-2025` (from your .env.local)
2. **SSL:** Database connection uses SSL for security
3. **Privacy:** Each user's data is completely separate and private
4. **Approval:** Users cannot access anything until you approve them
5. **Sessions:** Users stay logged in for 7 days

## 🎉 You're All Set!

Your Fluxus application is now fully functional with:
- ✅ User registration and authentication
- ✅ Admin approval workflow
- ✅ Personal user dashboards
- ✅ Complete wellness tracking features
- ✅ Secure IONOS MySQL integration

Just build, deploy, and start approving users!

