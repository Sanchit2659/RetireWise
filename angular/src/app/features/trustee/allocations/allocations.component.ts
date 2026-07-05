import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TrusteeService } from '@core/services/trustee.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'rw-allocations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">User Contributions & Assets Allocation</h2>
  <p class="text-muted" style="margin-bottom:20px">Monitor investor deposits and deploy unallocated capital to active mandates.</p>

  <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:16px" class="cm-grid">
    <!-- Allocation Form -->
    <div class="card">
      <h3 style="margin-bottom:4px">Allocation Manager</h3>
      <p class="text-muted text-sm mb-16">Deploy capital to an Asset Manager</p>
      <form [formGroup]="form" (ngSubmit)="allocate()">
        <div class="form-group">
          <label class="form-label">Asset Manager ID</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input class="form-control" type="number" formControlName="assetManagerId" placeholder="Enter Asset Manager ID">
          </div>
          @if(form.get('assetManagerId')?.invalid && form.get('assetManagerId')?.touched) {
            <div class="field-error">Asset Manager ID is required</div>
          }
        </div>
        <div class="form-group">
          <label class="form-label">Investment Category</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
            <select class="form-control" formControlName="categoryId">
              <option value="">Select Asset Class</option>
              @for(c of categories(); track c.categoryId) {
                <option [value]="c.categoryId">{{ c.categoryName }}</option>
              }
            </select>
          </div>
          @if(form.get('categoryId')?.invalid && form.get('categoryId')?.touched) {
            <div class="field-error">Category is required</div>
          }
        </div>
        <div class="form-group">
          <label class="form-label">Allocation Amount (₹)</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            <input class="form-control" type="number" formControlName="allocatedAmount" placeholder="Enter amount to deploy">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Notes (optional)</label>
          <textarea class="form-control no-icon" formControlName="notes" rows="3" placeholder="Allocation instructions..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-full" [disabled]="saving()">
          @if(saving()) { <span class="spinner"></span> } @else { Deploy Capital → }
        </button>
      </form>
    </div>

    <!-- Allocation History -->
    <div class="card">
      <h3 style="margin-bottom:16px">Asset Deployment History</h3>
      @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
      @else if(allocations().length === 0) {
        <div class="empty-state"><div class="icon">💰</div><h3>No allocations yet</h3></div>
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Asset Manager</th><th>Category</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              @for(a of allocations(); track a.allocationId) {
                <tr>
                  <td><b>ALC{{ a.allocationId }}</b></td>
                  <td>{{ a.assetManager?.managerName }}</td>
                  <td>{{ a.category?.categoryName }}</td>
                  <td>₹ {{ a.allocatedAmount | number:'1.0-0' }}</td>
                  <td>{{ a.allocationDate | date:'dd MMM yyyy' }}</td>
                  <td><span class="badge badge-green">{{ a.allocationStatus }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  </div>
</div>
  `
})
export class AllocationsComponent implements OnInit {
  private svc   = inject(TrusteeService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  loading     = signal(true);
  saving      = signal(false);
  allocations = signal<any[]>([]);
  categories  = signal<any[]>([]);

  form = this.fb.group({
    assetManagerId:  [null, Validators.required],
    categoryId:      ['', Validators.required],
    allocatedAmount: [null, [Validators.required, Validators.min(1000)]],
    notes:           ['']
  });

  ngOnInit() {
    this.svc.getAllocations().subscribe({ next: a => { this.allocations.set(a); this.loading.set(false); }, error: () => this.loading.set(false) });
    this.svc.getCategories().subscribe(c => this.categories.set(c));
  }

  allocate() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const v = this.form.value;
    this.svc.allocateFunds({ assetManagerId: +v.assetManagerId!, categoryId: +v.categoryId!, allocatedAmount: v.allocatedAmount!, notes: v.notes ?? undefined })
      .subscribe({
        next: a => { this.toast.success('Funds allocated successfully!'); this.allocations.update(list => [a, ...list]); this.form.reset(); this.saving.set(false); },
        error: () => this.saving.set(false)
      });
  }
}
