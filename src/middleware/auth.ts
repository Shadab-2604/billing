import { NextRequest } from 'next/server';
import { verifyToken, JWTPayload } from '../lib/auth';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

export const authenticateToken = (token: string): JWTPayload => {
  if (!token) {
    throw new Error('No token provided');
  }

  try {
    return verifyToken(token);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

export const extractTokenFromRequest = (request: NextRequest): string => {
  const authHeader = request.headers.get('authorization');
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Also check for token in cookies
  const token = request.cookies.get('token')?.value;
  if (token) {
    return token;
  }

  throw new Error('No token found');
};

export const getClientInfo = (request: NextRequest) => {
  const forwarded = request.headers.get('x-forwarded-for');
  const ipAddress = forwarded ? forwarded.split(',')[0] : request.ip || '127.0.0.1';
  const userAgent = request.headers.get('user-agent') || 'Unknown';
  
  return { ipAddress, userAgent };
};