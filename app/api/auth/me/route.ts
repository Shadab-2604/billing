import { NextRequest, NextResponse } from 'next/server';
import { extractTokenFromRequest, authenticateToken } from '../../../../src/middleware/auth';
import connectDB from '../../../../src/lib/mongodb';
import User from '../../../../src/models/User';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Get token and verify
    const token = extractTokenFromRequest(request);
    const tokenPayload = authenticateToken(token);

    // Get user details from database
    const user = await User.findById(tokenPayload.userId).select('-password');
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { success: false, message: 'Unauthorized' },
      { status: 401 }
    );
  }
}