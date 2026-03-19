import { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  role: 'staff';
  firstName: string;
  lastName: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
  file?: Express.Multer.File;
}

export interface Partner {
  id: string;
  type: 'individual' | 'organization' | 'church' | 'corporate';
  firstName?: string;
  lastName?: string;
  organizationName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country: string;
  relationshipOwnerId: string;
  interests?: string[];
  notes?: string;
  isActive: boolean;
  totalDonated: number;
  lastDonationAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Donation {
  id: string;
  partnerId: string;
  donatedForStaffId: string;
  amount: number;
  currency: string;
  paymentMethod: 'cash' | 'check' | 'credit_card' | 'bank_transfer' | 'mobile_money' | 'online' | 'other';
  paymentReference?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  donationDate: Date;
  notes?: string;
  receiptFilePath?: string;
  receiptFileName?: string;
  createdAt: Date;
  updatedAt: Date;
  partner?: Partner;
}

export interface DonationStats {
  totalRaised: number;
  donorCount: number;
  thisMonth: number;
  completedCount: number;
  completedAmount: number;
  pendingCount: number;
  pendingAmount: number;
  totalDonations: number;
}

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string;
}
