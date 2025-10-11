import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';
import { User } from './models';

// JWT configuration
const JWT_SECRET = process.env.FLUXUS_JWT_SECRET || 'your-secret-key-change-this';
const JWT_EXPIRES_IN = '7d';

// Password hashing
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// JWT token functions
export function generateToken(user: Omit<User, 'password_hash'>): string {
  return jwt.sign(
    { 
      userId: user.id, 
      username: user.username,
      isAdmin: user.is_admin 
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

export function verifyToken(token: string): { userId: number; username: string; isAdmin: boolean } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; username: string; isAdmin: boolean };
    return {
      userId: decoded.userId,
      username: decoded.username,
      isAdmin: decoded.isAdmin
    };
  } catch {
    return null;
  }
}

// Authentication middleware for API routes
export function authenticateRequest(request: NextRequest): { userId: number; username: string; isAdmin: boolean } | null {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  return verifyToken(token);
}

// Admin authentication middleware
export function authenticateAdmin(request: NextRequest): { userId: number; username: string; isAdmin: boolean } | null {
  // Check for admin key first
  const authHeader = request.headers.get('authorization');
  const adminKey = process.env.FLUXUS_ADMIN_KEY || 'admin-approval-key-2025';
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    
    // Check if it's the admin key
    if (token === adminKey) {
      return { userId: 0, username: 'admin', isAdmin: true };
    }
    
    // Otherwise try JWT authentication
    const auth = verifyToken(token);
    if (auth && auth.isAdmin) {
      return auth;
    }
  }
  
  return null;
}

// Get token from request (for both API and client-side)
export function getTokenFromRequest(request: NextRequest): string | null {
  // Try Authorization header first
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Try cookie
  const tokenCookie = request.cookies.get('fluxus-token');
  if (tokenCookie) {
    return tokenCookie.value;
  }

  return null;
}

// Cookie helpers
export function setAuthCookie(token: string): string {
  return `fluxus-token=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${7 * 24 * 60 * 60}`;
}

export function clearAuthCookie(): string {
  return 'fluxus-token=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0';
}
