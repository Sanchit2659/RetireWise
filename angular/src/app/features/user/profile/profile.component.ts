import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UserService } from '@core/services/user.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'rw-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
<div class="page-body">
  <h2 style="margin-bottom:4px">Profile Settings</h2>
  <p class="text-muted" style="margin-bottom:20px">Complete your personal and financial profile.</p>

  <!-- Wizard Steps -->
  <div class="card mb-24">
    <div class="wizard-steps" style="margin-bottom:28px">
      @for(step of steps; track step.n) {
        <div class="wizard-step">
          <div class="step-circle"
            [class.active]="currentStep() === step.n"
            [class.done]="currentStep() > step.n">
            @if(currentStep() > step.n) { ✓ } @else { {{ step.n }} }
          </div>
          <div class="step-label" [class.active]="currentStep() === step.n">{{ step.label }}</div>
        </div>
        @if(step.n < 3) { <div class="step-line" [class.done]="currentStep() > step.n"></div> }
      }
    </div>

    <!-- Step 1: Personal Details -->
    @if(currentStep() === 1) {
      <h3 style="margin-bottom:4px">Step 1: Personal Details Setup</h3>
      <p class="text-muted text-sm" style="margin-bottom:20px">Fill in your personal information.</p>
      <form [formGroup]="personalForm">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Date of Birth</label>
            <input class="form-control no-icon" type="date" formControlName="dateOfBirth">
          </div>
          <div class="form-group">
            <label class="form-label">Gender</label>
            <select class="form-control no-icon" formControlName="gender">
              <option value="">Select Gender</option>
              <option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Marital Status</label>
            <select class="form-control no-icon" formControlName="maritalStatus">
              <option value="">Select Status</option>
              <option>Single</option><option>Married</option><option>Divorced</option><option>Widowed</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Number of Dependents</label>
            <input class="form-control no-icon" type="number" formControlName="dependentsCount" placeholder="e.g. 2" min="0">
          </div>
          <div class="form-group">
            <label class="form-label">Nationality</label>
            <input class="form-control no-icon" formControlName="nationality">
          </div>
          <div class="form-group">
            <label class="form-label">Address Line 1</label>
            <input class="form-control no-icon" formControlName="address" placeholder="House/Flat No, Building, Street">
          </div>
          <div class="form-group">
            <label class="form-label">City</label>
            <input class="form-control no-icon" formControlName="city" placeholder="City">
          </div>
          <div class="form-group">
            <label class="form-label">State</label>
            <input class="form-control no-icon" formControlName="state" placeholder="State">
          </div>
          <div class="form-group">
            <label class="form-label">Postal Code</label>
            <input class="form-control no-icon" formControlName="postalCode" placeholder="6-digit PIN" maxlength="6">
          </div>
          <div class="form-group">
            <label class="form-label">Country</label>
            <input class="form-control no-icon" formControlName="country">
          </div>
        </div>
        <div class="flex-between mt-24">
          <div></div>
          <button class="btn btn-primary" (click)="goStep(2)">Save & Continue →</button>
        </div>
      </form>
    }

    <!-- Step 2: Financial Position -->
    @if(currentStep() === 2) {
      <h3 style="margin-bottom:4px">Step 2: Financial Position</h3>
      <p class="text-muted text-sm" style="margin-bottom:20px">Help us understand your financial background.</p>
      <form [formGroup]="financialForm">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Employment Status</label>
            <select class="form-control no-icon" formControlName="employmentStatus">
              <option value="">Select Status</option>
              <option>Salaried</option><option>Self-Employed</option><option>Business Owner</option><option>Retired</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Annual Income (₹)</label>
            <input class="form-control no-icon" type="number" formControlName="annualSalary" placeholder="Enter annual income">
          </div>
          <div class="form-group">
            <label class="form-label">Monthly Income (₹)</label>
            <input class="form-control no-icon" type="number" formControlName="monthlyIncome" placeholder="Monthly income">
          </div>
          <div class="form-group">
            <label class="form-label">Monthly Savings (₹)</label>
            <input class="form-control no-icon" type="number" formControlName="monthlySavings" placeholder="Monthly savings">
          </div>
          <div class="form-group">
            <label class="form-label">Desired Retirement Age</label>
            <input class="form-control no-icon" type="number" formControlName="desiredRetirementAge" placeholder="e.g. 60" min="40" max="80">
          </div>
          <div class="form-group">
            <label class="form-label">Risk Appetite</label>
            <select class="form-control no-icon" formControlName="riskAppetite">
              <option value="">Select Risk Level</option>
              <option>Conservative</option><option>Moderate</option><option>Aggressive</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Total Existing Savings (₹)</label>
            <input class="form-control no-icon" type="number" formControlName="totalSavingsInvestments" placeholder="Current savings amount">
          </div>
          <div class="form-group">
            <label class="form-label">Monthly Expenses (₹)</label>
            <input class="form-control no-icon" type="number" formControlName="monthlyExpenses" placeholder="Monthly expenses">
          </div>
        </div>
        <div class="flex-between mt-24">
          <button class="btn btn-outline" (click)="goStep(1)">← Back</button>
          <button class="btn btn-primary" (click)="goStep(3)">Save & Continue →</button>
        </div>
      </form>
    }

    <!-- Step 3: Review & Confirm -->
    @if(currentStep() === 3) {
      <h3 style="margin-bottom:16px">Step 3: Review & Confirm</h3>
      <div class="alert alert-green">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
        Review your information and submit to save your profile.
      </div>
      <div class="grid-2 mt-16">
        <div class="card card-sm"><div class="text-muted text-sm">Date of Birth</div><b>{{ personalForm.get('dateOfBirth')?.value || '—' }}</b></div>
        <div class="card card-sm"><div class="text-muted text-sm">Gender</div><b>{{ personalForm.get('gender')?.value || '—' }}</b></div>
        <div class="card card-sm"><div class="text-muted text-sm">Nationality</div><b>{{ personalForm.get('nationality')?.value || '—' }}</b></div>
        <div class="card card-sm"><div class="text-muted text-sm">Employment</div><b>{{ financialForm.get('employmentStatus')?.value || '—' }}</b></div>
        <div class="card card-sm"><div class="text-muted text-sm">Annual Income</div><b>₹ {{ (financialForm.get('annualSalary')?.value || 0) | number:'1.0-0' }}</b></div>
        <div class="card card-sm"><div class="text-muted text-sm">Retirement Age</div><b>{{ financialForm.get('desiredRetirementAge')?.value || '—' }} years</b></div>
      </div>
      <div class="flex-between mt-24">
        <button class="btn btn-outline" (click)="goStep(2)">← Back</button>
        <button class="btn btn-primary" (click)="submitProfile()" [disabled]="saving()">
          @if(saving()) { <span class="spinner"></span> } @else { Submit Profile ✓ }
        </button>
      </div>
    }
  </div>
