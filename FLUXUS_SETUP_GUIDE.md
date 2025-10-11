# Fluxus Setup & Deployment Guide

## Overview
Fluxus is a personal wellness tracking application that has been integrated into your existing Next.js portfolio project. It provides user authentication with whitelist approval, mood tracking, step counting, habit management, and task organization.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in your project root with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=fluxus
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here

# Admin Configuration
FLUXUS_ADMIN_KEY=your-admin-secret-key-here

# Optional: For production
NODE_ENV=development
```

### 3. Database Setup

#### Option A: Local MariaDB/MySQL
1. Install MariaDB or MySQL on your system
2. Create a database named `fluxus`
3. The application will automatically create all required tables on first run

#### Option B: IONOS Database
1. Log into your IONOS control panel
2. Navigate to Databases → MySQL/MariaDB
3. Create a new database named `fluxus`
4. Note down the connection details (host, user, password, port)
5. Update your `.env.local` file with these credentials

#### Option C: MongoDB Atlas (Alternative)
If you prefer MongoDB, you can modify the database connection in `src/app/fluxus/lib/db.ts` to use MongoDB instead.

### 4. Run the Application
```bash
npm run dev
```

Fluxus will be available at:
- Main app: `http://localhost:3000/fluxus`
- Dashboard: `http://localhost:3000/fluxus/dashboard`
- Admin panel: `http://localhost:3000/fluxus/admin`

## 🏗️ Architecture

### File Structure
```
src/app/fluxus/
├── components/
│   ├── auth/           # Authentication components
│   ├── dashboard/      # Dashboard components
│   └── ui/            # Reusable UI components
├── lib/
│   └── db.ts          # Database connection
├── api/               # API endpoints
├── dashboard/         # Dashboard page
├── admin/             # Admin panel
└── page.tsx           # Main auth page
```

### Database Schema
- **users**: User accounts with approval status
- **mood_logs**: Daily mood tracking (1-10 scale)
- **steps_logs**: Daily step counts
- **exercise_logs**: Exercise activities
- **habits**: User-defined habits
- **habit_completions**: Daily habit completion tracking
- **tasks**: Daily tasks with difficulty and grading

## 🔐 Authentication System

### User Registration Flow
1. User registers with username/password
2. Account is created with `approved = false`
3. Admin reviews and approves/rejects account
4. Approved users can log in normally

### Admin Access
- Access admin panel at `/fluxus/admin`
- Use the `FLUXUS_ADMIN_KEY` from your environment variables
- Approve or reject pending user registrations

## 🌐 Deployment to IONOS

### 1. Build the Application
```bash
npm run build
```

### 2. Configure IONOS Webspace
1. Log into your IONOS control panel
2. Navigate to Webspace → Domains
3. Add a subdomain: `fluxus.malatom.com`
4. Point it to a subfolder in your webspace (e.g., `/fluxus`)

### 3. Upload Files
1. Upload the entire project to your IONOS webspace
2. Ensure the Fluxus app is in the `/fluxus` subfolder
3. Set up the database connection using IONOS MySQL/MariaDB

### 4. Environment Variables
Set the environment variables in your IONOS hosting environment:
- Database credentials for your IONOS database
- JWT secret key
- Admin key for user approval

### 5. Database Connection
The app will automatically connect to your IONOS database and create all necessary tables.

## 🔧 Configuration Options

### Customization
- **Colors**: Modify the color scheme in `globals.css`
- **Features**: Enable/disable specific tracking features
- **UI**: Customize the dashboard layout and components

### Security
- **JWT Secret**: Use a strong, unique secret key
- **Admin Key**: Choose a secure admin access key
- **Database**: Use strong database passwords

## 📱 Features

### Dashboard Overview
- **Mood Tracking**: Rate your day 1-10 with notes
- **Step Counting**: Log daily step counts with progress bars
- **Habit Management**: Create habits with streak tracking
- **Task Organization**: Manage daily tasks with difficulty levels

### User Experience
- **Responsive Design**: Works on all device sizes
- **Modern UI**: Clean, intuitive interface with animations
- **Real-time Updates**: Instant feedback on all actions

## 🚨 Troubleshooting

### Common Issues

#### Database Connection Failed
- Verify database credentials in `.env.local`
- Ensure database server is running
- Check firewall settings

#### Authentication Errors
- Verify JWT_SECRET is set correctly
- Check token expiration settings
- Ensure cookies are enabled

#### Admin Access Issues
- Verify FLUXUS_ADMIN_KEY is set correctly
- Check admin panel URL access
- Ensure proper authorization headers

### Debug Mode
Enable debug logging by setting `NODE_ENV=development` in your environment variables.

## 🔄 Updates & Maintenance

### Regular Tasks
1. **Database Backups**: Regular backups of your Fluxus database
2. **Security Updates**: Keep dependencies updated
3. **User Management**: Regular review of pending user approvals

### Monitoring
- Check application logs for errors
- Monitor database performance
- Track user activity and engagement

## 📞 Support

For technical support or questions about Fluxus:
1. Check the application logs
2. Verify environment configuration
3. Test database connectivity
4. Review API endpoint responses

## 🎯 Next Steps

### Phase 2 Features (Future)
- Email notifications for account approvals
- Advanced analytics and reporting
- Social features and sharing
- Mobile app development
- Integration with fitness devices

### Customization Ideas
- Brand colors and themes
- Additional tracking categories
- Custom dashboard widgets
- Advanced habit algorithms

---

**Fluxus** - Your personal wellness companion, seamlessly integrated into your portfolio website.
