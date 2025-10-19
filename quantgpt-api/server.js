import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

// Import file processors
import { processFile } from './utils/fileProcessor.js';
import { SessionManager } from './utils/sessionManager.js';

// Load environment variables
dotenv.config();

// Get __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3003;

// Initialize CometAPI client (OpenAI-compatible)
const COMETAPI_BASE_URL = 'https://api.cometapi.com/v1';
const COMETAPI_KEY = process.env.COMET_API_KEY;

// Create axios instance for CometAPI
const cometAPIClient = axios.create({
  baseURL: COMETAPI_BASE_URL,
  headers: {
    'Authorization': `Bearer ${COMETAPI_KEY}`,
    'Content-Type': 'application/json',
  },
});

// Initialize session manager
const sessionManager = new SessionManager();

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration - handle both development and production
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
  : ['http://localhost:3002', 'http://localhost:3000'];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, postman)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${uuidv4()}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB limit (for images and documents)
  },
  fileFilter: (req, file, cb) => {
    // Accept all file types - AI will handle them appropriately
    cb(null, true);
  },
});

// Available models configuration (CometAPI models)
const AVAILABLE_MODELS = [
  {
    id: 'gpt-5-nano',
    name: 'GPT-5 Nano',
    description: 'Latest nano model, ultra-fast and efficient',
    maxTokens: 16000,
    provider: 'CometAPI',
    category: 'OpenAI',
    logo: 'openai-green.png',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    description: 'Optimized GPT-4 for general tasks',
    maxTokens: 128000,
    provider: 'CometAPI',
    category: 'OpenAI',
    logo: 'openai-ai.png',
  },
  {
    id: 'gpt-4o-all',
    name: 'GPT-4o All',
    description: 'Advanced GPT-4o with enhanced capabilities',
    maxTokens: 128000,
    provider: 'CometAPI',
    category: 'OpenAI',
    logo: 'openaiplus-purple.png',
  },
  {
    id: 'grok-4-fast-reasoning',
    name: 'Grok 4 Fast',
    description: 'X.AI Grok 4 with fast reasoning capabilities',
    maxTokens: 32000,
    provider: 'CometAPI',
    category: 'X.AI',
    logo: 'grok-xai.png',
  },
  {
    id: 'claude-haiku-4-5-20251001',
    name: 'Claude Haiku 4.5',
    description: 'Anthropic Claude Haiku - Fast and efficient',
    maxTokens: 48000,
    provider: 'CometAPI',
    category: 'Anthropic',
    logo: 'Anthropic-AI.png',
  },
  {
    id: 'gemini-2.5-flash-thinking',
    name: 'Gemini 2.5 Flash',
    description: 'Google Gemini with enhanced thinking',
    maxTokens: 32000,
    provider: 'CometAPI',
    category: 'Google',
    logo: 'google-ai.png',
  },
  {
    id: 'deepseek-reasoner',
    name: 'DeepSeek Reasoner',
    description: 'DeepSeek reasoning model',
    maxTokens: 16000,
    provider: 'CometAPI',
    category: 'DeepSeek',
    logo: 'deepseek-logo.png',
  },
  {
    id: 'qwen3-max-preview',
    name: 'Qwen 3 Max',
    description: 'Alibaba Qwen 3 Max preview model',
    maxTokens: 32000,
    provider: 'CometAPI',
    category: 'Alibaba',
    logo: 'aliyun-ai.png',
  },
];

// ============================================
// ROUTES
// ============================================

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

/**
 * Get available models
 */
app.get('/api/models', (req, res) => {
  res.json({
    models: AVAILABLE_MODELS,
  });
});

/**
 * Create a new chat session
 */
