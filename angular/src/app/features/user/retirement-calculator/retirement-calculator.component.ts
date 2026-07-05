import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

@Component({
  selector: 'rw-retirement-calculator',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
<div class="page-body">
  <div class="card" style="max-width:800px">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px">
      <div style="background:var(--green-light);width:48px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="10" y2="14"/><line x1="14" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/></svg>
      </div>
      <div><h2 style="margin-bottom:2px">Retirement Calculator</h2><p class="text-muted text-sm">Estimate your corpus based on your savings plan.</p></div>
    </div>
    <div class="grid-2">
      <div class="form-group">
        <label class="form-label">Current Age</label>
        <div style="position:relative"><input class="form-control no-icon" type="number" [(ngModel)]="inputs.currentAge" (ngModelChange)="calc()" min="18" max="70"><span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text-secondary);font-size:13px">Years</span></div>
      </div>
      <div class="form-group">
        <label class="form-label">Retirement Age</label>
        <div style="position:relative"><input class="form-control no-icon" type="number" [(ngModel)]="inputs.retirementAge" (ngModelChange)="calc()" min="40" max="80"><span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text-secondary);font-size:13px">Years</span></div>
      </div>
      <div class="form-group"><label class="form-label">Current Savings (₹)</label><input class="form-control no-icon" type="number" [(ngModel)]="inputs.currentSavings" (ngModelChange)="calc()"></div>
      <div class="form-group"><label class="form-label">Monthly SIP (₹)</label><input class="form-control no-icon" type="number" [(ngModel)]="inputs.monthlyInvest" (ngModelChange)="calc()"></div>
      <div class="form-group">
        <label class="form-label">Expected Annual Return (%)</label>
        <div style="position:relative"><input class="form-control no-icon" type="number" [(ngModel)]="inputs.annualReturn" (ngModelChange)="calc()" step="0.1"><span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text-secondary);font-size:13px">%</span></div>
      </div>
      <div class="form-group">
        <label class="form-label">Inflation Rate (%)</label>
        <div style="position:relative"><input class="form-control no-icon" type="number" [(ngModel)]="inputs.inflationRate" (ngModelChange)="calc()" step="0.1"><span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text-secondary);font-size:13px">%</span></div>
      </div>
      <div class="form-group"><label class="form-label">Investment Horizon</label><div style="position:relative"><input class="form-control no-icon" type="number" [value]="horizon" readonly style="background:#f9f9f9"><span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--text-secondary);font-size:13px">Years</span></div></div>
    </div>

    <div style="background:var(--bg-page);border-radius:var(--radius);display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--border);margin-bottom:20px">
      <div style="text-align:center;padding:16px;border-right:1px solid var(--border)"><div class="text-muted text-sm mb-4">Invested Amount</div><div style="font-size:20px;font-weight:800">₹ {{ results.invested | number:'1.0-0' }}</div></div>
      <div style="text-align:center;padding:16px;border-right:1px solid var(--border)"><div class="text-muted text-sm mb-4">Est. Returns</div><div style="font-size:20px;font-weight:800;color:var(--green-main)">₹ {{ results.returns | number:'1.0-0' }}</div></div>
      <div style="text-align:center;padding:16px"><div class="text-muted text-sm mb-4">Est. Corpus at Retirement</div><div style="font-size:20px;font-weight:800;color:var(--green-dark)">₹ {{ results.corpus | number:'1.0-0' }}</div></div>
    </div>

    <div class="alert alert-green mb-16">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
      Suggested Monthly SIP: <b>₹ {{ inputs.monthlyInvest | number:'1.0-0' }}</b> to reach your retirement goal.
    </div>
    <div class="flex-between">
      <button class="btn btn-outline" (click)="reset()">↺ Reset</button>
      <button class="btn btn-primary" (click)="calc()">Calculate →</button>
    </div>
  </div>
</div>
  `
})
export class RetirementCalculatorComponent {
  inputs = { currentAge: 22, retirementAge: 60, currentSavings: 250000, monthlyInvest: 10000, annualReturn: 10, inflationRate: 6 };
  results = { invested: 0, returns: 0, corpus: 0 };
  horizon = 38;

  constructor() { this.calc(); }

  calc() {
    const { currentAge: c, retirementAge: r, currentSavings: sv, monthlyInvest: mi, annualReturn: ar } = this.inputs;
    this.horizon = Math.max(r - c, 0);
    const n = this.horizon * 12;
    const rate = ar / (12 * 100);
    const fvS = sv * Math.pow(1 + rate, n);
    const fvSIP = rate > 0 ? mi * (Math.pow(1 + rate, n) - 1) / rate * (1 + rate) : mi * n;
    const corpus = fvS + fvSIP;
    const invested = sv + mi * n;
    this.results = { invested: Math.round(invested), returns: Math.round(corpus - invested), corpus: Math.round(corpus) };
  }

  reset() {
    this.inputs = { currentAge: 22, retirementAge: 60, currentSavings: 250000, monthlyInvest: 10000, annualReturn: 10, inflationRate: 6 };
    this.calc();
  }
}
