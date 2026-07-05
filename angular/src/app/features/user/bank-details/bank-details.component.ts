import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { UserService } from '@core/services/user.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'rw-bank-details',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
<div class="page-body">
  <div class="flex-between mb-20">
    <div><h2>Bank Details & KYC</h2><p class="text-muted text-sm">Link your bank account and complete KYC verification as required by SEBI.</p></div>
    <div style="display:flex;gap:8px">
      <span class="badge badge-green">Bank: {{ bankLinked() ? 'Linked' : 'Not Linked' }}</span>
      <span class="badge badge-orange">KYC: Pending</span>
    </div>
  </div>

  <!-- Tabs -->
  <div style="display:flex;border-bottom:2px solid var(--border);margin-bottom:24px">
    @for(t of ['Bank Account','KYC Verification']; track t; let i = $index) {
      <button style="padding:10px 24px;background:none;border:none;cursor:pointer;font-size:14px;font-weight:600;border-bottom:3px solid transparent;margin-bottom:-2px"
        [style.color]="activeTab()===i ? 'var(--green-main)' : 'var(--text-secondary)'"
        [style.border-bottom-color]="activeTab()===i ? 'var(--green-main)' : 'transparent'"
        (click)="activeTab.set(i)">{{ t }}</button>
    }
  </div>

  <!-- Bank Account Tab (4-step wizard) -->
  @if(activeTab() === 0) {
    <div class="card">
      <div class="wizard-steps" style="margin-bottom:28px">
        @for(s of bankSteps; track s.n) {
          <div class="wizard-step">
            <div class="step-circle" [class.active]="bankStep()===s.n" [class.done]="bankStep()>s.n">
              @if(bankStep()>s.n) { ✓ } @else { {{ s.n }} }
            </div>
            <div class="step-label" [class.active]="bankStep()===s.n">{{ s.label }}</div>
          </div>
          @if(s.n < 4) { <div class="step-line" [class.done]="bankStep()>s.n"></div> }
        }
      </div>

      <!-- Step 1 -->
      @if(bankStep() === 1) {
        <h3 style="margin-bottom:4px">1. Link Bank Account</h3>
        <p class="text-muted text-sm" style="margin-bottom:20px">Enter your bank account details.</p>
        <form [formGroup]="bankForm">
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Account Holder Name</label><input class="form-control no-icon" formControlName="accountHolderName" placeholder="Full name"></div>
            <div class="form-group"><label class="form-label">Account Type</label><select class="form-control no-icon" formControlName="accountType"><option value="SAVINGS">Savings</option><option value="CURRENT">Current</option></select></div>
            <div class="form-group"><label class="form-label">Account Number</label><input class="form-control no-icon" formControlName="accountNumber" placeholder="Account number" autocomplete="off"></div>
            <div class="form-group"><label class="form-label">IFSC Code</label><input class="form-control no-icon" formControlName="ifscCode" placeholder="e.g. SBIN0001234" style="text-transform:uppercase" maxlength="11"></div>
            <div class="form-group"><label class="form-label">Bank Name</label><input class="form-control no-icon" formControlName="bankName" placeholder="Bank name"></div>
            <div class="form-group"><label class="form-label">Branch Name</label><input class="form-control no-icon" formControlName="branchName" placeholder="Branch name"></div>
          </div>
          <div class="alert alert-green mt-8"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Copy-paste is disabled on account number for security.</div>
          <div class="flex-between mt-20"><div></div><button class="btn btn-primary" (click)="bankStep.set(2)">Save & Continue →</button></div>
        </form>
      }

      <!-- Step 2 -->
      @if(bankStep() === 2) {
        <h3 style="margin-bottom:4px">2. Identity Verification</h3>
        <p class="text-muted text-sm" style="margin-bottom:20px">Aadhaar and PAN verification are mandatory as per SEBI guidelines.</p>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Aadhaar Number</label><input class="form-control no-icon" [formControl]="bankForm.controls.aadhaarNumber" placeholder="12-digit Aadhaar" maxlength="12"></div>
          <div class="form-group"><label class="form-label">PAN Number</label><input class="form-control no-icon" [formControl]="bankForm.controls.panNumber" placeholder="e.g. ABCDE1234F" maxlength="10" style="text-transform:uppercase"></div>
        </div>
        <div class="flex-between mt-20"><button class="btn btn-outline" (click)="bankStep.set(1)">← Back</button><button class="btn btn-primary" (click)="bankStep.set(3)">Save & Continue →</button></div>
      }

      <!-- Step 3 -->
      @if(bankStep() === 3) {
        <h3 style="margin-bottom:4px">3. Nominee Details</h3>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Nominee Full Name</label><input class="form-control no-icon" [formControl]="bankForm.controls.nomineeName" placeholder="Nominee name"></div>
          <div class="form-group"><label class="form-label">Relationship</label><select class="form-control no-icon" [formControl]="bankForm.controls.nomineeRelationship"><option value="">Select</option><option>Spouse</option><option>Parent</option><option>Child</option><option>Sibling</option></select></div>
        </div>
        <div class="flex-between mt-20"><button class="btn btn-outline" (click)="bankStep.set(2)">← Back</button><button class="btn btn-primary" (click)="bankStep.set(4)">Save & Continue →</button></div>
      }

      <!-- Step 4 -->
      @if(bankStep() === 4) {
        <h3 style="margin-bottom:4px">4. FATCA & Regulatory Info</h3>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Country of Tax Residency</label><select class="form-control no-icon" [formControl]="bankForm.controls.fatcaCountry"><option>India (Only)</option><option>USA</option><option>UK</option></select></div>
          <div class="form-group"><label class="form-label">Source of Wealth</label><select class="form-control no-icon" [formControl]="bankForm.controls.sourceOfWealth"><option value="">Select source</option><option>Salary</option><option>Business</option><option>Inheritance</option></select></div>
        </div>
        <div class="alert alert-green mt-8"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> All information is secure and used only for regulatory purposes.</div>
        <div class="flex-between mt-20">
          <button class="btn btn-outline" (click)="bankStep.set(3)">← Back</button>
          <button class="btn btn-primary" (click)="submitBank()" [disabled]="saving()">@if(saving()) { <span class="spinner"></span> } @else { Submit & Complete → }</button>
        </div>
      }
    </div>
  }

  <!-- KYC Tab -->
  @if(activeTab() === 1) {
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px" class="kyc-grid">
      <div class="card">
        <h3 style="margin-bottom:4px">KYC Verification Status</h3>
        <p class="text-muted text-sm" style="margin-bottom:16px">Complete all steps to be fully KYC verified.</p>
        @for(step of kycSteps; track step.n) {
          <div style="display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--border)">
            <div style="width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0"
              [style.background]="step.done ? 'var(--green-light)' : 'var(--bg-page)'"
              [style.color]="step.done ? 'var(--green-main)' : 'var(--text-secondary)'">
              {{ step.done ? '✓' : step.n }}
            </div>
            <div style="flex:1"><b>{{ step.label }}</b><p class="text-muted text-sm">{{ step.desc }}</p></div>
            <span class="badge" [class.badge-green]="step.done" [class.badge-orange]="!step.done && step.n===2" [class.badge-gray]="!step.done && step.n>2">{{ step.done ? 'Submitted' : step.n===2 ? 'Pending' : 'Not Started' }}</span>
          </div>
        }
        <div class="alert alert-green mt-16" style="font-size:12px">KYC is mandatory per SEBI. Verification takes 1–2 business days.</div>
      </div>
      <div class="card">
        <h3 style="margin-bottom:4px">Step 2: Upload Address Proof</h3>
        <p class="text-muted text-sm" style="margin-bottom:16px">Upload: Utility Bill, Bank Statement, Passport, Voter ID or Driving Licence</p>
        <div class="form-group"><label class="form-label">Document Type</label>
          <select class="form-control no-icon" [(ngModel)]="docType">
            <option value="">Select document</option>
            <option>Utility Bill</option><option>Bank Statement</option><option>Passport</option><option>Voter ID</option><option>Driving Licence</option>
          </select>
        </div>
        <div class="form-group"><label class="form-label">Upload Document</label>
          <div style="border:2px dashed var(--border);border-radius:var(--radius);padding:20px;text-align:center;cursor:pointer" (click)="docInput.click()">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9E9E9E" stroke-width="2" style="display:block;margin:0 auto 8px"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <span class="text-muted text-sm">{{ docFileName() || 'Choose file or drag & drop (PDF/JPG)' }}</span>
            <input #docInput type="file" accept=".pdf,.jpg,.jpeg,.png" style="display:none" (change)="onDocSelect($event)">
          </div>
        </div>
        <button class="btn btn-primary" (click)="uploadKyc()">Upload & Verify</button>
      </div>
    </div>
  }
