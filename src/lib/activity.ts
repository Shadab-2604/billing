import ActivityLog from '../models/ActivityLog';
import connectDB from './mongodb';

interface LogActivityParams {
  action: string;
  user: string;
  entityType?: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
}

export const logActivity = async (params: LogActivityParams) => {
  try {
    await connectDB();
    
    const activityLog = new ActivityLog({
      action: params.action,
      user: params.user,
      entityType: params.entityType,
      entityId: params.entityId,
      details: params.details,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      timestamp: new Date(),
    });

    await activityLog.save();
    return activityLog;
  } catch (error) {
    console.error('Error logging activity:', error);
    // Don't throw error to prevent breaking main functionality
  }
};

// Helper functions for common activities
export const logAuthActivity = async (action: string, user: string, ipAddress?: string, userAgent?: string) => {
  return logActivity({
    action: `auth:${action}`,
    user,
    ipAddress,
    userAgent,
  });
};

export const logBillActivity = async (action: string, user: string, billId: string, details?: string, ipAddress?: string, userAgent?: string) => {
  return logActivity({
    action: `bill:${action}`,
    user,
    entityType: 'bill',
    entityId: billId,
    details,
    ipAddress,
    userAgent,
  });
};