import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvestmentService } from '@core/services/investment.service';
import { ToastService } from '@core/services/toast.service';
import { Notification } from '@core/models/investment.model';

@Component({
  selector: 'rw-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
<div class="page-body">
  <div class="flex-between mb-20">
    <div><h2>Notifications</h2><p class="text-muted text-sm">Your alerts, updates, and account activity.</p></div>
    <button class="btn btn-outline btn-sm" (click)="markAll()">✓ Mark all as read</button>
  </div>

  <!-- Filter Tabs -->
  <div style="display:flex;border-bottom:2px solid var(--border);margin-bottom:16px;gap:0">
    @for(tab of tabs; track tab.id) {
      <button style="padding:8px 16px;background:none;border:none;cursor:pointer;font-weight:600;border-bottom:3px solid transparent;margin-bottom:-2px"
        [style.color]="activeTab()===tab.id ? 'var(--green-main)' : 'var(--text-secondary)'"
        [style.border-bottom-color]="activeTab()===tab.id ? 'var(--green-main)' : 'transparent'"
        (click)="activeTab.set(tab.id)">
        {{ tab.label }} @if(tab.id==='unread') { ({{ unreadCount() }}) }
      </button>
    }
  </div>

  <div class="card" style="padding:0">
    @if(loading()) { <div class="loading-overlay"><div class="spinner"></div></div> }
    @else if(filtered().length === 0) {
      <div class="empty-state" style="padding:40px">
        <div style="width:64px;height:64px;border-radius:50%;background:var(--bg-page);display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9E9E9E" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        </div>
        <h3>No notifications</h3><p>You're all caught up!</p>
      </div>
    } @else {
      @for(n of filtered(); track n.notificationId) {
        <div style="display:flex;align-items:flex-start;gap:14px;padding:16px;border-bottom:1px solid var(--border);cursor:pointer"
          [style.background]="!n.isRead ? 'var(--green-light)' : '#fff'"
          (click)="markOne(n)">
          <div style="width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0"
            [style.background]="!n.isRead ? 'rgba(46,125,50,.15)' : 'var(--bg-page)'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2E7D32" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/></svg>
          </div>
          <div style="flex:1">
            <div class="flex-between">
              <b [style.color]="!n.isRead ? 'var(--text-primary)' : 'var(--text-secondary)'">{{ n.title }}</b>
              <span class="text-muted text-sm">{{ n.createdAt | date:'dd MMM, HH:mm' }}</span>
            </div>
            <p class="text-muted text-sm mt-4">{{ n.message }}</p>
          </div>
          @if(!n.isRead) {
            <div style="width:8px;height:8px;border-radius:50%;background:var(--green-main);margin-top:6px;flex-shrink:0"></div>
          }
        </div>
      }
    }
  </div>
</div>
  `
})
export class NotificationsComponent implements OnInit {
  private svc   = inject(InvestmentService);
  private toast = inject(ToastService);

  loading     = signal(true);
  all         = signal<Notification[]>([]);
  filtered    = signal<Notification[]>([]);
  activeTab   = signal<'all'|'unread'>('all');
  unreadCount = signal(0);

  tabs = [{ id: 'all' as const, label: 'All' }, { id: 'unread' as const, label: 'Unread' }];

  ngOnInit() {
    this.svc.getNotifications().subscribe({
      next: n => { this.all.set(n); this.applyFilter(); this.unreadCount.set(n.filter(x => !x.isRead).length); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  applyFilter() {
    const tab = this.activeTab();
    this.filtered.set(tab === 'unread' ? this.all().filter(n => !n.isRead) : this.all());
  }

  markAll() {
    this.svc.markAllRead().subscribe(() => {
      this.all.update(n => n.map(x => ({ ...x, isRead: true })));
      this.unreadCount.set(0);
      this.applyFilter();
      this.toast.success('All notifications marked as read');
    });
  }

  markOne(n: Notification) {
    if (n.isRead) return;
    this.svc.markOneRead(n.notificationId).subscribe(() => {
      this.all.update(list => list.map(x => x.notificationId === n.notificationId ? { ...x, isRead: true } : x));
      this.unreadCount.update(c => Math.max(0, c - 1));
      this.applyFilter();
    });
  }
}
