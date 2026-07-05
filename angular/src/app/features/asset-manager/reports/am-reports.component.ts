import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AssetManagerService } from '@core/services/asset-manager.service';
import { ToastService } from '@core/services/toast.service';
import { Report } from '@core/models/asset-manager.model';

@Component({
  selector: 'rw-am-reports',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
<div class="page-body">
  <div class="flex-between mb-20">
    <div><h2>Investment Reports</h2><p class="text-muted text-sm">Submit quarterly portfolio statements for Trustee and Auditor review.</p></div>
    <button class="btn btn-primary" (click)="showModal.set(true)">Submit New Report</button>
  </div>

  <div class="card">
    <h3 style="margin-bottom:16px">Submitted Reports</h3>
    @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
    @else if(reports().length === 0) {
      <div class="empty-state"><div class="icon">📊</div><h3>No reports submitted yet</h3><p>Submit your first quarterly report.</p></div>
    } @else {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Report ID</th><th>Report Name</th><th>Period</th><th>Net Assets</th><th>P&L</th><th>Status</th><th>Submitted</th></tr></thead>
          <tbody>
            @for(r of reports(); track r.reportId) {
              <tr>
                <td><b>REP{{ r.reportId }}</b></td>
                <td>{{ r.reportName }}</td>
                <td class="text-sm">{{ r.reportingPeriodStart | date:'MMM yyyy' }} – {{ r.reportingPeriodEnd | date:'MMM yyyy' }}</td>
                <td>₹ {{ r.totalMarketValue | number:'1.0-0' }}</td>
                <td [class.text-green]="r.totalProfitLoss>=0" [class.text-red]="r.totalProfitLoss<0">
                  {{ r.totalProfitLoss >= 0 ? '+' : '' }}₹ {{ r.totalProfitLoss | number:'1.0-0' }}
                </td>
                <td>
                  <span class="badge"
                    [class.badge-orange]="r.status==='PENDING'"
                    [class.badge-green]="r.status==='APPROVED'"
                    [class.badge-red]="r.status==='FLAGGED'||r.status==='REJECTED'">
                    {{ r.status }}
                  </span>
                </td>
                <td>{{ r.generatedAt | date:'dd MMM yyyy' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  </div>
</div>

@if(showModal()) {
  <div style="position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:500;display:flex;align-items:center;justify-content:center">
    <div class="card" style="width:520px;max-width:94vw">
      <div class="flex-between mb-16"><h3>Submit Investment Report</h3><button (click)="showModal.set(false)" style="background:none;border:none;font-size:22px;cursor:pointer">×</button></div>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-group"><label class="form-label">Portfolio ID</label><input class="form-control no-icon" type="number" formControlName="portfolioId" placeholder="Enter portfolio ID"></div>
        <div class="form-group"><label class="form-label">Report Title</label><input class="form-control no-icon" formControlName="reportName" placeholder="e.g. Q2 2026 Equity Performance Report"></div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Period Start</label><input class="form-control no-icon" type="date" formControlName="reportingPeriodStart"></div>
          <div class="form-group"><label class="form-label">Period End</label><input class="form-control no-icon" type="date" formControlName="reportingPeriodEnd"></div>
          <div class="form-group"><label class="form-label">Reported Net Assets (₹)</label><input class="form-control no-icon" type="number" formControlName="totalMarketValue"></div>
          <div class="form-group"><label class="form-label">Profit / Loss (₹)</label><input class="form-control no-icon" type="number" formControlName="totalProfitLoss"></div>
        </div>
        <div class="flex-between mt-8">
          <button type="button" class="btn btn-outline" (click)="showModal.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="submitting()">@if(submitting()) { <span class="spinner"></span> } @else { Submit Report }</button>
        </div>
      </form>
    </div>
  </div>
}
  `
})
export class AmReportsComponent implements OnInit {
  private svc   = inject(AssetManagerService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  loading    = signal(true);
  submitting = signal(false);
  showModal  = signal(false);
  reports    = signal<Report[]>([]);

  form = this.fb.group({
    portfolioId:           [null, Validators.required],
    reportName:            ['', Validators.required],
    reportingPeriodStart:  ['', Validators.required],
    reportingPeriodEnd:    ['', Validators.required],
    totalMarketValue:      [null, Validators.required],
    totalProfitLoss:       [null, Validators.required]
  });

  ngOnInit() {
    this.svc.getReports().subscribe({ next: r => { this.reports.set(r); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    this.svc.submitReport(this.form.value as any).subscribe({
      next: r => { this.toast.success('Report submitted. Status: Under Audit.'); this.reports.update(list => [r, ...list]); this.showModal.set(false); this.form.reset(); this.submitting.set(false); },
      error: () => this.submitting.set(false)
    });
  }
}
