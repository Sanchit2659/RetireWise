import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UserService } from '@core/services/user.service';
import { InvestmentService } from '@core/services/investment.service';

@Component({
  selector: 'rw-portfolio',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">EPFO Portfolio</h2>
  <p class="text-muted" style="margin-bottom:20px">Overview of your retirement investments and EPFO account.</p>

  <div class="stats-grid stats-grid-4 mb-24">
    <div class="stat-card"><div class="label">Total Portfolio Value</div><div class="value">₹ {{ totalValue() | number:'1.0-0' }}</div><div class="sub">All accounts combined</div></div>
    <div class="stat-card"><div class="label">Total Invested</div><div class="value">₹ {{ totalInvested() | number:'1.0-0' }}</div></div>
    <div class="stat-card"><div class="label">Total Returns</div><div class="value text-green">₹ {{ totalReturns() | number:'1.0-0' }}</div></div>
    <div class="stat-card"><div class="label">Active Goals</div><div class="value">{{ goals().length }}</div></div>
  </div>

  <div class="card mb-16">
    <h3 style="margin-bottom:16px">Investment Goals Summary</h3>
    @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
    @else if(goals().length === 0) {
      <div class="empty-state"><div class="icon">📈</div><h3>No investments yet</h3><p>Start investing towards your goals.</p><a routerLink="/user/investment-goals" class="btn btn-primary mt-8">Start Investing</a></div>
    } @else {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Goal</th><th>Target Amount</th><th>Invested</th><th>Progress</th><th>Status</th></tr></thead>
          <tbody>
            @for(g of goals(); track g.goalId) {
              <tr>
                <td><b>{{ g.goalEmoji || '🏠' }} {{ g.goalName }}</b><div class="text-muted text-sm">SIP: ₹ {{ g.monthlyInvestableAmount | number:'1.0-0' }}/month</div></td>
                <td>₹ {{ g.targetAmount | number:'1.0-0' }}</td>
                <td>₹ {{ (g.achievedAmount || 0) | number:'1.0-0' }}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:8px">
                    <div style="flex:1;height:6px;border-radius:3px;background:var(--border);overflow:hidden"><div [style.width.%]="pct(g)" style="height:100%;background:var(--green-main);border-radius:3px"></div></div>
                    <span class="text-sm">{{ pct(g) | number:'1.1-1' }}%</span>
                  </div>
                </td>
                <td><span class="badge" [class.badge-green]="g.goalStatus==='ACTIVE'" [class.badge-blue]="g.goalStatus==='COMPLETED'">{{ g.goalStatus }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  </div>

  <div class="card">
    <div class="flex-between mb-16"><h3>Recent Transaction History</h3><a routerLink="/user/transactions" class="text-green text-sm" style="font-weight:600">View all →</a></div>
    @if(txns().length === 0) {
      <p class="text-muted">No transactions yet.</p>
    } @else {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Reference</th><th>Goal</th><th>Type</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            @for(t of txns().slice(0,6); track t.transactionId) {
              <tr>
                <td class="text-muted text-sm">{{ t.referenceNumber || '—' }}</td>
                <td>{{ t.goal?.goalName }}</td>
                <td>{{ t.transactionType }}</td>
                <td [class.text-green]="t.transactionType==='CONTRIBUTION'">₹ {{ t.amount | number:'1.0-0' }}</td>
                <td>{{ t.transactionDate | date:'dd MMM yyyy' }}</td>
                <td><span class="badge" [class.badge-green]="t.status==='SUCCESS'" [class.badge-orange]="t.status==='PENDING'">{{ t.status }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  </div>
</div>
  `
})
export class PortfolioComponent implements OnInit {
  private userSvc   = inject(UserService);
  private investSvc = inject(InvestmentService);

  loading      = signal(true);
  goals        = signal<any[]>([]);
  txns         = signal<any[]>([]);
  totalValue   = signal(0);
  totalInvested= signal(0);
  totalReturns = signal(0);

  ngOnInit() {
    Promise.all([
      this.investSvc.getGoals().toPromise(),
      this.investSvc.getTransactions().toPromise()
    ]).then(([goals, txns]) => {
      this.goals.set(goals || []);
      this.txns.set(txns || []);
      const invested = (txns || []).filter((t: any) => t.transactionType === 'CONTRIBUTION' && t.status === 'SUCCESS').reduce((s: number, t: any) => s + t.amount, 0);
      this.totalInvested.set(invested);
      this.totalReturns.set(invested * 0.085);
      this.totalValue.set(invested * 1.085);
      this.loading.set(false);
    }).catch(() => this.loading.set(false));
  }

  pct(g: any) { return g.targetAmount ? Math.min(100, ((g.achievedAmount || 0) / g.targetAmount) * 100) : 0; }
}