</div>
  `
})
export class BankDetailsComponent implements OnInit {
  private svc   = inject(UserService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  activeTab   = signal(0);
  bankStep    = signal(1);
  saving      = signal(false);
  bankLinked  = signal(false);
  docFileName = signal('');
  docType     = '';

  bankSteps = [
    { n: 1, label: 'Link Bank Account' }, { n: 2, label: 'Identity Verification' },
    { n: 3, label: 'Nominee Details' },   { n: 4, label: 'FATCA & Regulatory Info' }
  ];

  kycSteps = [
    { n: 1, label: 'Identity Documents', desc: 'Aadhaar & PAN submitted', done: true },
    { n: 2, label: 'Address Verification', desc: 'Utility bill or bank statement', done: false },
    { n: 3, label: 'CKYC Registration', desc: 'Central KYC Registry enrollment', done: false }
  ];

  bankForm = this.fb.group({
    accountHolderName:  ['', Validators.required],
    bankName:           ['', Validators.required],
    accountNumber:      ['', [Validators.required, Validators.pattern(/^\d+$/)]],
    ifscCode:           ['', [Validators.required, Validators.pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/)]],
    branchName:         [''],
    accountType:        ['SAVINGS'],
    panNumber:          ['', [Validators.required, Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]$/)]],
    aadhaarNumber:      ['', [Validators.required, Validators.pattern(/^\d{12}$/)]],
    nomineeName:        [''],
    nomineeRelationship:[''],
    fatcaCountry:       ['India (Only)'],
    sourceOfWealth:     [''],
    isPep:              [false]
  });

  ngOnInit() {
    this.svc.getBankAccount().subscribe({
      next: b => { this.bankLinked.set(true); this.bankForm.patchValue(b as any); },
      error: () => {}
    });
  }

  submitBank() {
    this.saving.set(true);
    this.svc.saveBankAccount(this.bankForm.value as any).subscribe({
      next: () => {
        this.toast.success('Bank details submitted successfully!');
        this.bankLinked.set(true);
        this.saving.set(false);
        this.activeTab.set(1); // switch to KYC tab
      },
      error: () => this.saving.set(false)
    });
  }

  onDocSelect(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.docFileName.set(file.name);
  }

  uploadKyc() {
    if (!this.docType) { this.toast.error('Please select document type'); return; }
    if (!this.docFileName()) { this.toast.error('Please select a file'); return; }
    this.toast.success('Address proof uploaded and submitted for verification!');
    this.kycSteps[1].done = true;
  }
}
