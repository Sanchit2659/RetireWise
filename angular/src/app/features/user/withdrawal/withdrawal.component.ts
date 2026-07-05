import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { InvestmentService } from '@core/services/investment.service';
import { ToastService } from '@core/services/toast.service';
import { WithdrawalRequest } from '@core/models/investment.model';

@Component({
  selector: 'rw-withdrawal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">Withdrawal Request</h2>
  <p class="text-muted" style="margin-bottom:20px">All withdrawals require Trustee approval and are processed within 5–7 business days.</p>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px" class="wd-grid">
    <div class="card">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2"/></svg>
        <h3>Raise Claim Form</h3>
      </div>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-group">
          <label class="form-label">Withdrawal Amount (₹)</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <input class="form-control" type="number" formControlName="requestedAmount" placeholder="Enter amount to withdraw">
          </div>
          @if(form.get('requestedAmount')?.invalid && form.get('requestedAmount')?.touched) { <div class="field-error">Minimum withdrawal is ₹100</div> }
        </div>
        <div class="form-group">
          <label class="form-label">Reason for Withdrawal</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>
            <select class="form-control" formControlName="withdrawalReason">
              <option value="">Select reason</option>
              <option>Retirement</option>
              <option>Medical Emergency</option>
              <option>Higher Education for Children</option>
              <option>Home Purchase</option>
              <option>Other</option>
            </select>
          </div>
          @if(form.get('withdrawalReason')?.invalid && form.get('withdrawalReason')?.touched) { <div class="field-error">Please select a reason</div> }
        </div>
        <div class="alert alert-orange mb-16">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Early withdrawals incur applicable penalties. All withdrawals require Trustee approval.
        </div>
        <button type="submit" class="btn btn-primary btn-full" style="padding:12px" [disabled]="loading()">
          @if(loading()) { <span class="spinner"></span> } @else { Submit Claim }
        </button>
      </form>
    </div>

    <div class="card">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:20px">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <h3>Claim Status & History</h3>
      </div>
      @if(fetching()) { <div class="loading-overlay"><div class="spinner"></div></div> }
      @else if(claims().length === 0) {
        <div class="empty-state">
          <div style="width:60px;height:60px;border-radius:50%;background:var(--bg-page);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#9E9E9E" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>
          </div>
          <h3>No withdrawal claims yet.</h3>
          <p>Submit a claim using the form.</p>
        </div>
      } @else {
        <div style="display:flex;flex-direction:column;gap:10px">
          @for(c of claims(); track c.withdrawalId) {
            <div style="border:1px solid var(--border);border-radius:var(--radius);padding:12px">
              <div class="flex-between"><b>WTH{{ c.withdrawalId }}</b><span class="badge" [class.badge-orange]="c.status==='PENDING'" [class.badge-green]="c.status==='APPROVED'" [class.badge-red]="c.status==='REJECTED'">{{ c.status }}</span></div>
              <div class="text-muted text-sm mt-4">Amount: <b>₹ {{ c.requestedAmount | number:'1.0-0' }}</b></div>
              <div class="text-muted text-sm">Reason: {{ c.withdrawalReason }}</div>
              <div class="text-muted text-sm">Date: {{ c.requestDate | date:'dd MMM yyyy' }}</div>
              @if(c.remarks) { <div class="text-muted text-sm">Remarks: {{ c.remarks }}</div> }
            </div>
          }
        </div>
      }
    </div>
  </div>
</div>
  `
})
export class WithdrawalComponent implements OnInit {
  private svc   = inject(InvestmentService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  loading  = signal(false);
  fetching = signal(true);
  claims   = signal<WithdrawalRequest[]>([]);

  form = this.fb.group({
    requestedAmount:  [null, [Validators.required, Validators.min(100)]],
    withdrawalReason: ['', Validators.required]
  });

  ngOnInit() {
    this.svc.getMyWithdrawals().subscribe({ next: w => { this.claims.set(w); this.fetching.set(false); }, error: () => this.fetching.set(false) });
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.svc.raiseWithdrawal(this.form.value as any).subscribe({
      next: w => { this.toast.success('Withdrawal claim submitted! Awaiting Trustee approval.'); this.claims.update(c => [w, ...c]); this.form.reset(); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
