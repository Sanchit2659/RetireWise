import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/auth.model';
import { Portfolio, Holding, Report, AssetManagerDashboard } from '@core/models/asset-manager.model';

@Injectable({ providedIn: 'root' })
export class AssetManagerService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/asset-manager`;

  getDashboard(): Observable<AssetManagerDashboard> {
    return this.http.get<ApiResponse<AssetManagerDashboard>>(`${this.base}/dashboard`).pipe(map(r => r.data!));
  }

  getPortfolios(): Observable<Portfolio[]> {
    return this.http.get<ApiResponse<Portfolio[]>>(`${this.base}/portfolios`).pipe(map(r => r.data!));
  }

  createPortfolio(name: string, description?: string): Observable<Portfolio> {
    return this.http.post<ApiResponse<Portfolio>>(`${this.base}/portfolios?name=${name}&description=${description ?? ''}`, {}).pipe(map(r => r.data!));
  }

  getHoldings(portfolioId: number): Observable<Holding[]> {
    return this.http.get<ApiResponse<Holding[]>>(`${this.base}/portfolios/${portfolioId}/holdings`).pipe(map(r => r.data!));
  }

  addHolding(req: { portfolioId: number; assetName: string; assetType: string; quantity: number; purchasePrice: number; currentPrice: number }): Observable<Holding> {
    return this.http.post<ApiResponse<Holding>>(`${this.base}/holdings`, req).pipe(map(r => r.data!));
  }

  sellHolding(holdingId: number): Observable<Holding> {
    return this.http.patch<ApiResponse<Holding>>(`${this.base}/holdings/${holdingId}/sell`, {}).pipe(map(r => r.data!));
  }

  getReports(): Observable<Report[]> {
    return this.http.get<ApiResponse<Report[]>>(`${this.base}/reports`).pipe(map(r => r.data!));
  }

  submitReport(req: { portfolioId: number; reportName: string; reportingPeriodStart: string; reportingPeriodEnd: string; totalMarketValue: number; totalProfitLoss: number; holdingIds?: number[] }): Observable<Report> {
    return this.http.post<ApiResponse<Report>>(`${this.base}/reports`, req).pipe(map(r => r.data!));
  }
}
