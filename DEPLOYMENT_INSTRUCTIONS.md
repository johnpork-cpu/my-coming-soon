# 🚀 Fluxus Deployment Instructions

## 📋 Overview
You need to deploy TWO parts:
1. **Frontend** (static website) → `fluxus.malatom.com`
2. **API Server** (Node.js backend) → `api.malatom.com`

---

## 🌐 Step 1: Deploy Frontend to fluxus.malatom.com

### Upload Files:
1. Go to your IONOS control panel
2. Navigate to `fluxus.malatom.com` 
3. **Upload the entire `/out` folder contents** to the root directory
4. Make sure `index.html` is in the root folder

### Files to upload:
```
/out/
├── index.html
├── _next/
├── files/
├── fluxus/
└── ... (all other files)
```

---

## 🔧 Step 2: Create API Subdomain

### Create New Subdomain:
1. In IONOS control panel, create a new subdomain: `api.malatom.com`
2. Choose **Node.js hosting** if available, or regular hosting

---

## 📡 Step 3: Deploy API Server to api.malatom.com

### Upload Files:
Upload the entire `/fluxus-api-deploy/` folder contents to `api.malatom.com`:

```
/fluxus-api-deploy/
├── fluxus-server.js
├── package.json
└── .env.local
```

### Install Dependencies:
1. SSH into your `api.malatom.com` server (or use IONOS file manager)
2. Run: `npm install`
3. Start the server: `npm start`

### Set up Auto-Start:
- Configure the server to auto-start on boot
- Use PM2 or similar process manager if available

---

## 🔍 Step 4: Test Everything

### Test Frontend:
1. Visit: `https://fluxus.malatom.com`
2. Should see the Fluxus login page

### Test API:
1. Visit: `https://api.malatom.com/api/fluxus/auth/verify`
2. Should see: `{"success":false,"error":"Access token required"}`

### Test Registration:
1. Try to register on `https://fluxus.malatom.com`
2. Should work without connection errors

---

## 🚨 Troubleshooting

### If registration still shows connection errors:
1. Check if `api.malatom.com` is accessible
2. Verify the API server is running
3. Check CORS settings in `fluxus-server.js`

### If database connection fails:
1. Verify `.env.local` has correct IONOS database credentials
2. Check if external database access is enabled in IONOS
3. Verify the database hostname is correct

---

## 📞 Next Steps After Deployment

1. **Test user registration**
2. **Test admin login** (username: `admin`, password from your database)
3. **Test dashboard functionality**
4. **Monitor server logs** for any errors

---

**Good luck! 🍀 Let me know if you encounter any issues during deployment.**
