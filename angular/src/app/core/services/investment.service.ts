import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/auth.model';
import { InvestmentGoal, InvestmentTransaction, WithdrawalRequest, Notification } from '@core/models/investment.model';

@Injectable({ providedIn: 'root' })
export class InvestmentService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  // Goals
  getGoals(): Observable<InvestmentGoal[]> {
    return this.http.get<ApiResponse<InvestmentGoal[]>>(`${this.base}/goals`).pipe(map(r => r.data!));
  }
  createGoal(goal: Partial<InvestmentGoal>): Observable<InvestmentGoal> {
    return this.http.post<ApiResponse<InvestmentGoal>>(`${this.base}/goals`, goal).pipe(map(r => r.data!));
  }
  updateGoal(id: number, goal: Partial<InvestmentGoal>): Observable<InvestmentGoal> {
    return this.http.put<ApiResponse<InvestmentGoal>>(`${this.base}/goals/${id}`, goal).pipe(map(r => r.data!));
  }
  cancelGoal(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/goals/${id}`).pipe(map(() => void 0));
  }

  // Transactions
  getTransactions(): Observable<InvestmentTransaction[]> {
    return this.http.get<ApiResponse<InvestmentTransaction[]>>(`${this.base}/transactions`).pipe(map(r => r.data!));
  }
  createTransaction(txn: { goalId: number; amount: number; transactionType: string; paymentMethod: string; upiId?: string }): Observable<InvestmentTransaction> {
    return this.http.post<ApiResponse<InvestmentTransaction>>(`${this.base}/transactions`, txn).pipe(map(r => r.data!));
  }

  // Withdrawals
  getMyWithdrawals(): Observable<WithdrawalRequest[]> {
    return this.http.get<ApiResponse<WithdrawalRequest[]>>(`${this.base}/withdrawals/user`).pipe(map(r => r.data!));
  }
  raiseWithdrawal(req: { requestedAmount: number; withdrawalReason: string }): Observable<WithdrawalRequest> {
    return this.http.post<ApiResponse<WithdrawalRequest>>(`${this.base}/withdrawals/user`, req).pipe(map(r => r.data!));
  }

  // Notifications
  getNotifications(): Observable<Notification[]> {
    return this.http.get<ApiResponse<Notification[]>>(`${this.base}/notifications/me`).pipe(map(r => r.data!));
  }
  getUnreadCount(): Observable<number> {
    return this.http.get<ApiResponse<{ unreadCount: number }>>(`${this.base}/notifications/me/count`)
      .pipe(map(r => r.data?.unreadCount ?? 0));
  }
  markAllRead(): Observable<void> {
    return this.http.patch<ApiResponse<void>>(`${this.base}/notifications/me/mark-all-read`, {}).pipe(map(() => void 0));
  }
  markOneRead(id: number): Observable<void> {
    return this.http.patch<ApiResponse<void>>(`${this.base}/notifications/${id}/read`, {}).pipe(map(() => void 0));
  }
}
