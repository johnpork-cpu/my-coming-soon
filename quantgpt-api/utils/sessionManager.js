import { v4 as uuidv4 } from 'uuid';

/**
 * Session Manager - Manages chat sessions and conversation history
 */
export class SessionManager {
  constructor() {
    this.sessions = new Map();
    this.sessionTimeout = 60 * 60 * 1000; // 1 hour
    
    // Clean up old sessions every 10 minutes
    setInterval(() => this.cleanupOldSessions(), 10 * 60 * 1000);
  }

  /**
   * Create a new session
   * @param {string} customId - Optional custom session ID
   * @returns {string} - Session ID
   */
  createSession(customId = null) {
    const sessionId = customId || uuidv4();
    
    this.sessions.set(sessionId, {
      id: sessionId,
      messages: [],
      files: [],
      metadata: {},
      createdAt: Date.now(),
      lastActivity: Date.now(),
    });
    
    return sessionId;
  }

  /**
   * Check if session exists
   */
  sessionExists(sessionId) {
    return this.sessions.has(sessionId);
  }

  /**
   * Get session by ID
   */
  getSession(sessionId) {
    const session = this.sessions.get(sessionId);
    
    if (session) {
      session.lastActivity = Date.now();
    }
    
    return session;
  }

  /**
   * Add message to session
   */
  addMessage(sessionId, message) {
    let session = this.getSession(sessionId);
    
    if (!session) {
      this.createSession(sessionId);
      session = this.getSession(sessionId);
    }
    
    session.messages.push({
      ...message,
      timestamp: message.timestamp || Date.now(),
    });
    
    session.lastActivity = Date.now();
  }

  /**
   * Get all messages for a session
   */
  getMessages(sessionId) {
    const session = this.getSession(sessionId);
    return session ? session.messages : [];
  }

  /**
   * Add file context to session
   */
  addFileContext(sessionId, fileData) {
    let session = this.getSession(sessionId);
    
    if (!session) {
      this.createSession(sessionId);
      session = this.getSession(sessionId);
    }
    
    session.files.push(fileData);
    session.lastActivity = Date.now();
  }

  /**
   * Get file context for a session
   */
  getFileContext(sessionId) {
    const session = this.getSession(sessionId);
    return session ? session.files : [];
  }

  /**
   * Set session metadata
   */
  setMetadata(sessionId, key, value) {
    const session = this.getSession(sessionId);
    
    if (session) {
      session.metadata[key] = value;
      session.lastActivity = Date.now();
    }
  }

  /**
   * Get session metadata
   */
  getMetadata(sessionId, key) {
    const session = this.getSession(sessionId);
    return session ? session.metadata[key] : null;
  }

  /**
   * Clear a session
   */
  clearSession(sessionId) {
    this.sessions.delete(sessionId);
  }

  /**
   * Clean up old sessions
   */
  cleanupOldSessions() {
    const now = Date.now();
    const expiredSessions = [];
    
    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.lastActivity > this.sessionTimeout) {
        expiredSessions.push(sessionId);
      }
    }
    
    expiredSessions.forEach(sessionId => {
      this.sessions.delete(sessionId);
      console.log(`Session ${sessionId} expired and removed`);
    });
    
    if (expiredSessions.length > 0) {
      console.log(`Cleaned up ${expiredSessions.length} expired session(s)`);
    }
  }

  /**
   * Get all active sessions
   */
  getActiveSessions() {
    return Array.from(this.sessions.keys());
  }

  /**
   * Get session count
   */
  getSessionCount() {
    return this.sessions.size;
  }
}

