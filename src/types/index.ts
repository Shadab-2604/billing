export interface User {
  email: string;
  password: string;
  role: 'admin' | 'user';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Bill {
  billNo: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  amount: number;
  advance: number;
  restAmount: number;
  status: 'Pending' | 'Paid' | 'Cancelled' | 'In Progress';
  deliveryDate: Date;
  billingDate: Date;
  notes?: string;
  billImage?: string; // Cloudinary URL
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ActivityLog {
  action: string; // 'auth:login', 'bill:create', 'bill:update', 'bill:delete', etc.
  user: string; // user email
  entityType?: string; // 'bill', 'user', etc.
  entityId?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
  createdAt?: Date;
}

// Frontend types with _id for API responses
export interface UserWithId extends User {
  _id: string;
}

export interface BillWithId extends Bill {
  _id: string;
}

export interface ActivityLogWithId extends ActivityLog {
  _id: string;
}

export interface DashboardStats {
  totalBills: number;
  totalAmount: number;
  totalAdvance: number;
  totalRestAmount: number;
  pendingBills: number;
  paidBills: number;
  recentBills: BillWithId[];
}