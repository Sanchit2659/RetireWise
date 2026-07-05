import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserService } from '@core/services/user.service';
import { InvestmentService } from '@core/services/investment.service';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'rw-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">Dashboard</h2>
  <p class="text-muted" style="margin-bottom:20px">Welcome back, {{ auth.getCurrentUser()?.fullName }}</p>

  @if(loading()) {
    <div class="loading-overlay"><div class="spinner"></div> Loading dashboard...</div>
  } @else {
    <!-- Portfolio Summary -->
    <div class="card mb-24">
      <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
        <div style="background:var(--green-light);width:52px;height:52px;border-radius:12px;display:flex;align-items:center;justify-content:center">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
        </div>
        <div>
          <div class="text-muted text-sm" style="text-transform:uppercase;letter-spacing:.5px">Total Portfolio Value</div>
          <div style="font-size:32px;font-weight:800">₹ {{ totalPortfolio() | number:'1.2-2' }}</div>
          <div class="text-muted text-sm">Across all goals</div>
        </div>
      </div>
      <hr style="margin:16px 0;border:none;border-top:1px solid var(--border)">
      <div class="stats-grid stats-grid-3">
        <div><div class="text-muted text-sm">Total Invested</div><div style="font-size:16px;font-weight:700">₹ {{ totalInvested() | number:'1.2-2' }}</div></div>
        <div><div class="text-muted text-sm">Active Goals</div><div style="font-size:16px;font-weight:700" class="text-green">{{ activeGoals() }}</div></div>
        <div><div class="text-muted text-sm">Transactions</div><div style="font-size:16px;font-weight:700">{{ transactions().length }}</div></div>
      </div>
    </div>

    <!-- Goals Tracker -->
    <div class="card mb-16">
      <div class="flex-between mb-16">
        <h3>Goal Trackers</h3>
        <a routerLink="/user/investment-goals" class="btn btn-primary btn-sm">+ Add Goal</a>
      </div>
      @if(goals().length === 0) {
        <div class="empty-state">
          <div class="icon">🎯</div>
          <h3>No goals yet</h3>
          <p>Create your first retirement goal to get started</p>
          <a routerLink="/user/investment-goals" class="btn btn-primary mt-8">Create Goal</a>
        </div>
      } @else {
        @for(goal of goals(); track goal.goalId) {
          <div style="border:1px solid var(--border);border-radius:var(--radius);padding:16px;margin-bottom:12px">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
              <div style="width:40px;height:40px;border-radius:10px;background:var(--green-light);display:flex;align-items:center;justify-content:center;font-size:18px">
                {{ goal.goalEmoji || '🏠' }}
              </div>
              <div style="flex:1">
                <b>{{ goal.goalName }}</b>
                <p class="text-muted text-sm">Target: ₹ {{ goal.targetAmount | number:'1.0-0' }}</p>
              </div>
              <div style="text-align:right">
                <b>₹ {{ (goal.achievedAmount || 0) | number:'1.0-0' }}</b>
                <p class="text-muted text-sm">{{ getPercent(goal) | number:'1.1-1' }}%</p>
              </div>
              <span class="badge" [class.badge-green]="goal.goalStatus==='ACTIVE'" [class.badge-blue]="goal.goalStatus==='COMPLETED'">{{ goal.goalStatus }}</span>
            </div>
            <div style="height:8px;border-radius:4px;background:var(--border);overflow:hidden">
              <div style="height:100%;border-radius:4px;background:var(--green-main);transition:width .5s" [style.width.%]="getPercent(goal)"></div>
            </div>
            <div class="flex-between mt-4 text-muted text-sm">
              <span>SIP: ₹ {{ goal.monthlyInvestableAmount | number:'1.0-0' }}/month</span>
              <span>Target: {{ goal.targetDate | date:'MMM yyyy' }}</span>
            </div>
          </div>
        }
      }
    </div>

    <!-- Recent Transactions -->
    <div class="card">
      <div class="flex-between mb-16">
        <h3>Recent Transactions</h3>
        <a routerLink="/user/transactions" class="text-green text-sm" style="font-weight:600">View all ›</a>
      </div>
      @if(transactions().length === 0) {
        <div class="empty-state"><div class="icon">📄</div><h3>No transactions yet</h3><p>Your investment activity will appear here.</p></div>
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Ref</th><th>Goal</th><th>Type</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              @for(t of transactions().slice(0,5); track t.transactionId) {
                <tr>
                  <td class="text-muted text-sm">{{ t.referenceNumber }}</td>
                  <td>{{ t.goal?.goalName || 'General' }}</td>
                  <td>{{ t.transactionType }}</td>
                  <td [class.text-green]="t.transactionType==='CONTRIBUTION'" [class.text-red]="t.transactionType==='WITHDRAWAL'">
                    {{ t.transactionType === 'WITHDRAWAL' ? '-' : '+' }}₹ {{ t.amount | number:'1.0-0' }}
                  </td>
                  <td>{{ t.transactionDate | date:'dd MMM yyyy' }}</td>
                  <td><span class="badge" [class.badge-green]="t.status==='SUCCESS'" [class.badge-orange]="t.status==='PENDING'" [class.badge-red]="t.status==='FAILED'">{{ t.status }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  }
</div>
  `
})
export class DashboardComponent implements OnInit {
  auth    = inject(AuthService);
  private userSvc   = inject(UserService);
  private investSvc = inject(InvestmentService);

  loading      = signal(true);
  goals        = signal<any[]>([]);
  transactions = signal<any[]>([]);

  totalPortfolio = signal(0);
  totalInvested  = signal(0);
  activeGoals    = signal(0);

  ngOnInit() {
    Promise.all([
      this.investSvc.getGoals().toPromise(),
      this.investSvc.getTransactions().toPromise()
    ]).then(([goals, txns]) => {
      this.goals.set(goals || []);
      this.transactions.set(txns || []);
      const active = (goals || []).filter((g: any) => g.goalStatus === 'ACTIVE');
      this.activeGoals.set(active.length);
      const invested = (txns || []).filter((t: any) => t.transactionType === 'CONTRIBUTION' && t.status === 'SUCCESS')
        .reduce((s: number, t: any) => s + t.amount, 0);
      this.totalInvested.set(invested);
      this.totalPortfolio.set(invested * 1.08); // mock 8% returns
      this.loading.set(false);
    }).catch(() => this.loading.set(false));
  }

  getPercent(goal: any): number {
    if (!goal.targetAmount || goal.targetAmount === 0) return 0;
    return Math.min(100, ((goal.achievedAmount || 0) / goal.targetAmount) * 100);
  }
}
