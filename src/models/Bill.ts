import mongoose, { Schema, Document } from 'mongoose';
import { Bill } from '../types';

export interface BillDocument extends Bill, Document {}

const BillSchema = new Schema<BillDocument>(
  {
    billNo: {
      type: String,
      required: [true, 'Bill number is required'],
      unique: true,
      trim: true,
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, 'Customer email is required'],
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    },
    customerMobile: {
      type: String,
      required: [true, 'Customer mobile is required'],
      trim: true,
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit mobile number'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    advance: {
      type: Number,
      required: [true, 'Advance is required'],
      min: [0, 'Advance cannot be negative'],
    },
    restAmount: {
      type: Number,
      required: [true, 'Rest amount is required'],
      min: [0, 'Rest amount cannot be negative'],
    },
    status: {
      type: String,
      enum: ['Pending', 'Paid', 'Cancelled', 'In Progress'],
      default: 'Pending',
    },
    deliveryDate: {
      type: Date,
      required: [true, 'Delivery date is required'],
    },
    billingDate: {
      type: Date,
      required: [true, 'Billing date is required'],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
    },
    billImage: {
      type: String, // Cloudinary URL
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster searches
BillSchema.index({ billNo: 1 });
BillSchema.index({ customerName: 1 });
BillSchema.index({ customerEmail: 1 });
BillSchema.index({ status: 1 });
BillSchema.index({ billingDate: -1 });

// Prevent re-compilation during development
export default mongoose.models.Bill || mongoose.model<BillDocument>('Bill', BillSchema);