import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/auth.model';
import { FundAllocation, InvestmentCategory, TrusteeDashboard } from '@core/models/trustee.model';
import { WithdrawalRequest } from '@core/models/investment.model';
import { Report } from '@core/models/asset-manager.model';

@Injectable({ providedIn: 'root' })
export class TrusteeService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/trustee`;
  private wBase = `${environment.apiUrl}/withdrawals`;

  getDashboard(): Observable<TrusteeDashboard> {
    return this.http.get<ApiResponse<TrusteeDashboard>>(`${this.base}/dashboard`).pipe(map(r => r.data!));
  }

  getAllocations(): Observable<FundAllocation[]> {
    return this.http.get<ApiResponse<FundAllocation[]>>(`${this.base}/allocations`).pipe(map(r => r.data!));
  }

  allocateFunds(req: { assetManagerId: number; categoryId: number; allocatedAmount: number; notes?: string }): Observable<FundAllocation> {
    return this.http.post<ApiResponse<FundAllocation>>(`${this.base}/allocations`, req).pipe(map(r => r.data!));
  }

  getCategories(): Observable<InvestmentCategory[]> {
    return this.http.get<ApiResponse<InvestmentCategory[]>>(`${this.base}/categories`).pipe(map(r => r.data!));
  }

  getPendingWithdrawals(): Observable<WithdrawalRequest[]> {
    return this.http.get<ApiResponse<WithdrawalRequest[]>>(`${this.wBase}/trustee/pending`).pipe(map(r => r.data!));
  }

  getAllWithdrawals(): Observable<WithdrawalRequest[]> {
    return this.http.get<ApiResponse<WithdrawalRequest[]>>(`${this.wBase}/trustee/all`).pipe(map(r => r.data!));
  }

  decideWithdrawal(id: number, decision: string, remarks?: string): Observable<WithdrawalRequest> {
    return this.http.patch<ApiResponse<WithdrawalRequest>>(
      `${this.wBase}/trustee/${id}/decide`, { decision, remarks }).pipe(map(r => r.data!));
  }

  getAllReports(): Observable<Report[]> {
    return this.http.get<ApiResponse<Report[]>>(`${environment.apiUrl}/auditor/reports`).pipe(map(r => r.data!));
  }
}
