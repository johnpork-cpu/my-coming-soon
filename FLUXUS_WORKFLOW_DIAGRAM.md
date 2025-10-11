# Fluxus - Complete Workflow

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         YOUR WEBSITE                             │
│                   https://yourdomain.com                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐       │
│  │  Main Site    │  │    Fluxus     │  │     Admin     │       │
│  │      /        │  │   /fluxus     │  │ /fluxus/admin │       │
│  │               │  │               │  │               │       │
│  │  • Home       │  │  • Login      │  │  • Approve    │       │
│  │  • About      │  │  • Register   │  │  • Reject     │       │
│  │  • AI Tools   │  │  • Dashboard  │  │  • Manage     │       │
│  └───────────────┘  └───────────────┘  └───────────────┘       │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ API Requests
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Next.js Server                              │
│                     (Node.js + API Routes)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Authentication APIs:                                            │
│  • POST /api/fluxus/auth/register  → Register new user          │
│  • POST /api/fluxus/auth/login     → User login                 │
│  • POST /api/fluxus/auth/logout    → User logout                │
│  • GET  /api/fluxus/auth/verify    → Verify session             │
│                                                                   │
│  Admin APIs:                                                     │
│  • GET  /api/fluxus/admin/pending-users  → List pending         │
│  • POST /api/fluxus/admin/approve-user   → Approve user         │
│  • POST /api/fluxus/admin/reject-user    → Reject user          │
│                                                                   │
│  User Data APIs:                                                 │
│  • GET  /api/fluxus/dashboard      → Dashboard data             │
│  • GET/POST /api/fluxus/mood       → Mood tracking              │
│  • GET/POST /api/fluxus/steps      → Step counting              │
│  • GET/POST /api/fluxus/exercises  → Exercise logging           │
│  • GET/POST /api/fluxus/habits     → Habit tracking             │
│  • GET/POST /api/fluxus/tasks      → Task management            │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ SQL Queries (SSL/TLS)
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                  IONOS MySQL 8.0 Database                        │
│              db14710790.hosting-data.io:3306                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Tables:                                                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐   │
│  │     users       │  │   mood_logs     │  │  steps_logs  │   │
│  │─────────────────│  │─────────────────│  │──────────────│   │
│  │ id              │  │ id              │  │ id           │   │
│  │ username        │  │ user_id  ───────┼──┤ user_id      │   │
│  │ password_hash   │  │ mood_value      │  │ steps        │   │
│  │ approved        │  │ note            │  │ date         │   │
│  │ is_admin        │  │ created_at      │  │ created_at   │   │
│  │ created_at      │  └─────────────────┘  └──────────────┘   │
│  │ updated_at      │                                            │
│  └─────────────────┘                                            │
│          │                                                       │
│          │                                                       │
│  ┌───────┴────────┐  ┌─────────────────┐  ┌──────────────┐   │
│  │ exercise_logs  │  │     habits      │  │    tasks     │   │
│  │────────────────│  │─────────────────│  │──────────────│   │
│  │ id             │  │ id              │  │ id           │   │
│  │ user_id        │  │ user_id         │  │ user_id      │   │
│  │ type           │  │ habit_name      │  │ title        │   │
│  │ duration       │  │ status          │  │ difficulty   │   │
│  │ note           │  │ streak_count    │  │ status       │   │
│  │ created_at     │  │ created_at      │  │ note         │   │
│  └────────────────┘  └─────────────────┘  └──────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## 🔄 User Registration Flow

```
┌──────────────┐
│   New User   │
└──────┬───────┘
       │
       │ 1. Opens /fluxus
       ▼
┌──────────────────┐
│  Register Form   │
│  • Username      │
│  • Password      │
│  • Confirm Pass  │
└──────┬───────────┘
       │
       │ 2. Clicks "Sign Up"
       ▼
┌────────────────────────────┐
│  POST /api/fluxus/auth/    │
│       /register            │
│                            │
│  • Hash password (bcrypt)  │
│  • Save to database        │
│  • Set approved = FALSE    │
└──────┬─────────────────────┘
       │
       │ 3. Registration Success
       ▼
┌──────────────────────────────┐
│  "Your account is pending    │
│   approval. Please wait."    │
└──────────────────────────────┘

       ⏰ User waits...

┌──────────────┐
│    Admin     │
└──────┬───────┘
       │
       │ 4. Opens /fluxus/admin
       │    with key: admin-approval-key-2025
       ▼
┌────────────────────────────┐
│  GET /api/fluxus/admin/    │
│      /pending-users        │
│                            │
│  • Verify admin key        │
│  • Fetch pending users     │
└──────┬─────────────────────┘
       │
       │ 5. Shows pending user
       ▼
┌──────────────────────────────┐
│  Admin Panel                 │
│  ┌────────────────────────┐  │
│  │ testuser               │  │
│  │ Registered: 2025-10-11 │  │
│  │ [Approve] [Reject]     │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
       │
       │ 6. Clicks "Approve"
       ▼
┌────────────────────────────┐
│  POST /api/fluxus/admin/   │
│       /approve-user        │
│                            │
│  • Verify admin key        │
│  • Set approved = TRUE     │
│  • Update database         │
└──────┬─────────────────────┘
       │
       │ 7. Approval Complete
       ▼
┌──────────────────────────────┐
│  "User approved successfully"│
└──────────────────────────────┘

       ✅ User can now log in!

┌──────────────┐
│     User     │
└──────┬───────┘
       │
       │ 8. Opens /fluxus
       │    Clicks "Sign In"
       ▼
┌──────────────────┐
│   Login Form     │
│  • Username      │
│  • Password      │
└──────┬───────────┘
       │
       │ 9. Clicks "Sign In"
       ▼
┌────────────────────────────┐
│  POST /api/fluxus/auth/    │
│        /login              │
│                            │
│  • Verify username exists  │
│  • Check approved = TRUE   │
│  • Verify password (bcrypt)│
│  • Generate JWT token      │
│  • Set HTTP-only cookie    │
└──────┬─────────────────────┘
       │
       │ 10. Login Success
       ▼
┌────────────────────────────┐
│  Redirect to:              │
│  /fluxus/dashboard         │
└────────────────────────────┘
```