</div>
  `
})
export class ProfileComponent implements OnInit {
  private svc   = inject(UserService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  currentStep = signal(1);
  saving      = signal(false);
  steps = [{ n: 1, label: 'Personal Details' }, { n: 2, label: 'Financial Position' }, { n: 3, label: 'Review & Confirm' }];

  personalForm = this.fb.group({
    dateOfBirth: [''], gender: [''], maritalStatus: [''], dependentsCount: [0],
    nationality: ['Indian'], address: [''], city: [''], state: [''],
    country: ['India'], postalCode: ['']
  });

  financialForm = this.fb.group({
    employmentStatus: [''], annualSalary: [null], monthlyIncome: [null],
    monthlySavings: [null], monthlyExpenses: [null],
    totalSavingsInvestments: [null], riskAppetite: [''], desiredRetirementAge: [60]
  });

  ngOnInit() {
    this.svc.getProfile().subscribe({
      next: p => {
        this.personalForm.patchValue(p as any);
        this.financialForm.patchValue(p as any);
      },
      error: () => {} // profile may not exist yet
    });
  }

  goStep(n: number) { this.currentStep.set(n); }

  submitProfile() {
    this.saving.set(true);
    const payload = { ...this.personalForm.value, ...this.financialForm.value };
    this.svc.saveProfile(payload as any).subscribe({
      next: () => { this.toast.success('Profile saved successfully!'); this.saving.set(false); },
      error: () => this.saving.set(false)
    });
  }
}
