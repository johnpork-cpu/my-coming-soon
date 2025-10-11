// Simple Node.js server for Fluxus API endpoints
// Deploy this to IONOS as a separate Node.js application

const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config({ path: '.env.local' });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: '*',  // More permissive for development
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  preflightContinue: true,
  optionsSuccessStatus: 204
}));
app.use(express.json());

// Database configuration
const dbConfig = {
  host: process.env.FLUXUS_DB_HOST,
  user: process.env.FLUXUS_DB_USER,
  password: process.env.FLUXUS_DB_PASSWORD,
  database: process.env.FLUXUS_DB_NAME,
  port: process.env.FLUXUS_DB_PORT || 3306,
  ssl: process.env.FLUXUS_DB_SSL === 'true' ? { rejectUnauthorized: false } : false
};

// Database connection pool
let pool;

async function initDatabase() {
  try {
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    
    // Test connection
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

// Auth middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  jwt.verify(token, process.env.FLUXUS_JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

function authenticateAdmin(req, res, next) {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ success: false, error: 'Admin access required' });
  }
  next();
}

// Auth routes
app.post('/api/fluxus/auth/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Username and password are required'
      });
    }

    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({
        success: false,
        error: 'Username must be between 3 and 20 characters'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long'
      });
    }

    // Check if user exists
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'Username already exists'
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const [result] = await pool.execute(
      'INSERT INTO users (username, password_hash, approved) VALUES (?, ?, ?)',
      [username, passwordHash, false]
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Your account is pending approval.'
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

app.post('/api/fluxus/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        error: 'Username and password are required'
      });
    }

    // Find user
    const [users] = await pool.execute(
      'SELECT id, username, password_hash, approved, is_admin FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const user = users[0];

    // Check if approved
    if (!user.approved) {
      return res.status(403).json({
        success: false,
        error: 'Your account is pending approval. Please wait for admin approval.'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Generate token
    const token = jwt.sign(
      { 
        userId: user.id, 
        username: user.username,
        isAdmin: user.is_admin 
      },
      process.env.FLUXUS_JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        approved: user.approved,
        is_admin: user.is_admin
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Dashboard route
app.get('/api/fluxus/dashboard', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const today = new Date().toISOString().split('T')[0];

    // Get today's mood
    const [todayMoods] = await pool.execute(
      `SELECT * FROM moods 
       WHERE user_id = ? AND DATE(created_at) = ? 
       ORDER BY created_at DESC LIMIT 1`,
      [userId, today]
    );

    // Get today's steps
    const [todaySteps] = await pool.execute(
      `SELECT * FROM steps 
       WHERE user_id = ? AND date = ?`,
      [userId, today]
    );

    // Get recent exercises
    const [recentExercises] = await pool.execute(
      `SELECT * FROM exercises 
       WHERE user_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       ORDER BY created_at DESC LIMIT 10`,
      [userId]
    );

    // Get today's habits
    const [todayHabits] = await pool.execute(
      `SELECT * FROM habits 
       WHERE user_id = ? AND DATE(created_at) = ?
       ORDER BY created_at DESC`,
      [userId, today]
    );

    // Get pending tasks
    const [pendingTasks] = await pool.execute(
      `SELECT * FROM tasks 
       WHERE user_id = ? AND status = 'pending'
       ORDER BY created_at DESC`,
      [userId]
    );

    // Get completed tasks
    const [completedTasks] = await pool.execute(
      `SELECT * FROM tasks 
       WHERE user_id = ? AND status = 'completed' 
       AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
       ORDER BY created_at DESC LIMIT 10`,
      [userId]
    );

    // Calculate habit streaks
    const habitStreaks = {};
    const [habitNames] = await pool.execute(
      `SELECT DISTINCT habit_name FROM habits WHERE user_id = ?`,
      [userId]
    );

    for (const { habit_name } of habitNames) {
      const [streakData] = await pool.execute(
        `SELECT created_at, status FROM habits 
         WHERE user_id = ? AND habit_name = ?
         ORDER BY created_at DESC`,
        [userId, habit_name]
      );

      let streak = 0;
      let currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);

      for (const entry of streakData) {
        const entryDate = new Date(entry.created_at);
        entryDate.setHours(0, 0, 0, 0);
        
        const daysDiff = Math.floor((currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === streak && entry.status === 'completed') {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
        } else if (daysDiff === streak + 1 && entry.status === 'completed') {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
        } else {
          break;
        }
      }

      habitStreaks[habit_name] = streak;
    }

    const dashboardData = {
      todayMood: todayMoods[0] || null,
      todaySteps: todaySteps[0] || null,
      recentExercises,
      todayHabits,
      pendingTasks,
      completedTasks,
      habitStreaks
    };

    res.json({
      success: true,
      data: dashboardData
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Admin routes
app.get('/api/fluxus/admin/pending-users', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const [pendingUsers] = await pool.execute(
      `SELECT id, username, approved, is_admin, created_at, updated_at 
       FROM users 
       WHERE approved = FALSE 
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      data: pendingUsers
    });

  } catch (error) {
    console.error('Get pending users error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

app.post('/api/fluxus/admin/approve-user', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    const [result] = await pool.execute(
      'UPDATE users SET approved = TRUE, updated_at = NOW() WHERE id = ?',
      [userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User approved successfully'
    });

  } catch (error) {
    console.error('Approve user error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

app.post('/api/fluxus/admin/reject-user', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User rejected and removed successfully'
    });

  } catch (error) {
    console.error('Reject user error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
async function startServer() {
  await initDatabase();
  
  app.listen(PORT, () => {
    console.log(`🚀 Fluxus API server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
  });
}

startServer().catch(console.error);