## 🎯 Dashboard Access Flow

```
┌──────────────────┐
│  Logged In User  │
└────────┬─────────┘
         │
         │ Opens /fluxus/dashboard
         ▼
┌──────────────────────────────┐
│  Dashboard Page Loads        │
│  • Reads JWT from cookie     │
└────────┬─────────────────────┘
         │
         │ Makes API request
         ▼
┌────────────────────────────────┐
│  GET /api/fluxus/dashboard     │
│                                │
│  • Verify JWT token            │
│  • Extract user_id from token  │
└────────┬───────────────────────┘
         │
         │ Fetch user's personal data
         ▼
┌─────────────────────────────────────────┐
│  Database Queries (filtered by user_id) │
│                                          │
│  SELECT * FROM mood_logs                │
│    WHERE user_id = ? AND date = TODAY   │
│                                          │
│  SELECT * FROM steps_logs               │
│    WHERE user_id = ? AND date = TODAY   │
│                                          │
│  SELECT * FROM exercise_logs            │
│    WHERE user_id = ?                    │
│    ORDER BY created_at DESC LIMIT 10    │
│                                          │
│  SELECT * FROM habits                   │
│    WHERE user_id = ?                    │
│                                          │
│  SELECT * FROM tasks                    │
│    WHERE user_id = ? AND status='pending'│
└────────┬────────────────────────────────┘
         │
         │ Return data
         ▼
┌──────────────────────────────┐
│  Dashboard Displays:         │
│  ┌──────────────────────┐   │
│  │ 😊 Today's Mood: 8/10│   │
│  └──────────────────────┘   │
│  ┌──────────────────────┐   │
│  │ 👣 Steps: 5,234      │   │
│  └──────────────────────┘   │
│  ┌──────────────────────┐   │
│  │ 🏃 Recent Exercises  │   │
│  │ • Run: 30 min        │   │
│  │ • Yoga: 20 min       │   │
│  └──────────────────────┘   │
│  ┌──────────────────────┐   │
│  │ ✅ Active Habits     │   │
│  │ • Meditation (7 day) │   │
│  │ • Reading (14 day)   │   │
│  └──────────────────────┘   │
│  ┌──────────────────────┐   │
│  │ 📝 Pending Tasks     │   │
│  │ • Task 1             │   │
│  │ • Task 2             │   │
│  └──────────────────────┘   │
└──────────────────────────────┘
```

## 🔐 Security Layer

```
Every API Request Goes Through:

┌────────────────────────────┐
│  1. Authentication Check   │
│  • JWT token valid?        │
│  • User approved?          │
│  • Admin key (if admin)?   │
└────────┬───────────────────┘
         │
         │ ✅ Authorized
         ▼
┌────────────────────────────┐
│  2. Data Isolation         │
│  • Filter by user_id       │
│  • User can only see       │
│    their own data          │
└────────┬───────────────────┘
         │
         │ ✅ Isolated
         ▼
┌────────────────────────────┐
│  3. Secure Connection      │
│  • SSL/TLS to database     │
│  • Encrypted transmission  │
└────────┬───────────────────┘
         │
         │ ✅ Secure
         ▼
┌────────────────────────────┐
│  4. Return Data            │
└────────────────────────────┘
```

## 📊 Database Relationships

```
users (id)
  │
  ├─→ mood_logs (user_id)
  │     └─ Tracks: mood_value, note, timestamp
  │
  ├─→ steps_logs (user_id)
  │     └─ Tracks: steps, date (unique per day)
  │
  ├─→ exercise_logs (user_id)
  │     └─ Tracks: type, duration, note
  │
  ├─→ habits (user_id)
  │     ├─ Tracks: habit_name, status, streak_count
  │     │
  │     └─→ habit_completions (habit_id)
  │           └─ Tracks: completed_date
  │
  └─→ tasks (user_id)
        └─ Tracks: title, difficulty, status, grade
```

## 🎯 Key Points

1. **Privacy:** Each user's data is completely isolated
2. **Security:** JWT tokens + bcrypt + SSL encryption
3. **Approval:** Admin must approve before user can access
4. **Automatic:** Database tables created automatically
5. **Personal:** Dashboard shows only user's own data

## 🚀 Ready to Deploy!

Your Fluxus system is fully functional and secure. Deploy to IONOS and start managing your wellness tracking platform!

