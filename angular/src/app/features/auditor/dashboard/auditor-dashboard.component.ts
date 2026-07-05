import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuditorService } from '@core/services/auditor.service';

@Component({
  selector: 'rw-auditor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">Deloitte Compliance Console</h2>
  <p class="text-muted" style="margin-bottom:20px">Verify asset management portfolio declarations, clear reconciliations, and review discrepancy logs.</p>

  @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
  @else {
    <div class="stats-grid stats-grid-4 mb-24">
      <div class="stat-card"><div class="label">Total Audited Reports</div><div class="value">{{ dashboard()?.totalAuditedReports }}</div></div>
      <div class="stat-card" style="border-top:3px solid var(--warning)"><div class="label">Pending Statements</div><div class="value" style="color:var(--warning)">{{ dashboard()?.pendingStatements }}</div></div>
      <div class="stat-card" style="border-top:3px solid var(--danger)"><div class="label">Active Flags</div><div class="value" style="color:var(--danger)">{{ dashboard()?.activeFlags }}</div></div>
      <div class="stat-card"><div class="label">Capital Reconciled</div><div class="value">—</div></div>
    </div>

    <!-- Pending Reconciliations -->
    <div class="card mb-16">
      <h3 style="margin-bottom:16px">Pending Portfolio Reconciliations</h3>
      @if(!dashboard()?.pendingReports?.length) {
        <div class="alert alert-green"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> All reports reviewed!</div>
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Report ID</th><th>Asset Manager</th><th>Statement Title</th><th>Net Assets</th><th>P&L</th><th>Action</th></tr></thead>
            <tbody>
              @for(r of dashboard()?.pendingReports || []; track r.reportId) {
                <tr>
                  <td><b>REP{{ r.reportId }}</b></td>
                  <td>{{ r.assetManager?.managerName }}</td>
                  <td>{{ r.reportName }}</td>
                  <td>₹ {{ r.totalMarketValue | number:'1.0-0' }}</td>
                  <td [class.text-green]="r.totalProfitLoss>=0" [class.text-red]="r.totalProfitLoss<0">
                    {{ r.totalProfitLoss >= 0 ? '+' : '' }}₹ {{ r.totalProfitLoss | number:'1.0-0' }}
                  </td>
                  <td><a routerLink="/auditor/review" class="btn btn-primary btn-sm">Review</a></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Open Flags -->
    <div class="card">
      <h3 style="margin-bottom:16px;color:var(--danger)">Raised Discrepancy Warnings</h3>
      @if(!dashboard()?.openFlags?.length) {
        <p class="text-muted">No open flags.</p>
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Flag ID</th><th>Title</th><th>Description</th><th>Severity</th><th>Status</th></tr></thead>
            <tbody>
              @for(f of dashboard()?.openFlags || []; track f.flagId) {
                <tr>
                  <td><b>FLG{{ f.flagId }}</b></td>
                  <td>{{ f.flagTitle }}</td>
                  <td style="max-width:300px">{{ f.flagDescription }}</td>
                  <td><span class="badge" [class.badge-red]="f.severity==='HIGH'||f.severity==='CRITICAL'" [class.badge-orange]="f.severity==='MEDIUM'" [class.badge-gray]="f.severity==='LOW'">{{ f.severity }}</span></td>
                  <td><span class="badge badge-red">{{ f.status }}</span></td>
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
export class AuditorDashboardComponent implements OnInit {
  private svc = inject(AuditorService);
  loading   = signal(true);
  dashboard = signal<any>(null);

  ngOnInit() {
    this.svc.getDashboard().subscribe({
      next: d => { this.dashboard.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
