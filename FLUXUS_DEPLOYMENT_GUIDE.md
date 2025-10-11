# Fluxus Deployment Guide for IONOS Hosting

This guide will walk you through setting up the complete Fluxus application with a real MySQL database on IONOS hosting.

## Prerequisites

- IONOS web hosting account with MySQL database
- Node.js installed locally (for building)
- Access to your IONOS control panel

## Step 1: Database Setup on IONOS

### 1.1 Create MySQL Database

1. **Log into your IONOS control panel**
2. **Navigate to Databases → MySQL**
3. **Create a new database:**
   - Database name: `fluxus`
   - Username: `fluxus_user` (or your preferred name)
   - Password: Generate a strong password
   - Note down the hostname (usually something like `mysql123.ionos.com`)

### 1.2 Run Database Schema

1. **Access your MySQL database** through phpMyAdmin or MySQL command line
2. **Copy the contents of `src/app/fluxus/lib/schema.sql`**
3. **Execute the SQL commands** to create all tables and the admin user

```sql
-- The schema.sql file contains all the necessary CREATE TABLE statements
-- and creates an admin user with username 'admin' and password 'admin123'
-- IMPORTANT: Change the admin password after first login!
```

### 1.3 Verify Database Setup

Run this query to verify everything is set up correctly:

```sql
SHOW TABLES;
SELECT username, approved, is_admin FROM users WHERE username = 'admin';
```

You should see all 6 tables and the admin user.

## Step 2: Environment Configuration

### 2.1 Create Environment File

1. **Copy `fluxus-env-example.txt` to `.env.local`** in your project root
2. **Fill in your actual database credentials:**

```env
# Database Configuration (IONOS MySQL)
FLUXUS_DB_HOST=mysql123.ionos.com
FLUXUS_DB_USER=fluxus_user
FLUXUS_DB_PASSWORD=your-actual-password
FLUXUS_DB_NAME=fluxus
FLUXUS_DB_PORT=3306
FLUXUS_DB_SSL=true

# JWT Secret (generate a strong random string)
FLUXUS_JWT_SECRET=your-super-secret-jwt-key-change-this

# Admin Configuration
FLUXUS_ADMIN_KEY=your-admin-approval-key
```

### 2.2 Generate Secure Keys

**JWT Secret:** Generate a random string (32+ characters)
```bash
# On Linux/Mac:
openssl rand -base64 32

# Or use an online generator
```

**Admin Key:** Create a secure key for admin operations
```bash
# Example: admin-fluxus-2024-secure-key-xyz789
```

## Step 3: Build and Deploy

### 3.1 Install Dependencies

```bash
npm install
```

### 3.2 Build the Project

```bash
npm run build
```

### 3.3 Create Deployment Package

```bash
npm run deploy:fluxus
```

This creates a `fluxus-deploy/` folder with all necessary files.

### 3.4 Upload to IONOS

1. **Access your IONOS file manager**
2. **Navigate to your subdomain folder** (where `fluxus.malatom.com` points)
3. **Upload the contents of `fluxus-deploy/` folder**
4. **Rename `fluxus.html` to `index.html`**

### 3.5 File Structure on IONOS

Your subdomain folder should look like this:

```
fluxus.malatom.com/
├── index.html (renamed from fluxus.html)
├── fluxus/
│   ├── admin.html
│   └── dashboard.html
├── _next/
│   └── static/ (all CSS/JS files)
└── files/
    └── fluxuslogos/ (logo files)
```

## Step 4: Configure IONOS for Node.js API

### 4.1 Enable Node.js Support

1. **In IONOS control panel, go to Web Hosting → Settings**
2. **Enable Node.js support**
3. **Set Node.js version to 18.x or higher**

### 4.2 Configure API Routes

Since IONOS doesn't support Next.js API routes directly, you have two options:

#### Option A: Use a Separate Node.js Server (Recommended)

1. **Create a separate Node.js server** for API endpoints
2. **Deploy it to a subdomain** like `api-fluxus.malatom.com`
3. **Update API_BASE_URL** in `src/app/fluxus/lib/api-client.ts`

#### Option B: Use IONOS PHP Backend (Alternative)

Convert the API routes to PHP and deploy them to IONOS.

## Step 5: Testing

### 5.1 Test Database Connection

1. **Visit `fluxus.malatom.com`**
2. **Try to register a new account**
3. **Check your database** to see if the user was created

### 5.2 Test Admin Panel

1. **Login with admin credentials:**
   - Username: `admin`
   - Password: `admin123`
2. **Visit `fluxus.malatom.com/admin`**
3. **Approve the test user you created**

### 5.3 Test Dashboard

1. **Login with the approved user**
2. **Visit `fluxus.malatom.com/dashboard`**
3. **Try adding mood, steps, exercises, habits, and tasks**

## Step 6: Security Configuration

### 6.1 Change Default Admin Password

1. **Login as admin**
2. **Change the password** through the admin panel
3. **Update the password hash** in the database

### 6.2 Environment Security

- **Never commit `.env.local`** to version control
- **Use strong, unique passwords**
- **Enable SSL/HTTPS** on your domain
- **Regularly update dependencies**

## Step 7: Monitoring and Maintenance

### 7.1 Database Backups

Set up regular database backups through IONOS:
1. **Go to Databases → MySQL → Backups**
2. **Enable automatic backups**
3. **Set backup frequency** (daily recommended)

### 7.2 Log Monitoring

Monitor application logs for errors:
- **IONOS error logs**
- **Database connection issues**
- **API endpoint failures**

### 7.3 Performance Optimization

- **Monitor database query performance**
- **Optimize slow queries**
- **Consider database indexing** for large datasets

## Troubleshooting

### Common Issues

1. **"Forbidden" Error on Main Page**
   - Ensure `fluxus.html` is renamed to `index.html`
   - Check file permissions

2. **CSS/JS Not Loading**
   - Verify `_next/static/` folder is uploaded
   - Check file paths in browser developer tools

3. **Database Connection Failed**
   - Verify database credentials in `.env.local`
   - Check if MySQL service is running on IONOS
   - Ensure SSL is properly configured

4. **API Endpoints Not Working**
   - Check if Node.js is enabled on IONOS
   - Verify API routes are properly deployed
   - Check server logs for errors

### Getting Help

If you encounter issues:
1. **Check IONOS documentation** for hosting-specific problems
2. **Review application logs** for error details
3. **Test database connection** independently
4. **Verify environment variables** are correctly set

## Next Steps

Once Fluxus is successfully deployed:

1. **Set up Comet API integration** for GPT-5-mini processing
2. **Implement email notifications** for user approvals
3. **Add data export functionality**
4. **Set up analytics and monitoring**
5. **Plan for scaling** as user base grows

## Support

For technical support:
- **IONOS Support:** For hosting and database issues
- **Next.js Documentation:** For framework-specific problems
- **MySQL Documentation:** For database-related issues

---

**Congratulations!** You now have a fully functional Fluxus application running on IONOS with a real MySQL database. Users can register, get approved by admins, and track their wellness data with a beautiful, responsive interface.
