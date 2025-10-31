import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../src/lib/mongodb';
import Bill from '../../../src/models/Bill';
import { extractTokenFromRequest, authenticateToken, getClientInfo } from '../../../src/middleware/auth';
import { logBillActivity } from '../../../src/lib/activity';

// GET /api/bills - Get all bills with filtering, sorting, and pagination
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Authenticate user
    const token = extractTokenFromRequest(request);
    const user = authenticateToken(token);

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const sort = searchParams.get('sort') || 'newest';

    // Build query
    const query: any = {};

    // Search by bill number, customer name, or email
    if (search) {
      query.$or = [
        { billNo: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by status
    if (status && status !== 'All') {
      query.status = status;
    }

    // Build sort option
    let sortOption: any = {};
    switch (sort) {
      case 'oldest':
        sortOption = { billingDate: 1 };
        break;
      case 'amount_high':
        sortOption = { amount: -1 };
        break;
      case 'amount_low':
        sortOption = { amount: 1 };
        break;
      default: // newest
        sortOption = { billingDate: -1 };
    }

    // Calculate skip
    const skip = (page - 1) * limit;

    // Get bills with pagination
    const [bills, total] = await Promise.all([
      Bill.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .exec(),
      Bill.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data: bills,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get bills error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/bills - Create a new bill
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    // Authenticate user
    const token = extractTokenFromRequest(request);
    const user = authenticateToken(token);

    const billData = await request.json();

    // Validate required fields
    const requiredFields = ['billNo', 'customerName', 'customerEmail', 'customerMobile', 'amount', 'advance', 'deliveryDate'];
    for (const field of requiredFields) {
      if (!billData[field]) {
        return NextResponse.json(
          { success: false, message: `${field} is required` },
          { status: 400 }
        );
      }
    }

    // Calculate rest amount
    billData.restAmount = billData.amount - billData.advance;

    // Set billing date if not provided
    if (!billData.billingDate) {
      billData.billingDate = new Date();
    }

    // Create bill
    const bill = new Bill(billData);
    await bill.save();

    // Log activity
    const { ipAddress, userAgent } = getClientInfo(request);
    await logBillActivity('create', user.email, bill._id.toString(), `Created bill ${bill.billNo}`, ipAddress, userAgent);

    return NextResponse.json({
      success: true,
      message: 'Bill created successfully',
      data: bill,
    }, { status: 201 });
  } catch (error) {
    console.error('Create bill error:', error);
    
    if (error instanceof Error) {
      // Handle duplicate bill number
      if (error.message.includes('duplicate key error') || error.message.includes('E11000')) {
        return NextResponse.json(
          { success: false, message: 'Bill number already exists' },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}