app.post('/api/session', (req, res) => {
  try {
    const sessionId = sessionManager.createSession();
    
    console.log(`[Session] Created new session: ${sessionId}`);
    
    res.json({ sessionId });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

/**
 * Get chat history for a session
 */
app.get('/api/history/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    const messages = sessionManager.getMessages(sessionId);
    
    res.json({ messages });
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
});

/**
 * Upload and process files
 */
app.post('/api/upload', upload.array('files', 5), async (req, res) => {
  try {
    const { sessionId } = req.body;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    // Process each file
    const processedFiles = [];
    for (const file of files) {
      try {
        const content = await processFile(file.path, file.mimetype);
        
        const fileData = {
          id: uuidv4(),
          name: file.originalname,
          type: file.mimetype,
          content,
          uploadedAt: new Date().toISOString(),
        };

        processedFiles.push(fileData);
        
        // Store file data in session context
        sessionManager.addFileContext(sessionId, fileData);
        
        console.log(`[File] Uploaded: ${file.originalname} (${file.size} bytes)`);
      } catch (error) {
        console.error(`Error processing file ${file.originalname}:`, error);
      }
    }

    res.json({
      fileIds: processedFiles.map(f => f.id),
      files: processedFiles,
    });
  } catch (error) {
    console.error('Error uploading files:', error);
    res.status(500).json({ error: error.message || 'Failed to upload files' });
  }
});

/**
 * Main chat endpoint - Uses CometAPI
 */
app.post('/api/chat', upload.array('files', 5), async (req, res) => {
  try {
    const {
      message,
      sessionId,
      model = 'gpt-4o',
      temperature = 0.7,
      systemPrompt,
    } = req.body;

    // Validation
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!sessionId) {
      return res.status(400).json({ error: 'Session ID is required' });
    }

    if (!COMETAPI_KEY) {
      return res.status(500).json({ error: 'CometAPI key not configured. Please set COMET_API_KEY in .env file.' });
    }

    // Ensure session exists
    if (!sessionManager.sessionExists(sessionId)) {
      sessionManager.createSession(sessionId);
    }

    // Process uploaded files if any
    const files = req.files;
    let fileContext = '';
    
    if (files && files.length > 0) {
      console.log(`[Chat] Processing ${files.length} uploaded files`);
      for (const file of files) {
        try {
          console.log(`[File] Processing: ${file.originalname} (${file.mimetype})`);
          
          // For images, we'll include them as base64 in the message
          if (file.mimetype.startsWith('image/')) {
            const imageBuffer = await fs.readFile(file.path);
            const base64Image = imageBuffer.toString('base64');
            fileContext += `\n\n--- Image: ${file.originalname} ---\n[Image file: ${file.originalname} (${file.mimetype})]\n--- End of ${file.originalname} ---\n`;
          } else {
            // For text-based files, extract content
            const content = await processFile(file.path, file.mimetype);
            fileContext += `\n\n--- Content from ${file.originalname} ---\n${content}\n--- End of ${file.originalname} ---\n`;
          }
          
          // Clean up file after processing
          await fs.unlink(file.path);
          console.log(`[File] Successfully processed: ${file.originalname}`);
        } catch (error) {
          console.error(`Error processing file ${file.originalname}:`, error);
          // Still include file reference even if processing fails
          fileContext += `\n\n--- File: ${file.originalname} ---\n[File uploaded but could not be processed: ${file.originalname}]\n--- End of ${file.originalname} ---\n`;
        }
      }
    }

    // Get file context from session
    const sessionFiles = sessionManager.getFileContext(sessionId);
    if (sessionFiles && sessionFiles.length > 0) {
      sessionFiles.forEach(file => {
        fileContext += `\n\n--- Content from ${file.name} ---\n${file.content}\n--- End of ${file.name} ---\n`;
      });
    }

    // Build conversation history
    const conversationHistory = sessionManager.getMessages(sessionId);
    
    // Construct messages for CometAPI (OpenAI-compatible format)
    const messages = [];
    
    // Add system prompt
    const defaultSystemPrompt = `You are quantGPT, a helpful AI assistant created by Malatom. You are knowledgeable, precise, and friendly. When analyzing files or code, provide detailed and actionable insights.`;
    messages.push({
      role: 'system',
      content: systemPrompt || defaultSystemPrompt,
    });

    // Add file context if available
    if (fileContext) {
      messages.push({
        role: 'system',
        content: `The user has provided the following file(s) for context:\n${fileContext}`,
      });
    }

    // Add conversation history
    conversationHistory.forEach(msg => {
      messages.push({
        role: msg.role,
        content: msg.content,
      });
    });

    // Add current user message
    messages.push({
      role: 'user',
      content: message,
    });

    console.log(`[Chat] Session: ${sessionId}, Model: ${model}, Messages: ${messages.length}`);

    // Call CometAPI
    const startTime = Date.now();
    const response = await cometAPIClient.post('/chat/completions', {
      model,
      messages,
      temperature: parseFloat(temperature),
      max_tokens: 2000,
      stream: false,
    });
    const endTime = Date.now();

    const assistantMessage = response.data.choices[0].message.content;
    
    // Store messages in session
    sessionManager.addMessage(sessionId, {
      role: 'user',
      content: message,
      timestamp: Date.now(),
    });
    
    sessionManager.addMessage(sessionId, {
      role: 'assistant',
      content: assistantMessage,
      timestamp: Date.now(),
    });

    console.log(`[Chat] Response generated in ${endTime - startTime}ms`);

    res.json({
      response: assistantMessage,
      sessionId,
      model,
      usage: {
        promptTokens: response.data.usage?.prompt_tokens || 0,
        completionTokens: response.data.usage?.completion_tokens || 0,
        totalTokens: response.data.usage?.total_tokens || 0,
      },
    });
  } catch (error) {
    console.error('Error in chat endpoint:', error.response?.data || error.message);
    
    // Handle CometAPI-specific errors
    if (error.response) {
      return res.status(error.response.status || 500).json({
        error: error.response.data?.error?.message || error.response.data?.error || 'CometAPI request failed',
        details: error.response.data,
      });
    }
    
    res.status(500).json({
      error: error.message || 'Failed to process chat request',
    });
  }
});

/**
 * Clear session
 */
app.delete('/api/session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    sessionManager.clearSession(sessionId);
    
    console.log(`[Session] Cleared session: ${sessionId}`);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error clearing session:', error);
    res.status(500).json({ error: 'Failed to clear session' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size exceeds 10MB limit' });
    }
    return res.status(400).json({ error: err.message });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  const portDisplay = PORT.toString().padEnd(4);
  const envDisplay = (process.env.NODE_ENV || 'development').padEnd(11);
  
  console.log(`
╔════════════════════════════════════════╗
║         quantGPT API Server            ║
║                                        ║
║  Status: Running                       ║
║  Port: ${portDisplay}                       ║
║  Environment: ${envDisplay}        ║
║                                        ║
║  CometAPI: ${COMETAPI_KEY ? '✓ Connected' : '✗ Not configured'}       ║
║  Base URL: api.cometapi.com/v1         ║
╚════════════════════════════════════════╝
  `);
  
  if (!COMETAPI_KEY) {
    console.warn(`
⚠️  WARNING: CometAPI key not configured!
   Please set COMET_API_KEY in your .env file.
   The API will not function without it.
`);
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

