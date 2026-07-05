export interface InvestmentGoal {
  goalId?: number;
  goalName: string;
  goalEmoji?: string;
  targetAmount: number;
  targetDate: string;
  monthlyInvestableAmount: number;
  expectedReturnPercent?: number;
  achievedAmount?: number;
  goalStatus: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  createdAt?: string;
}

export interface InvestmentTransaction {
  transactionId?: number;
  goal?: InvestmentGoal;
  transactionType: 'CONTRIBUTION' | 'WITHDRAWAL' | 'RETURN' | 'ADJUSTMENT';
  amount: number;
  transactionDate?: string;
  paymentMethod?: string;
  upiId?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  remarks?: string;
  referenceNumber?: string;
}

export interface WithdrawalRequest {
  withdrawalId?: number;
  requestedAmount: number;
  withdrawalReason: string;
  requestDate?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedDate?: string;
  remarks?: string;
  user?: { userId: number; fullName: string; email: string; mobileNumber: string };
}

export interface Notification {
  notificationId: number;
  recipientType: 'USER' | 'TRUSTEE' | 'ASSET_MANAGER' | 'AUDITOR';
  recipientId: number;
  title: string;
  message: string;
  notificationType?: string;
  isRead: boolean;
  createdAt: string;
}
