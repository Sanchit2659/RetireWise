import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '@core/services/auth.service';
import { InvestmentService } from '@core/services/investment.service';

interface NavItem { label: string; route: string; icon: string; }

@Component({
  selector: 'rw-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="app-shell">
  <!-- Sidebar -->
  <aside class="sidebar" [class.open]="sidebarOpen()">
    <a [routerLink]="dashboardRoute()" class="sidebar-logo">
      <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
        <rect width="40" height="40" rx="8" fill="#E8F5E9"/>
        <path d="M8 30 L20 12 L32 30" stroke="#2E7D32" stroke-width="3" fill="none" stroke-linejoin="round"/>
        <path d="M14 30 V22 H26 V30" stroke="#2E7D32" stroke-width="3" fill="none" stroke-linejoin="round"/>
      </svg>
      <span>RetireWise</span>
      @if(roleBadge()) {
        <span class="role-badge">{{ roleBadge() }}</span>
      }
    </a>
    <nav class="sidebar-nav">
      @for(item of navItems(); track item.route) {
        <a [routerLink]="item.route" routerLinkActive="active" class="nav-item">
          <span [innerHTML]="item.icon" class="nav-icon"></span>
          <span>{{ item.label }}</span>
        </a>
      }
    </nav>
    <div class="sidebar-footer">
      <button class="nav-item" style="width:100%;background:none;border:none;color:#D32F2F;cursor:pointer;text-align:left" (click)="logout()">
        <span style="display:inline-flex">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </span>
        <span>Logout</span>
      </button>
    </div>
  </aside>

  <!-- Overlay -->
  @if(sidebarOpen()) {
    <div class="sidebar-overlay open" (click)="sidebarOpen.set(false)"></div>
  }

  <!-- Main -->
  <div class="main-content">
    <!-- Header -->
    <header class="app-header">
      <div class="header-left">
        <button class="hamburger" (click)="sidebarOpen.set(!sidebarOpen())">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="header-right">
        @if(role() === 'USER') {
          <button class="notif-btn" (click)="toggleNotif()">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            @if(unreadCount() > 0) {
              <span class="notif-badge">{{ unreadCount() }}</span>
            }
          </button>

          @if(notifOpen()) {
            <div class="notif-panel open" id="notifPanel">
              <div class="notif-header">
                <span>Notifications</span>
                <button style="background:none;border:none;cursor:pointer;color:var(--green-main);font-size:12px" (click)="markAllRead()">Mark all as read</button>
              </div>
              @for(n of notifications().slice(0,5); track n.notificationId) {
                <div class="notif-item">
                  <div class="notif-dot" [style.background]="n.isRead ? '#ccc' : 'var(--green-main)'"></div>
                  <div>
                    <b>{{ n.title }}</b>
                    <p class="text-muted text-sm">{{ n.message }}</p>
                    <p class="text-muted text-sm">{{ n.createdAt | date:'dd MMM, HH:mm' }}</p>
                  </div>
                </div>
              }
              <div class="notif-footer">
                <a [routerLink]="'/user/notifications'" (click)="notifOpen.set(false)">View all notifications ›</a>
              </div>
            </div>
          }
        }
        <div class="user-dropdown">
          <div class="avatar" [style.background]="avatarColor()">{{ initials() }}</div>
          <span class="user-name">{{ userName() }}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
      </div>
    </header>

    <router-outlet />

    <footer class="page-footer">
      <span>© 2026 RetireWise. All rights reserved.</span>
      <div class="footer-links">
        <a href="#">Privacy Policy</a>
        <a href="#">Terms of Service</a>
        <a href="#">Support</a>
      </div>
    </footer>
  </div>
</div>
  `,
  styles: [`.role-badge{font-size:10px;background:#1B5E20;color:#fff;padding:2px 6px;border-radius:4px;margin-left:4px}`]
})
export class SidebarComponent {
  private auth   = inject(AuthService);
  private invest = inject(InvestmentService);
  private router = inject(Router);

  sidebarOpen = signal(false);
  notifOpen   = signal(false);
  notifications = signal<any[]>([]);
  unreadCount   = signal(0);

  role     = computed(() => this.auth.getRole() ?? 'USER');
  userName = computed(() => this.auth.getCurrentUser()?.fullName ?? '');
  initials = computed(() => {
    const n = this.userName();
    return n.split(' ').map((w: string) => w[0]).join('').substring(0, 2).toUpperCase();
  });

  roleBadge = computed(() => {
    const map: Record<string, string> = { TRUSTEE: 'TRUSTEE', ASSET_MANAGER: 'MANAGER', AUDITOR: 'AUDITOR' };
    return map[this.role()] ?? null;
  });

  avatarColor = computed(() => {
    const map: Record<string, string> = { USER: '#2E7D32', TRUSTEE: '#1B5E20', ASSET_MANAGER: '#1565C0', AUDITOR: '#6A1B9A' };
    return map[this.role()] ?? '#2E7D32';
  });

  dashboardRoute = computed(() => `/${this.role().toLowerCase().replace('_', '-')}/dashboard`);

  navItems = computed((): NavItem[] => {
    const r = this.role();
    if (r === 'USER') return [
      { label: 'Dashboard',             route: '/user/dashboard',             icon: this.icons.dash },
      { label: 'Profile Settings',      route: '/user/profile',               icon: this.icons.profile },
      { label: 'Bank Details & KYC',    route: '/user/bank-details',          icon: this.icons.bank },
      { label: 'Investment Goals',       route: '/user/investment-goals',      icon: this.icons.goal },
      { label: 'Withdrawal Request',    route: '/user/withdrawal',            icon: this.icons.withdraw },
      { label: 'Transactions',          route: '/user/transactions',          icon: this.icons.txn },
      { label: 'EPFO Portfolio',        route: '/user/portfolio',             icon: this.icons.portfolio },
      { label: 'Retirement Calculator', route: '/user/retirement-calculator', icon: this.icons.calc },
      { label: 'Help & Support',        route: '/user/help',                  icon: this.icons.help },
    ];
    if (r === 'TRUSTEE') return [
      { label: 'Dashboard',          route: '/trustee/dashboard',   icon: this.icons.dash },
      { label: 'Fund Allocation',    route: '/trustee/allocations', icon: this.icons.goal },
      { label: 'Reports & Audits',   route: '/trustee/reports',     icon: this.icons.txn },
      { label: 'Withdrawal Claims',  route: '/trustee/withdrawals', icon: this.icons.withdraw },
    ];
    if (r === 'ASSET_MANAGER') return [
      { label: 'Dashboard',          route: '/asset-manager/dashboard', icon: this.icons.dash },
      { label: 'Holdings & Positions', route: '/asset-manager/holdings', icon: this.icons.portfolio },
      { label: 'Reports',            route: '/asset-manager/reports',   icon: this.icons.txn },
    ];
    if (r === 'AUDITOR') return [
      { label: 'Dashboard',          route: '/auditor/dashboard', icon: this.icons.dash },
      { label: 'Audit Review Queue', route: '/auditor/review',    icon: this.icons.txn },
    ];
    return [];
  });

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => this.sidebarOpen.set(false));
    if (this.role() === 'USER') this.loadNotifications();
  }

  private loadNotifications() {
    this.invest.getNotifications().subscribe(n => this.notifications.set(n));
    this.invest.getUnreadCount().subscribe(c => this.unreadCount.set(c));
  }

  toggleNotif() {
    this.notifOpen.update(v => !v);
    if (this.notifOpen()) this.loadNotifications();
  }

  markAllRead() {
    this.invest.markAllRead().subscribe(() => {
      this.unreadCount.set(0);
      this.notifications.update(n => n.map(x => ({ ...x, isRead: true })));
    });
  }

  logout() { this.auth.logout(); }

  private icons = {
    dash:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
    profile:  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    bank:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2"/><line x1="12" y1="12" x2="12" y2="16"/></svg>`,
    goal:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`,
    withdraw: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2"/></svg>`,
    txn:      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    portfolio:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    calc:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="10" y2="14"/><line x1="14" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/></svg>`,
    help:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  };
}
