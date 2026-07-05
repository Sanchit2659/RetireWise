import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TrusteeService } from '@core/services/trustee.service';

@Component({
  selector: 'rw-trustee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:20px">Trustee Dashboard</h2>
  @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
  @else {
    @if(stats()?.['pendingWithdrawals'] > 0) {
      <div class="alert alert-red mb-16">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <div><b>{{ stats()?.['pendingWithdrawals'] }} Pending Withdrawal(s)</b> awaiting your approval.
        <a routerLink="/trustee/withdrawals" style="font-weight:700;color:var(--danger);margin-left:8px">Review Now →</a></div>
      </div>
    }
    <div class="stats-grid stats-grid-4 mb-24">
      <div class="stat-card"><div class="label">Total Active Users</div><div class="value">{{ stats()?.['totalUsers'] }}</div></div>
      <div class="stat-card"><div class="label">Total Asset Managers</div><div class="value">{{ stats()?.['totalAssetManagers'] }}</div></div>
      <div class="stat-card" style="border-top:3px solid var(--green-main)"><div class="label">Allocated Funds</div><div class="value">₹ {{ (stats()?.['allocatedFunds'] || 0) | number:'1.0-0' }}</div></div>
      <div class="stat-card" style="border-top:3px solid var(--danger)"><div class="label">Pending Claims</div><div class="value" style="color:var(--danger)">{{ stats()?.['pendingWithdrawals'] }}</div></div>
    </div>
    <div class="card">
      <h3 style="margin-bottom:16px">Quick Actions</h3>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <a routerLink="/trustee/withdrawals" class="btn btn-primary">Review Withdrawal Claims</a>
        <a routerLink="/trustee/allocations" class="btn btn-outline">Allocate Funds</a>
        <a routerLink="/trustee/reports" class="btn btn-outline">View Reports</a>
      </div>
    </div>
  }
</div>
  `
})
export class TrusteeDashboardComponent implements OnInit {
  private svc = inject(TrusteeService);
  loading = signal(true);
  stats   = signal<any>(null);

  ngOnInit() {
    this.svc.getDashboard().subscribe({ next: s => { this.stats.set(s); this.loading.set(false); }, error: () => this.loading.set(false) });
  }
}
