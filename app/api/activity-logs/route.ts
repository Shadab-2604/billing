import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../src/lib/mongodb';
import ActivityLog from '../../../src/models/ActivityLog';
import { extractTokenFromRequest, authenticateToken } from '../../../src/middleware/auth';

// GET /api/activity-logs - Get activity logs with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Authenticate user
    const token = extractTokenFromRequest(request);
    const user = authenticateToken(token);

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const action = searchParams.get('action') || '';
    const userFilter = searchParams.get('user') || '';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Build query
    const query: any = {};

    // Filter by action type
    if (action && action !== 'All') {
      query.action = { $regex: action, $options: 'i' };
    }

    // Filter by user
    if (userFilter) {
      query.user = { $regex: userFilter, $options: 'i' };
    }

    // Filter by date range
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) {
        query.timestamp.$gte = new Date(startDate);
      }
      if (endDate) {
        query.timestamp.$lte = new Date(endDate);
      }
    }

    // Calculate skip
    const skip = (page - 1) * limit;

    // Get activity logs with pagination
    const [activityLogs, total] = await Promise.all([
      ActivityLog.find(query)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      ActivityLog.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data: activityLogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get activity logs error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}