import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'rw-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
<div class="auth-page">
  <div class="auth-left">
    <div class="auth-logo">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
        <rect width="40" height="40" rx="10" fill="rgba(255,255,255,.15)"/>
        <path d="M8 30 L20 12 L32 30" stroke="#fff" stroke-width="2.5" fill="none"/>
        <path d="M14 30 V22 H26 V30" stroke="#fff" stroke-width="2.5" fill="none"/>
      </svg>
      <div><div class="auth-logo-text">RetireWise</div><div class="auth-tagline">Plan Today, Secure Tomorrow</div></div>
    </div>
    <div class="auth-headline">Join RetireWise Today!</div>
    <div class="auth-desc">Start your professional retirement planning journey, configure systematic savings, and track your goal targets.</div>
  </div>
  <div class="auth-right">
    <div class="auth-card">
      <h1>Create Account</h1>
      <p>Enter your details to register a new plan</p>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-group">
          <label class="form-label">Full Name</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input class="form-control" formControlName="fullName" placeholder="Enter your full name">
          </div>
          @if(f['fullName'].invalid && f['fullName'].touched) { <div class="field-error">Full name is required</div> }
        </div>
        <div class="form-group">
          <label class="form-label">Email Address</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8l10 7 10-7"/></svg>
            <input class="form-control" type="email" formControlName="email" placeholder="e.g. john@example.com">
          </div>
          @if(f['email'].invalid && f['email'].touched) { <div class="field-error">Valid email is required</div> }
        </div>
        <div class="form-group">
          <label class="form-label">Mobile Number</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
            <input class="form-control" formControlName="mobileNumber" placeholder="10-digit mobile number" maxlength="10">
          </div>
          @if(f['mobileNumber'].invalid && f['mobileNumber'].touched) { <div class="field-error">Valid 10-digit mobile number required</div> }
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input class="form-control" type="password" formControlName="password" placeholder="At least 6 characters">
          </div>
          @if(f['password'].invalid && f['password'].touched) { <div class="field-error">Password must be at least 6 characters</div> }
        </div>
        <div class="form-group">
          <label class="form-label">Confirm Password</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input class="form-control" type="password" formControlName="confirmPassword" placeholder="Confirm your password">
          </div>
          @if(form.errors?.['mismatch'] && f['confirmPassword'].touched) { <div class="field-error">Passwords do not match</div> }
        </div>
        <button type="submit" class="btn btn-primary btn-full" style="padding:12px" [disabled]="loading()">
          @if(loading()) { <span class="spinner"></span> } @else { Register Plan }
        </button>
      </form>
      <div class="auth-links mt-8">Already have an account? <a routerLink="/auth/login">Login</a></div>
    </div>
  </div>
</div>
  `
})
export class RegisterComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  loading = signal(false);

  form = this.fb.group({
    fullName:        ['', Validators.required],
    email:           ['', [Validators.required, Validators.email]],
    mobileNumber:    ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
    password:        ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
  }, { validators: this.passwordMatch });

  get f() { return this.form.controls; }

  passwordMatch(c: AbstractControl) {
    return c.get('password')?.value === c.get('confirmPassword')?.value ? null : { mismatch: true };
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    const { confirmPassword, ...req } = this.form.value as any;
    this.auth.register(req).subscribe({
      next: res => { this.loading.set(false); if (res.success) this.router.navigate(['/user/dashboard']); },
      error: () => this.loading.set(false)
    });
  }
}
