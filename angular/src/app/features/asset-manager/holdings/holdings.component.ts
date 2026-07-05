import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AssetManagerService } from '@core/services/asset-manager.service';
import { ToastService } from '@core/services/toast.service';
import { Holding, Portfolio } from '@core/models/asset-manager.model';

@Component({
  selector: 'rw-holdings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
<div class="page-body">
  <div class="flex-between mb-20">
    <div><h2>Holdings & Positions Management</h2><p class="text-muted text-sm">Add new holdings, liquidate assets, and prepare performance statements.</p></div>
    <div style="display:flex;gap:8px">
      <button class="btn btn-primary" (click)="buyModal.set(true)">Buy Asset</button>
    </div>
  </div>

  <!-- Portfolio selector -->
  <div class="card mb-16">
    <div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap">
      <div style="flex:1" class="form-group" style="margin-bottom:0">
        <label class="form-label">Select Portfolio</label>
        <select class="form-control no-icon" [(ngModel)]="selectedPortfolioId" (ngModelChange)="loadHoldings($event)">
          <option value="">— Select a portfolio —</option>
          @for(p of portfolios(); track p.portfolioId) {
            <option [value]="p.portfolioId">{{ p.portfolioName }}</option>
          }
        </select>
      </div>
      <button class="btn btn-outline" (click)="createPortfolioModal.set(true)">+ New Portfolio</button>
    </div>
  </div>

  <!-- Holdings table -->
  <div class="card">
    <div class="alert alert-green mb-16">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
      AVAILABLE CASH RESERVES (UNINVESTED CAPITAL): <b>Tracked via portfolio total</b>
    </div>
    <h3 style="margin-bottom:16px">Active Portfolio Holdings</h3>
    @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
    @else if(holdings().length === 0) {
      <div class="empty-state"><div class="icon">📈</div><h3>No holdings yet</h3><p>Buy assets to populate this portfolio.</p></div>
    } @else {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Asset Name</th><th>Category</th><th>Qty</th><th>Buy Price</th><th>Current Price</th><th>Market Value</th><th>Unrealized P&L</th><th>Action</th></tr></thead>
          <tbody>
            @for(h of holdings(); track h.holdingId) {
              <tr>
                <td><b>{{ h.assetName }}</b></td>
                <td><span class="badge badge-blue">{{ h.assetType }}</span></td>
                <td>{{ h.quantity }}</td>
                <td>₹ {{ h.purchasePrice | number:'1.2-2' }}</td>
                <td>₹ {{ h.currentPrice | number:'1.2-2' }}</td>
                <td>₹ {{ h.marketValue | number:'1.0-0' }}</td>
                <td [class.text-green]="h.gainLoss >= 0" [class.text-red]="h.gainLoss < 0">
                  {{ h.gainLoss >= 0 ? '+' : '' }}₹ {{ h.gainLoss | number:'1.0-0' }}
                  ({{ h.purchasePrice > 0 ? ((h.gainLoss / (h.purchasePrice * h.quantity)) * 100 | number:'1.2-2') : 0 }}%)
                </td>
                <td>
                  <button class="btn btn-danger btn-sm" (click)="sell(h)" [disabled]="sellingId() === h.holdingId">
                    @if(sellingId() === h.holdingId) { <span class="spinner"></span> } @else { Sell }
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  </div>
</div>

<!-- Buy Asset Modal -->
@if(buyModal()) {
  <div style="position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:500;display:flex;align-items:center;justify-content:center">
    <div class="card" style="width:480px;max-width:94vw">
      <div class="flex-between mb-16"><h3>Buy New Asset</h3><button (click)="buyModal.set(false)" style="background:none;border:none;font-size:22px;cursor:pointer">×</button></div>
      <form [formGroup]="buyForm" (ngSubmit)="buy()">
        <div class="form-group"><label class="form-label">Asset Name</label><input class="form-control no-icon" formControlName="assetName" placeholder="e.g. Reliance Industries Ltd"></div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Asset Type</label>
            <select class="form-control no-icon" formControlName="assetType">
              <option value="">Select type</option>
              <option>Equity</option><option>Stocks</option><option>Mutual Funds</option>
              <option>Government Bonds</option><option>Corporate Debt</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Quantity</label><input class="form-control no-icon" type="number" formControlName="quantity" placeholder="Quantity"></div>
          <div class="form-group"><label class="form-label">Buy Price (₹)</label><input class="form-control no-icon" type="number" formControlName="purchasePrice" placeholder="Per unit"></div>
          <div class="form-group"><label class="form-label">Current Price (₹)</label><input class="form-control no-icon" type="number" formControlName="currentPrice" placeholder="Current market price"></div>
        </div>
        <div class="flex-between mt-8">
          <button type="button" class="btn btn-outline" (click)="buyModal.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="buying()">@if(buying()) { <span class="spinner"></span> } @else { Confirm Purchase }</button>
        </div>
      </form>
    </div>
  </div>
}

<!-- Create Portfolio Modal -->
@if(createPortfolioModal()) {
  <div style="position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:500;display:flex;align-items:center;justify-content:center">
    <div class="card" style="width:400px;max-width:94vw">
      <div class="flex-between mb-16"><h3>Create Portfolio</h3><button (click)="createPortfolioModal.set(false)" style="background:none;border:none;font-size:22px;cursor:pointer">×</button></div>
      <div class="form-group"><label class="form-label">Portfolio Name</label><input class="form-control no-icon" [(ngModel)]="newPortfolioName" placeholder="e.g. Equity Growth Fund"></div>
      <div class="flex-between mt-16">
        <button class="btn btn-outline" (click)="createPortfolioModal.set(false)">Cancel</button>
        <button class="btn btn-primary" (click)="createPortfolio()">Create</button>
      </div>
    </div>
  </div>
}
  `
})
export class HoldingsComponent implements OnInit {
  private svc   = inject(AssetManagerService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  loading              = signal(true);
  buying               = signal(false);
  sellingId            = signal<number|null>(null);
  buyModal             = signal(false);
  createPortfolioModal = signal(false);
  portfolios           = signal<Portfolio[]>([]);
  holdings             = signal<Holding[]>([]);
  selectedPortfolioId  = '';
  newPortfolioName     = '';

  buyForm = this.fb.group({
    assetName:     ['', Validators.required],
    assetType:     ['', Validators.required],
    quantity:      [null, [Validators.required, Validators.min(0.0001)]],
    purchasePrice: [null, [Validators.required, Validators.min(0.01)]],
    currentPrice:  [null, [Validators.required, Validators.min(0.01)]]
  });

  ngOnInit() {
    this.svc.getPortfolios().subscribe({ next: p => { this.portfolios.set(p); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  loadHoldings(id: string) {
    if (!id) { this.holdings.set([]); return; }
    this.loading.set(true);
    this.svc.getHoldings(+id).subscribe({ next: h => { this.holdings.set(h); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  buy() {
    if (this.buyForm.invalid) { this.buyForm.markAllAsTouched(); return; }
    if (!this.selectedPortfolioId) { this.toast.error('Select a portfolio first'); return; }
    this.buying.set(true);
    this.svc.addHolding({ ...this.buyForm.value as any, portfolioId: +this.selectedPortfolioId }).subscribe({
      next: h => { this.toast.success('Asset purchased!'); this.holdings.update(list => [h, ...list]); this.buyModal.set(false); this.buyForm.reset(); this.buying.set(false); },
      error: () => this.buying.set(false)
    });
  }

  sell(h: Holding) {
    if (!confirm(`Sell all units of ${h.assetName}?`)) return;
    this.sellingId.set(h.holdingId!);
    this.svc.sellHolding(h.holdingId!).subscribe({
      next: () => { this.toast.success(`${h.assetName} position closed.`); this.holdings.update(list => list.filter(x => x.holdingId !== h.holdingId)); this.sellingId.set(null); },
      error: () => this.sellingId.set(null)
    });
  }

  createPortfolio() {
    if (!this.newPortfolioName.trim()) return;
    this.svc.createPortfolio(this.newPortfolioName).subscribe({
      next: p => { this.toast.success('Portfolio created!'); this.portfolios.update(list => [...list, p]); this.createPortfolioModal.set(false); this.newPortfolioName = ''; },
      error: () => {}
    });
  }
}
