import { NextRequest, NextResponse } from 'next/server';
import connectDB from '../../../../src/lib/mongodb';
import Bill from '../../../../src/models/Bill';
import { extractTokenFromRequest, authenticateToken, getClientInfo } from '../../../../src/middleware/auth';
import { logBillActivity } from '../../../../src/lib/activity';

// GET /api/bills/[id] - Get single bill
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    // Authenticate user
    const token = extractTokenFromRequest(request);
    const user = authenticateToken(token);

    const bill = await Bill.findById(params.id);
    if (!bill) {
      return NextResponse.json(
        { success: false, message: 'Bill not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: bill,
    });
  } catch (error) {
    console.error('Get bill error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/bills/[id] - Update bill
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    // Authenticate user
    const token = extractTokenFromRequest(request);
    const user = authenticateToken(token);

    const billData = await request.json();

    // Calculate rest amount if amount or advance changed
    if (billData.amount !== undefined || billData.advance !== undefined) {
      const existingBill = await Bill.findById(params.id);
      if (!existingBill) {
        return NextResponse.json(
          { success: false, message: 'Bill not found' },
          { status: 404 }
        );
      }

      const amount = billData.amount !== undefined ? billData.amount : existingBill.amount;
      const advance = billData.advance !== undefined ? billData.advance : existingBill.advance;
      billData.restAmount = amount - advance;
    }

    const bill = await Bill.findByIdAndUpdate(
      params.id,
      { ...billData, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!bill) {
      return NextResponse.json(
        { success: false, message: 'Bill not found' },
        { status: 404 }
      );
    }

    // Log activity
    const { ipAddress, userAgent } = getClientInfo(request);
    await logBillActivity('update', user.email, bill._id.toString(), `Updated bill ${bill.billNo}`, ipAddress, userAgent);

    return NextResponse.json({
      success: true,
      message: 'Bill updated successfully',
      data: bill,
    });
  } catch (error) {
    console.error('Update bill error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/bills/[id] - Delete bill
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    // Authenticate user
    const token = extractTokenFromRequest(request);
    const user = authenticateToken(token);

    const bill = await Bill.findByIdAndDelete(params.id);
    if (!bill) {
      return NextResponse.json(
        { success: false, message: 'Bill not found' },
        { status: 404 }
      );
    }

    // Log activity
    const { ipAddress, userAgent } = getClientInfo(request);
    await logBillActivity('delete', user.email, bill._id.toString(), `Deleted bill ${bill.billNo}`, ipAddress, userAgent);

    return NextResponse.json({
      success: true,
      message: 'Bill deleted successfully',
    });
  } catch (error) {
    console.error('Delete bill error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}