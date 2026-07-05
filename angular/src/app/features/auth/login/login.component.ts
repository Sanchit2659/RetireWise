import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'rw-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
<div class="auth-page">
  <div class="auth-left">
    <div class="auth-logo">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
        <rect width="40" height="40" rx="10" fill="rgba(255,255,255,.15)"/>
        <path d="M8 30 L20 12 L32 30" stroke="#fff" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
        <path d="M14 30 V22 H26 V30" stroke="#fff" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
      </svg>
      <div>
        <div class="auth-logo-text">RetireWise</div>
        <div class="auth-tagline">Plan Today, Secure Tomorrow</div>
      </div>
    </div>
    <div class="auth-headline">Welcome Back!</div>
    <div class="auth-desc">Login to your account and continue your retirement planning journey.</div>
  </div>

  <div class="auth-right">
    <div class="auth-card">
      <h1>Login</h1>
      <p>Enter your credentials to access your account</p>

      <!-- Role selector -->
      <div style="display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap">
        @for(r of roles; track r.value) {
          <button type="button"
            class="btn btn-sm"
            [class.btn-primary]="selectedRole() === r.value"
            [class.btn-outline]="selectedRole() !== r.value"
            (click)="selectedRole.set(r.value)">
            {{ r.label }}
          </button>
        }
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-group">
          <label class="form-label">{{ selectedRole() === 'USER' ? 'Email or Mobile' : 'Email' }}</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input class="form-control" formControlName="username" [placeholder]="selectedRole() === 'USER' ? 'Email or mobile number' : 'Email'">
          </div>
          @if(form.get('username')?.invalid && form.get('username')?.touched) {
            <div class="field-error">Username is required</div>
          }
        </div>

        <div class="form-group">
          <label class="form-label">Password</label>
          <div class="input-wrap">
            <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input class="form-control" type="password" formControlName="password" placeholder="Enter password">
          </div>
          @if(form.get('password')?.invalid && form.get('password')?.touched) {
            <div class="field-error">Password is required</div>
          }
        </div>

        <button type="submit" class="btn btn-primary btn-full" style="padding:12px" [disabled]="loading()">
          @if(loading()) { <span class="spinner"></span> }
          @else { Login }
        </button>
      </form>

      @if(selectedRole() === 'USER') {
        <div class="auth-divider">OR</div>
        <div class="auth-links">Don't have an account? <a routerLink="/auth/register">Sign Up</a></div>
      }
    </div>
  </div>
</div>
  `
})
export class LoginComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private toast  = inject(ToastService);

  loading      = signal(false);
  selectedRole = signal<'USER'|'TRUSTEE'|'ASSET_MANAGER'|'AUDITOR'>('USER');

  roles = [
    { value: 'USER' as const,          label: 'Investor' },
    { value: 'TRUSTEE' as const,       label: 'Trustee' },
    { value: 'ASSET_MANAGER' as const, label: 'Asset Manager' },
    { value: 'AUDITOR' as const,       label: 'Auditor' },
  ];

  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.auth.login({ ...this.form.value as any, role: this.selectedRole() })
      .subscribe({
        next: res => {
          this.loading.set(false);
          if (res.success) {
            const redirectMap: Record<string, string> = {
              USER: '/user/dashboard',
              TRUSTEE: '/trustee/dashboard',
              ASSET_MANAGER: '/asset-manager/dashboard',
              AUDITOR: '/auditor/dashboard',
            };
            this.router.navigate([redirectMap[res.data!.role]]);
          }
        },
        error: () => this.loading.set(false)
      });
  }
}
