export interface Portfolio {
  portfolioId?: number;
  portfolioName: string;
  portfolioDescription?: string;
  totalMarketValue: number;
  totalProfitLoss: number;
  createdAt?: string;
}

export interface Holding {
  holdingId?: number;
  assetName: string;
  assetType: string;
  quantity: number;
  purchasePrice: number;
  currentPrice: number;
  marketValue: number;
  gainLoss: number;
  isSold: boolean;
  createdAt?: string;
}

export interface Report {
  reportId?: number;
  reportName: string;
  reportingPeriodStart: string;
  reportingPeriodEnd: string;
  totalMarketValue: number;
  totalProfitLoss: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'FLAGGED';
  generatedAt?: string;
  assetManager?: { assetManagerId: number; managerName: string };
  portfolio?: Portfolio;
}

export interface AssetManagerDashboard {
  allocatedCapital: number;
  currentPortfolioValue: number;
  netProfitLoss: number;
  mandates: any[];
}
