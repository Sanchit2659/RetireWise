import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AuditorService } from '@core/services/auditor.service';
import { ToastService } from '@core/services/toast.service';
import { Report } from '@core/models/asset-manager.model';

@Component({
  selector: 'rw-auditor-review',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">Portfolio Reconciliation Statement Review</h2>
  <p class="text-muted" style="margin-bottom:20px">Cross-examine reported balances against live asset transactions and ledger entries.</p>

  <!-- Report Selector -->
  <div class="card mb-16">
    <h3 style="margin-bottom:16px">Select Report for Verification</h3>
    <div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap">
      <div style="flex:1" class="form-group" style="margin-bottom:0">
        <select class="form-control no-icon" [(ngModel)]="selectedReportId" (ngModelChange)="selectReport($event)">
          <option value="">— Choose a Pending Statement to Reconcile —</option>
          @for(r of pendingReports(); track r.reportId) {
            <option [value]="r.reportId">REP{{ r.reportId }} – {{ r.assetManager?.managerName }} – {{ r.reportName }}</option>
          }
        </select>
      </div>
      <button class="btn btn-primary" (click)="loadSelected()" [disabled]="!selectedReportId">Load Statement</button>
    </div>
  </div>

  <!-- Report Detail -->
  @if(selectedReport()) {
    <div class="card mb-16">
      <div class="flex-between mb-16">
        <div>
          <h3>REP{{ selectedReport()!.reportId }} – {{ selectedReport()!.reportName }}</h3>
          <div class="text-muted text-sm">{{ selectedReport()!.assetManager?.managerName }} | {{ selectedReport()!.reportingPeriodStart | date:'MMM yyyy' }} – {{ selectedReport()!.reportingPeriodEnd | date:'MMM yyyy' }}</div>
        </div>
        <span class="badge badge-orange">{{ selectedReport()!.status }}</span>
      </div>

      <div class="stats-grid stats-grid-4 mb-16">
        <div class="stat-card"><div class="label">Reported Net Assets</div><div class="value">₹ {{ selectedReport()!.totalMarketValue | number:'1.0-0' }}</div></div>
        <div class="stat-card"><div class="label">P&L Declared</div><div class="value" [class.text-green]="selectedReport()!.totalProfitLoss>=0" [class.text-red]="selectedReport()!.totalProfitLoss<0">{{ selectedReport()!.totalProfitLoss >= 0 ? '+' : '' }}₹ {{ selectedReport()!.totalProfitLoss | number:'1.0-0' }}</div></div>
        <div class="stat-card"><div class="label">Portfolio</div><div class="value" style="font-size:14px">{{ selectedReport()!.portfolio?.portfolioName }}</div></div>
        <div class="stat-card"><div class="label">Submitted</div><div class="value" style="font-size:14px">{{ selectedReport()!.generatedAt | date:'dd MMM yyyy' }}</div></div>
      </div>

      <!-- Review Form -->
      <form [formGroup]="reviewForm">
        <div class="form-group">
          <label class="form-label">Audit Remarks / Clarification Notes</label>
          <textarea class="form-control no-icon" formControlName="reviewComments" rows="4" placeholder="Document your findings, discrepancy observations..."></textarea>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">
          <button type="button" class="btn btn-primary" (click)="setDecision('APPROVED')" [disabled]="submitting()">✓ Approve Report</button>
          <button type="button" class="btn btn-danger"  (click)="setDecision('FLAGGED')"  [disabled]="submitting()">⚑ Flag Discrepancy</button>
          <button type="button" class="btn btn-outline" (click)="setDecision('REJECTED')" [disabled]="submitting()">✕ Reject Report</button>
        </div>
      </form>
    </div>

    <!-- Flag Form -->
    <div class="card">
      <h3 style="margin-bottom:16px">Raise Discrepancy Flag</h3>
      <form [formGroup]="flagForm" (ngSubmit)="raiseFlag()">
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Flag Title</label><input class="form-control no-icon" formControlName="flagTitle" placeholder="e.g. Valuation Discrepancy"></div>
          <div class="form-group">
            <label class="form-label">Severity</label>
            <select class="form-control no-icon" formControlName="severity">
              <option value="LOW">Low</option><option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option><option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div class="form-group" style="grid-column:span 2">
            <label class="form-label">Flag Description</label>
            <textarea class="form-control no-icon" formControlName="flagDescription" rows="3" placeholder="Describe the discrepancy in detail..."></textarea>
          </div>
        </div>
        <button type="submit" class="btn btn-warning" [disabled]="flagging()">@if(flagging()) { <span class="spinner"></span> } @else { Raise Flag }</button>
      </form>
    </div>
  }
</div>
  `
})
export class AuditorReviewComponent implements OnInit {
  private svc   = inject(AuditorService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  loading         = signal(true);
  submitting      = signal(false);
  flagging        = signal(false);
  pendingReports  = signal<Report[]>([]);
  selectedReport  = signal<Report | null>(null);
  selectedReportId = '';

  reviewForm = this.fb.group({ reviewComments: [''] });
  flagForm   = this.fb.group({
    flagTitle:       ['', Validators.required],
    flagDescription: ['', Validators.required],
    severity:        ['MEDIUM']
  });

  ngOnInit() {
    this.svc.getPendingReports().subscribe({ next: r => { this.pendingReports.set(r); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  selectReport(id: string) { if (!id) this.selectedReport.set(null); }

  loadSelected() {
    const r = this.pendingReports().find(x => x.reportId == +this.selectedReportId);
    if (r) { this.selectedReport.set(r); this.toast.info('Statement loaded.'); }
  }

  setDecision(decision: string) {
    const comments = this.reviewForm.get('reviewComments')?.value;
    if (!comments) { this.toast.error('Please add audit remarks before submitting'); return; }
    this.submitting.set(true);
    this.svc.submitReview({ reportId: this.selectedReport()!.reportId!, decision, reviewComments: comments }).subscribe({
      next: () => {
        this.toast.success(`Report ${decision.toLowerCase()} and forwarded to Trustee.`);
        this.pendingReports.update(list => list.filter(r => r.reportId !== this.selectedReport()!.reportId));
        this.selectedReport.set(null);
        this.selectedReportId = '';
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false)
    });
  }

  raiseFlag() {
    if (this.flagForm.invalid || !this.selectedReport()) { this.flagForm.markAllAsTouched(); return; }
    this.flagging.set(true);
    this.svc.raiseFlag({ reportId: this.selectedReport()!.reportId!, ...this.flagForm.value as any }).subscribe({
      next: () => { this.toast.success('Discrepancy flag raised and Trustee notified.'); this.flagForm.reset({ severity: 'MEDIUM' }); this.flagging.set(false); },
      error: () => this.flagging.set(false)
    });
  }
}
