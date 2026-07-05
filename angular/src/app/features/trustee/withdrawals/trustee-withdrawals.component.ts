import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TrusteeService } from '@core/services/trustee.service';
import { ToastService } from '@core/services/toast.service';
import { WithdrawalRequest } from '@core/models/investment.model';

@Component({
  selector: 'rw-trustee-withdrawals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">Withdrawal Claims Administration</h2>
  <p class="text-muted" style="margin-bottom:20px">Verify user withdrawal requests and approve or reject payouts.</p>

  <!-- Pending Queue -->
  <div class="card mb-16">
    <h3 style="margin-bottom:16px;color:var(--warning)">Pending Claims Queue</h3>
    @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
    @else if(pending().length === 0) {
      <div class="alert alert-green"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> No pending claims — all caught up!</div>
    } @else {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Claim ID</th><th>User</th><th>Amount</th><th>Reason</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            @for(w of pending(); track w.withdrawalId) {
              <tr>
                <td><b>WTH{{ w.withdrawalId }}</b></td>
                <td>
                  <b>{{ w.user?.fullName }}</b>
                  <div class="text-muted text-sm">{{ w.user?.email }}</div>
                  <div class="text-muted text-sm">{{ w.user?.mobileNumber }}</div>
                </td>
                <td>₹ {{ w.requestedAmount | number:'1.0-0' }}</td>
                <td>{{ w.withdrawalReason }}</td>
                <td>{{ w.requestDate | date:'dd MMM yyyy' }}</td>
                <td>
                  <div style="display:flex;gap:6px">
                    <button class="btn btn-primary btn-sm" (click)="decide(w, 'APPROVED')" [disabled]="processingId() === w.withdrawalId">Approve</button>
                    <button class="btn btn-danger btn-sm" (click)="openRejectModal(w)" [disabled]="processingId() === w.withdrawalId">Reject</button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  </div>

  <!-- Processed Registry -->
  <div class="card">
    <div class="flex-between mb-16">
      <h3>Processed Claims Registry</h3>
      <input class="form-control no-icon" placeholder="Search..." [(ngModel)]="searchQuery" style="width:240px">
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Claim ID</th><th>User</th><th>Amount</th><th>Reason</th><th>Processed Date</th><th>Status</th><th>Remarks</th></tr></thead>
        <tbody>
          @for(w of filteredProcessed(); track w.withdrawalId) {
            <tr>
              <td><b>WTH{{ w.withdrawalId }}</b></td>
              <td>{{ w.user?.fullName }}</td>
              <td>₹ {{ w.requestedAmount | number:'1.0-0' }}</td>
              <td>{{ w.withdrawalReason }}</td>
              <td>{{ w.approvedDate | date:'dd MMM yyyy' }}</td>
              <td><span class="badge" [class.badge-green]="w.status==='APPROVED'" [class.badge-red]="w.status==='REJECTED'">{{ w.status }}</span></td>
              <td class="text-muted text-sm">{{ w.remarks || '—' }}</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  </div>
</div>

<!-- Reject Modal -->
@if(rejectModal()) {
  <div style="position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:500;display:flex;align-items:center;justify-content:center">
    <div class="card" style="width:420px;max-width:94vw">
      <div class="flex-between mb-16"><h3>Reject Withdrawal</h3><button (click)="rejectModal.set(null)" style="background:none;border:none;font-size:22px;cursor:pointer">×</button></div>
      <div class="form-group"><label class="form-label">Rejection Reason</label><textarea class="form-control no-icon" [(ngModel)]="rejectReason" rows="3" placeholder="Enter reason for rejection..."></textarea></div>
      <div class="flex-between mt-16">
        <button class="btn btn-outline" (click)="rejectModal.set(null)">Cancel</button>
        <button class="btn btn-danger" (click)="confirmReject()">Confirm Rejection</button>
      </div>
    </div>
  </div>
}
  `
})
export class TrusteeWithdrawalsComponent implements OnInit {
  private svc   = inject(TrusteeService);
  private toast = inject(ToastService);

  loading      = signal(true);
  processingId = signal<number | null>(null);
  rejectModal  = signal<WithdrawalRequest | null>(null);
  rejectReason = '';
  searchQuery  = '';

  pending   = signal<WithdrawalRequest[]>([]);
  processed = signal<WithdrawalRequest[]>([]);

  filteredProcessed() {
    return this.processed().filter(w =>
      !this.searchQuery || w.user?.fullName?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      `WTH${w.withdrawalId}`.includes(this.searchQuery));
  }

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.svc.getAllWithdrawals().subscribe({
      next: all => {
        this.pending.set(all.filter(w => w.status === 'PENDING'));
        this.processed.set(all.filter(w => w.status !== 'PENDING'));
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  decide(w: WithdrawalRequest, decision: string, remarks?: string) {
    this.processingId.set(w.withdrawalId!);
    this.svc.decideWithdrawal(w.withdrawalId!, decision, remarks).subscribe({
      next: updated => {
        this.toast.success(`Withdrawal ${decision.toLowerCase()} successfully`);
        this.pending.update(list => list.filter(x => x.withdrawalId !== w.withdrawalId));
        this.processed.update(list => [updated, ...list]);
        this.processingId.set(null);
      },
      error: () => this.processingId.set(null)
    });
  }

  openRejectModal(w: WithdrawalRequest) { this.rejectModal.set(w); this.rejectReason = ''; }

  confirmReject() {
    const w = this.rejectModal();
    if (!w) return;
    this.rejectModal.set(null);
    this.decide(w, 'REJECTED', this.rejectReason);
  }
}
