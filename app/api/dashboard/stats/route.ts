import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../src/lib/mongodb';
import Bill from '../../../../src/models/Bill';
import { extractTokenFromRequest, authenticateToken } from '../../../../src/middleware/auth';

// GET /api/dashboard/stats - Get dashboard statistics
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Authenticate user
    const token = extractTokenFromRequest(request);
    const user = authenticateToken(token);

    // Get aggregated statistics
    const [
      totalBills,
      totalAmountResult,
      totalAdvanceResult,
      totalRestAmountResult,
      statusCounts,
      recentBills,
    ] = await Promise.all([
      // Total bills count
      Bill.countDocuments(),
      
      // Total amount
      Bill.aggregate([
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      
      // Total advance
      Bill.aggregate([
        { $group: { _id: null, total: { $sum: '$advance' } } }
      ]),
      
      // Total rest amount
      Bill.aggregate([
        { $group: { _id: null, total: { $sum: '$restAmount' } } }
      ]),
      
      // Status counts
      Bill.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      
      // Recent bills (last 5)
      Bill.find()
        .sort({ billingDate: -1 })
        .limit(5)
        .exec(),
    ]);

    // Process status counts
    const statusMap = statusCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {} as Record<string, number>);

    const stats = {
      totalBills,
      totalAmount: totalAmountResult[0]?.total || 0,
      totalAdvance: totalAdvanceResult[0]?.total || 0,
      totalRestAmount: totalRestAmountResult[0]?.total || 0,
      pendingBills: statusMap['Pending'] || 0,
      paidBills: statusMap['Paid'] || 0,
      inProgressBills: statusMap['In Progress'] || 0,
      cancelledBills: statusMap['Cancelled'] || 0,
      recentBills,
    };

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}