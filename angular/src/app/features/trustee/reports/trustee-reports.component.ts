import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrusteeService } from '@core/services/trustee.service';
import { Report } from '@core/models/asset-manager.model';

@Component({
  selector: 'rw-trustee-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">Fund Reporting & Compliance Review</h2>
  <p class="text-muted" style="margin-bottom:20px">Verify portfolio statements compiled by Asset Managers and review audit status.</p>

  <div class="card">
    <h3 style="margin-bottom:16px">Fund Manager Portfolio Statements</h3>
    @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
    @else if(reports().length === 0) {
      <div class="empty-state"><div class="icon">📊</div><h3>No reports submitted yet</h3></div>
    } @else {
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Report ID</th><th>Asset Manager</th><th>Report Name</th>
              <th>Period</th><th>Net Assets</th><th>P&L</th>
              <th>Audit Status</th>
            </tr>
          </thead>
          <tbody>
            @for(r of reports(); track r.reportId) {
              <tr>
                <td><b>REP{{ r.reportId }}</b></td>
                <td>{{ r.assetManager?.managerName }}</td>
                <td>{{ r.reportName }}</td>
                <td class="text-sm">{{ r.reportingPeriodStart | date:'MMM yyyy' }} – {{ r.reportingPeriodEnd | date:'MMM yyyy' }}</td>
                <td>₹ {{ r.totalMarketValue | number:'1.0-0' }}</td>
                <td [class.text-green]="r.totalProfitLoss >= 0" [class.text-red]="r.totalProfitLoss < 0">
                  {{ r.totalProfitLoss >= 0 ? '+' : '' }}₹ {{ r.totalProfitLoss | number:'1.0-0' }}
                </td>
                <td>
                  <span class="badge"
                    [class.badge-green]="r.status==='APPROVED'"
                    [class.badge-red]="r.status==='FLAGGED' || r.status==='REJECTED'"
                    [class.badge-orange]="r.status==='PENDING'">
                    {{ r.status }}
                  </span>
                </td>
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
export class TrusteeReportsComponent implements OnInit {
  private svc = inject(TrusteeService);
  loading = signal(true);
  reports = signal<Report[]>([]);

  ngOnInit() {
    this.svc.getAllReports().subscribe({
      next: r => { this.reports.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
