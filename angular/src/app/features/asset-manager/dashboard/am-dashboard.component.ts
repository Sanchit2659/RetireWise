import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AssetManagerService } from '@core/services/asset-manager.service';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'rw-am-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">{{ auth.getCurrentUser()?.fullName }} Console</h2>
  <p class="text-muted" style="margin-bottom:20px">Authorized as a high-growth asset manager for equity market deployments.</p>

  @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
  @else {
    <div class="stats-grid stats-grid-4 mb-24">
      <div class="stat-card" style="border-top:3px solid var(--green-main)">
        <div class="label">Allocated Capital</div>
        <div class="value">₹ {{ dashboard()?.allocatedCapital | number:'1.0-0' }}</div>
      </div>
      <div class="stat-card">
        <div class="label">Current Portfolio Value</div>
        <div class="value">₹ {{ dashboard()?.currentPortfolioValue | number:'1.0-0' }}</div>
      </div>
      <div class="stat-card" [style.border-top]="(dashboard()?.netProfitLoss || 0) >= 0 ? '3px solid var(--green-main)' : '3px solid var(--danger)'">
        <div class="label">Net Profit / Loss</div>
        <div class="value" [class.text-green]="(dashboard()?.netProfitLoss || 0) >= 0" [class.text-red]="(dashboard()?.netProfitLoss || 0) < 0">
          {{ (dashboard()?.netProfitLoss || 0) >= 0 ? '+' : '' }}₹ {{ dashboard()?.netProfitLoss | number:'1.0-0' }}
        </div>
      </div>
      <div class="stat-card">
        <div class="label">Active Mandates</div>
        <div class="value">{{ dashboard()?.mandates?.length || 0 }}</div>
      </div>
    </div>

    <!-- Mandates -->
    <div class="card mb-16">
      <div class="flex-between mb-16">
        <h3>Assigned Mandates from Trustee</h3>
        <a routerLink="/asset-manager/holdings" class="text-green text-sm" style="font-weight:600">Manage Positions →</a>
      </div>
      @if(!dashboard()?.mandates?.length) {
        <div class="empty-state"><div class="icon">📋</div><h3>No mandates assigned yet</h3></div>
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Mandate ID</th><th>Asset Category</th><th>Amount Allocated</th><th>Allocation Date</th><th>Status</th></tr></thead>
            <tbody>
              @for(m of dashboard()?.mandates || []; track m.allocationId) {
                <tr>
                  <td><b>ALC{{ m.allocationId }}</b></td>
                  <td>{{ m.category?.categoryName }}</td>
                  <td>₹ {{ m.allocatedAmount | number:'1.0-0' }}</td>
                  <td>{{ m.allocationDate | date:'dd MMM yyyy' }}</td>
                  <td><span class="badge badge-green">{{ m.allocationStatus }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <div class="card">
      <h3 style="margin-bottom:16px">Quick Actions</h3>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <a routerLink="/asset-manager/holdings" class="btn btn-primary">Buy Asset</a>
        <a routerLink="/asset-manager/reports" class="btn btn-outline">Submit Report</a>
      </div>
    </div>
  }
</div>
  `
})
export class AmDashboardComponent implements OnInit {
  auth    = inject(AuthService);
  private svc = inject(AssetManagerService);
  loading   = signal(true);
  dashboard = signal<any>(null);

  ngOnInit() {
    this.svc.getDashboard().subscribe({
      next: d => { this.dashboard.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
