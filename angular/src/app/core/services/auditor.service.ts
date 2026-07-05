import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/auth.model';
import { AuditReview, AuditFlag, AuditorDashboard } from '@core/models/auditor.model';
import { Report } from '@core/models/asset-manager.model';

@Injectable({ providedIn: 'root' })
export class AuditorService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/auditor`;

  getDashboard(): Observable<AuditorDashboard> {
    return this.http.get<ApiResponse<AuditorDashboard>>(`${this.base}/dashboard`).pipe(map(r => r.data!));
  }

  getPendingReports(): Observable<Report[]> {
    return this.http.get<ApiResponse<Report[]>>(`${this.base}/reports/pending`).pipe(map(r => r.data!));
  }

  getAllReports(): Observable<Report[]> {
    return this.http.get<ApiResponse<Report[]>>(`${this.base}/reports`).pipe(map(r => r.data!));
  }

  submitReview(req: { reportId: number; decision: string; reviewComments?: string }): Observable<AuditReview> {
    return this.http.post<ApiResponse<AuditReview>>(`${this.base}/reviews`, req).pipe(map(r => r.data!));
  }

  getFlags(): Observable<AuditFlag[]> {
    return this.http.get<ApiResponse<AuditFlag[]>>(`${this.base}/flags`).pipe(map(r => r.data!));
  }

  raiseFlag(req: { reportId: number; flagTitle: string; flagDescription: string; severity: string }): Observable<AuditFlag> {
    return this.http.post<ApiResponse<AuditFlag>>(`${this.base}/flags`, req).pipe(map(r => r.data!));
  }

  resolveFlag(flagId: number, resolutionNotes: string): Observable<AuditFlag> {
    const params = new HttpParams().set('resolutionNotes', resolutionNotes);
    return this.http.patch<ApiResponse<AuditFlag>>(`${this.base}/flags/${flagId}/resolve`, {}, { params }).pipe(map(r => r.data!));
  }
}
