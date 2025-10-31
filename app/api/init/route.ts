import { NextRequest, NextResponse } from 'next/server';
import initializeAdmin from '../../../src/lib/initAdmin';

export async function POST(request: NextRequest) {
  try {
    await initializeAdmin();
    
    return NextResponse.json({
      success: true,
      message: 'Admin initialization completed',
    });
  } catch (error) {
    console.error('Admin initialization error:', error);
    return NextResponse.json(
      { success: false, message: 'Admin initialization failed' },
      { status: 500 }
    );
  }
}