import mongoose, { Schema, Document } from 'mongoose';
import { ActivityLog } from '../types';

export interface ActivityLogDocument extends ActivityLog, Document {}

const ActivityLogSchema = new Schema<ActivityLogDocument>(
  {
    action: {
      type: String,
      required: [true, 'Action is required'],
      trim: true,
    },
    user: {
      type: String,
      required: [true, 'User is required'],
      trim: true,
    },
    entityType: {
      type: String,
      trim: true,
    },
    entityId: {
      type: String,
      trim: true,
    },
    details: {
      type: String,
      trim: true,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    userAgent: {
      type: String,
      trim: true,
    },
    timestamp: {
      type: Date,
      required: [true, 'Timestamp is required'],
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
ActivityLogSchema.index({ timestamp: -1 });
ActivityLogSchema.index({ user: 1 });
ActivityLogSchema.index({ action: 1 });
ActivityLogSchema.index({ entityType: 1 });

// Prevent re-compilation during development
export default mongoose.models.ActivityLog || mongoose.model<ActivityLogDocument>('ActivityLog', ActivityLogSchema);