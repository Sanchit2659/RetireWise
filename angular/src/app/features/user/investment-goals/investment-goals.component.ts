import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { InvestmentService } from '@core/services/investment.service';
import { ToastService } from '@core/services/toast.service';
import { InvestmentGoal } from '@core/models/investment.model';

@Component({
  selector: 'rw-investment-goals',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
<div class="page-body">
  <div class="flex-between mb-20">
    <div><h2>Investment Goals & Contributions</h2><p class="text-muted text-sm">Manage goals, track progress, and invest.</p></div>
    <button class="btn btn-primary" (click)="showModal.set(true)">+ Add New Goal</button>
  </div>

  <!-- Tabs -->
  <div class="tab-bar" style="display:flex;border-bottom:2px solid var(--border);margin-bottom:24px">
    @for(tab of tabs; track tab.id) {
      <button class="tab-btn" [class.active]="activeTab()===tab.id"
        style="padding:10px 24px;background:none;border:none;cursor:pointer;font-size:14px;font-weight:600;color:var(--text-secondary);border-bottom:3px solid transparent;margin-bottom:-2px"
        [style.color]="activeTab()===tab.id ? 'var(--green-main)' : 'var(--text-secondary)'"
        [style.border-bottom-color]="activeTab()===tab.id ? 'var(--green-main)' : 'transparent'"
        (click)="activeTab.set(tab.id)">{{ tab.label }}</button>
    }
  </div>

  <!-- Tab: Goals -->
  @if(activeTab() === 'goals') {
    @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
    @else if(goals().length === 0) {
      <div class="empty-state"><div class="icon">🎯</div><h3>No goals yet</h3><p>Create your first goal to start investing.</p></div>
    } @else {
      @for(g of goals(); track g.goalId) {
        <div style="border:1px solid var(--border);border-radius:var(--radius);padding:16px;margin-bottom:12px">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
            <div style="width:44px;height:44px;border-radius:10px;background:var(--green-light);display:flex;align-items:center;justify-content:center;font-size:20px">{{ g.goalEmoji || '🏠' }}</div>
            <div style="flex:1"><b>{{ g.goalName }}</b><p class="text-muted text-sm">Target: ₹ {{ g.targetAmount | number:'1.0-0' }} | By {{ g.targetDate | date:'MMM yyyy' }}</p></div>
            <div style="text-align:right"><b>₹ {{ (g.achievedAmount||0) | number:'1.0-0' }}</b><p class="text-muted text-sm">{{ pct(g) | number:'1.1-1' }}%</p></div>
            <span class="badge badge-green">{{ g.goalStatus }}</span>
          </div>
          <div style="height:8px;border-radius:4px;background:var(--border);overflow:hidden"><div [style.width.%]="pct(g)" style="height:100%;background:var(--green-main);border-radius:4px"></div></div>
          <div class="flex-between mt-8">
            <span class="text-muted text-sm">SIP: ₹ {{ g.monthlyInvestableAmount | number:'1.0-0' }}/month</span>
            <button class="btn btn-primary btn-sm" (click)="selectGoalAndInvest(g)">Invest →</button>
          </div>
        </div>
      }
    }
  }

  <!-- Tab: Contribute -->
  @if(activeTab() === 'contribute') {
    <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:16px" class="contrib-grid">
      <div class="card">
        <h3 style="margin-bottom:20px">Make a Contribution</h3>
        <form [formGroup]="investForm" (ngSubmit)="invest()">
          <div class="form-group">
            <label class="form-label">1. Select Goal</label>
            <div class="input-wrap">
              <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
              <select class="form-control" formControlName="goalId">
                @for(g of goals(); track g.goalId) { <option [value]="g.goalId">{{ g.goalName }}</option> }
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">2. Amount (₹)</label>
            <div class="input-wrap">
              <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              <input class="form-control" type="number" formControlName="amount" placeholder="Enter amount" min="100">
            </div>
            @if(investForm.get('amount')?.invalid && investForm.get('amount')?.touched) { <div class="field-error">Minimum ₹100</div> }
          </div>
          <div class="form-group">
            <label class="form-label">3. Payment Method</label>
            <div style="display:flex;gap:10px">
              <label style="flex:1;border:2px solid;border-radius:var(--radius);padding:12px;display:flex;align-items:center;gap:8px;cursor:pointer"
                [style.border-color]="investForm.get('paymentMethod')?.value==='UPI' ? 'var(--green-main)' : 'var(--border)'"
                [style.background]="investForm.get('paymentMethod')?.value==='UPI' ? 'var(--green-light)' : '#fff'">
                <input type="radio" formControlName="paymentMethod" value="UPI"> <b>UPI</b>
              </label>
              <label style="flex:1;border:2px solid var(--border);border-radius:var(--radius);padding:12px;display:flex;align-items:center;gap:8px;cursor:pointer">
                <input type="radio" formControlName="paymentMethod" value="NET_BANKING"> <b>Net Banking</b>
              </label>
            </div>
          </div>
          @if(investForm.get('paymentMethod')?.value === 'UPI') {
            <div class="form-group">
              <label class="form-label">UPI ID</label>
              <div class="input-wrap"><svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
              <input class="form-control" formControlName="upiId" placeholder="yourname@upi"></div>
            </div>
          }
          <button type="submit" class="btn btn-primary btn-full" style="padding:12px" [disabled]="investing()">
            @if(investing()) { <span class="spinner"></span> } @else { Proceed to Pay → }
          </button>
        </form>
      </div>
      <div class="card">
        <h3 style="margin-bottom:16px">Summary</h3>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:14px">
          <div class="flex-between"><span class="text-muted">Selected Goal</span><b>{{ selectedGoalName() }}</b></div>
          <div class="flex-between"><span class="text-muted">Amount</span><b>₹ {{ investForm.get('amount')?.value || 0 | number:'1.0-0' }}</b></div>
          <div class="flex-between"><span class="text-muted">Payment</span><b>{{ investForm.get('paymentMethod')?.value }}</b></div>
        </div>
        <div class="alert alert-green mt-16" style="font-size:12px">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Investments are managed by SEBI-registered Asset Managers.
        </div>
      </div>
    </div>
  }

</div>

<!-- Add Goal Modal -->
@if(showModal()) {
  <div style="position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:500;display:flex;align-items:center;justify-content:center">
    <div class="card" style="width:460px;max-width:94vw">
      <div class="flex-between mb-16"><h3>Create New Goal</h3><button (click)="showModal.set(false)" style="background:none;border:none;font-size:22px;cursor:pointer">×</button></div>
      <form [formGroup]="goalForm" (ngSubmit)="createGoal()">
        <div class="form-group"><label class="form-label">Goal Name</label><input class="form-control no-icon" formControlName="goalName" placeholder="e.g. Child Education"></div>
        <div class="form-group"><label class="form-label">Target Amount (₹)</label><input class="form-control no-icon" type="number" formControlName="targetAmount" placeholder="Enter target amount"></div>
        <div class="form-group"><label class="form-label">Target Date</label><input class="form-control no-icon" type="date" formControlName="targetDate"></div>
        <div class="form-group"><label class="form-label">Monthly SIP Amount (₹)</label><input class="form-control no-icon" type="number" formControlName="monthlyInvestableAmount" placeholder="Monthly amount"></div>
        <div class="flex-between mt-16">
          <button type="button" class="btn btn-outline" (click)="showModal.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="creating()">
            @if(creating()) { <span class="spinner"></span> } @else { Create Goal }
          </button>
        </div>
      </form>
    </div>
  </div>
}
  `
})
export class InvestmentGoalsComponent implements OnInit {
  private svc   = inject(InvestmentService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  loading    = signal(true);
  investing  = signal(false);
  creating   = signal(false);
  showModal  = signal(false);
  goals      = signal<InvestmentGoal[]>([]);
  activeTab  = signal<'goals'|'contribute'>('goals');
  tabs = [{ id: 'goals' as const, label: 'My Goals' }, { id: 'contribute' as const, label: 'Make a Contribution' }];

  selectedGoalName = () => {
    const id = this.investForm.get('goalId')?.value;
    return this.goals().find(g => g.goalId == id)?.goalName ?? '-';
  };

  investForm = this.fb.group({
    goalId:        [null, Validators.required],
    amount:        [null, [Validators.required, Validators.min(100)]],
    paymentMethod: ['UPI'],
    upiId:         ['']
  });

  goalForm = this.fb.group({
    goalName:               ['', Validators.required],
    targetAmount:           [null, [Validators.required, Validators.min(1000)]],
    targetDate:             ['', Validators.required],
    monthlyInvestableAmount:[null, [Validators.required, Validators.min(100)]]
  });

  ngOnInit() {
    this.svc.getGoals().subscribe({ next: g => { this.goals.set(g); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  pct(g: InvestmentGoal) { return g.targetAmount ? Math.min(100, ((g.achievedAmount||0)/g.targetAmount)*100) : 0; }

  selectGoalAndInvest(g: InvestmentGoal) {
    this.investForm.patchValue({ goalId: g.goalId as any });
    this.activeTab.set('contribute');
  }

  invest() {
    if (this.investForm.invalid) { this.investForm.markAllAsTouched(); return; }
    this.investing.set(true);
    const v = this.investForm.value;
    this.svc.createTransaction({ goalId: +v.goalId!, amount: v.amount!, transactionType: 'CONTRIBUTION', paymentMethod: v.paymentMethod!, upiId: v.upiId ?? undefined })
      .subscribe({ next: () => { this.toast.success('Payment initiated successfully!'); this.investing.set(false); this.ngOnInit(); }, error: () => this.investing.set(false) });
  }

  createGoal() {
    if (this.goalForm.invalid) { this.goalForm.markAllAsTouched(); return; }
    this.creating.set(true);
    this.svc.createGoal(this.goalForm.value as any).subscribe({
      next: () => { this.toast.success('Goal created!'); this.creating.set(false); this.showModal.set(false); this.ngOnInit(); },
      error: () => this.creating.set(false)
    });
  }
}
