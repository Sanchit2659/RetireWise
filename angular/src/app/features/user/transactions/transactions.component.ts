import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InvestmentService } from '@core/services/investment.service';
import { InvestmentTransaction } from '@core/models/investment.model';

@Component({
  selector: 'rw-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
<div class="page-body">
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
    <div style="background:var(--green-light);width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
    </div>
    <div><h2 style="margin-bottom:2px">Transactions Ledger</h2><p class="text-muted text-sm">View and track all your transactions.</p></div>
  </div>

  <div class="card">
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px">
      <div class="input-wrap" style="flex:1;min-width:180px">
        <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input class="form-control" placeholder="Search transactions..." [(ngModel)]="searchQuery" (ngModelChange)="filter()">
      </div>
      <select class="form-control" style="width:160px;padding-left:12px" [(ngModel)]="typeFilter" (ngModelChange)="filter()">
        <option value="">All Types</option>
        <option value="CONTRIBUTION">Contribution</option>
        <option value="WITHDRAWAL">Withdrawal</option>
      </select>
      <select class="form-control" style="width:160px;padding-left:12px" [(ngModel)]="statusFilter" (ngModelChange)="filter()">
        <option value="">All Status</option>
        <option value="SUCCESS">Success</option>
        <option value="PENDING">Pending</option>
        <option value="FAILED">Failed</option>
      </select>
    </div>

    @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
    @else if(filtered().length === 0) {
      <div class="empty-state">
        <div style="width:64px;height:64px;border-radius:50%;background:var(--bg-page);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9E9E9E" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <h3>No transactions found</h3><p>Try adjusting your filters.</p>
      </div>
    } @else {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Ref #</th><th>Date</th><th>Goal</th><th>Type</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead>
          <tbody>
            @for(t of filtered(); track t.transactionId) {
              <tr>
                <td class="text-muted text-sm">{{ t.referenceNumber || '—' }}</td>
                <td>{{ t.transactionDate | date:'dd MMM yyyy' }}</td>
                <td>{{ t.goal?.goalName || 'General' }}</td>
                <td>{{ t.transactionType }}</td>
                <td [class.text-green]="t.transactionType==='CONTRIBUTION'" [class.text-red]="t.transactionType==='WITHDRAWAL'" style="font-weight:600">
                  {{ t.transactionType === 'WITHDRAWAL' ? '- ' : '+ ' }}₹ {{ t.amount | number:'1.0-0' }}
                </td>
                <td>{{ t.paymentMethod }}</td>
                <td><span class="badge" [class.badge-green]="t.status==='SUCCESS'" [class.badge-orange]="t.status==='PENDING'" [class.badge-red]="t.status==='FAILED'">{{ t.status }}</span></td>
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
export class TransactionsComponent implements OnInit {
  private svc = inject(InvestmentService);
  loading     = signal(true);
  all         = signal<InvestmentTransaction[]>([]);
  filtered    = signal<InvestmentTransaction[]>([]);
  searchQuery = '';
  typeFilter  = '';
  statusFilter = '';

  ngOnInit() {
    this.svc.getTransactions().subscribe({ next: t => { this.all.set(t); this.filtered.set(t); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  filter() {
    this.filtered.set(this.all().filter(t =>
      (!this.searchQuery || t.referenceNumber?.toLowerCase().includes(this.searchQuery.toLowerCase()) || t.goal?.goalName?.toLowerCase().includes(this.searchQuery.toLowerCase())) &&
      (!this.typeFilter || t.transactionType === this.typeFilter) &&
      (!this.statusFilter || t.status === this.statusFilter)
    ));
  }
}
