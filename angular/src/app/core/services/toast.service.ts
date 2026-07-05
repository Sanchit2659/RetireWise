import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts = signal<Toast[]>([]);
  private nextId = 0;

  success(message: string, duration = 3000) { this.add(message, 'success', duration); }
  error(message: string, duration = 4000)   { this.add(message, 'error', duration); }
  info(message: string, duration = 3000)    { this.add(message, 'info', duration); }
  warning(message: string, duration = 3500) { this.add(message, 'warning', duration); }

  private add(message: string, type: Toast['type'], duration: number) {
    const id = ++this.nextId;
    this.toasts.update(t => [...t, { id, message, type }]);
    setTimeout(() => this.remove(id), duration);
  }

  remove(id: number) {
    this.toasts.update(t => t.filter(x => x.id !== id));
  }
}
