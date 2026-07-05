export interface FundAllocation {
  allocationId?: number;
  assetManager?: { assetManagerId: number; managerName: string; organization: string };
  category?: { categoryId: number; categoryName: string };
  allocatedAmount: number;
  notes?: string;
  allocationDate?: string;
  allocationStatus: 'ALLOCATED' | 'PARTIAL' | 'CLOSED';
}

export interface InvestmentCategory {
  categoryId: number;
  categoryName: string;
  description?: string;
}

export interface TrusteeDashboard {
  totalUsers: number;
  totalTrustees: number;
  totalAssetManagers: number;
  allocatedFunds: number;
  pendingWithdrawals: number;
}
