import { NextRequest, NextResponse } from 'next/server';
import { extractTokenFromRequest, authenticateToken, getClientInfo } from '../../../../src/middleware/auth';
import { logAuthActivity } from '../../../../src/lib/activity';

export async function POST(request: NextRequest) {
  try {
    // Get token and user info
    const token = extractTokenFromRequest(request);
    const user = authenticateToken(token);

    // Log activity
    const { ipAddress, userAgent } = getClientInfo(request);
    await logAuthActivity('logout', user.email, ipAddress, userAgent);

    // Clear cookie and return response
    const response = NextResponse.json({
      success: true,
      message: 'Logout successful',
    });

    // Clear the token cookie
    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    
    // Even if there's an error, clear the cookie
    const response = NextResponse.json({
      success: true,
      message: 'Logout successful',
    });

    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
    });

    return response;
  }
}