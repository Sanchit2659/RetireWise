export interface AuditReview {
  reviewId?: number;
  report?: { reportId: number; reportName: string };
  auditor?: { auditorId: number; auditorName: string };
  decision: 'APPROVED' | 'REJECTED' | 'FLAGGED';
  reviewComments?: string;
  reviewDate?: string;
}

export interface AuditFlag {
  flagId?: number;
  report?: { reportId: number; reportName: string };
  flagTitle: string;
  flagDescription: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'CLOSED';
  createdAt?: string;
  resolvedAt?: string;
  resolutionNotes?: string;
}

export interface AuditorDashboard {
  totalAuditedReports: number;
  pendingStatements: number;
  activeFlags: number;
  pendingReports: any[];
  openFlags: AuditFlag[];
}
