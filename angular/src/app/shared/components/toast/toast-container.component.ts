import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'rw-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack">
      @for (toast of toastSvc.toasts(); track toast.id) {
        <div class="toast toast-{{ toast.type }}" (click)="toastSvc.remove(toast.id)">
          <span class="toast-icon">
            @switch(toast.type) {
              @case('success') { ✓ }
              @case('error')   { ✕ }
              @case('warning') { ⚠ }
              @default         { ℹ }
            }
          </span>
          {{ toast.message }}
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed; bottom: 24px; right: 24px;
      display: flex; flex-direction: column; gap: 8px;
      z-index: 9999; max-width: 360px;
    }
    .toast {
      display: flex; align-items: center; gap: 10px;
      padding: 12px 16px; border-radius: 8px;
      font-size: 14px; font-weight: 500; cursor: pointer;
      animation: slideIn .25s ease;
      box-shadow: 0 4px 16px rgba(0,0,0,.18);
      color: #fff;
    }
    .toast-success { background: #2E7D32; }
    .toast-error   { background: #D32F2F; }
    .toast-warning { background: #F57C00; }
    .toast-info    { background: #1565C0; }
    .toast-icon    { font-size: 16px; font-weight: 800; }
    @keyframes slideIn { from { transform: translateX(100%); opacity:0; } to { transform: translateX(0); opacity:1; } }
  `]
})
export class ToastContainerComponent {
  toastSvc = inject(ToastService);
}
