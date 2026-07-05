export interface User {
  userId: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  accountStatus: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  createdAt: string;
  lastLogin?: string;
}

export interface UserProfile {
  profileId?: number;
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: string;
  dependentsCount?: number;
  nationality?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  employmentStatus?: string;
  occupation?: string;
  companyName?: string;
  annualSalary?: number;
  monthlyIncome?: number;
  monthlySavings?: number;
  monthlyExpenses?: number;
  totalSavingsInvestments?: number;
  riskAppetite?: string;
  desiredRetirementAge?: number;
}

export interface BankAccount {
  bankAccountId?: number;
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  branchName?: string;
  accountType: 'SAVINGS' | 'CURRENT';
  panNumber: string;
  aadhaarNumber: string;
  nomineeName?: string;
  nomineeRelationship?: string;
  fatcaCountry?: string;
  sourceOfWealth?: string;
  isPep?: boolean;
  verificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED';
  linkedAt?: string;
}
