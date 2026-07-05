import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { noAuthGuard } from '@core/guards/no-auth.guard';
import { roleGuard } from '@core/guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },

  // ── Auth ─────────────────────────────────────────────────────────────
  {
    path: 'auth',
    canActivate: [noAuthGuard],
    children: [
      { path: 'login',    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // ── User ──────────────────────────────────────────────────────────────
  {
    path: 'user',
    canActivate: [authGuard, roleGuard(['USER'])],
    loadComponent: () => import('./shared/components/sidebar/sidebar.component').then(m => m.SidebarComponent),
    children: [
      { path: 'dashboard',             loadComponent: () => import('./features/user/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'profile',               loadComponent: () => import('./features/user/profile/profile.component').then(m => m.ProfileComponent) },
      { path: 'bank-details',          loadComponent: () => import('./features/user/bank-details/bank-details.component').then(m => m.BankDetailsComponent) },
      { path: 'investment-goals',      loadComponent: () => import('./features/user/investment-goals/investment-goals.component').then(m => m.InvestmentGoalsComponent) },
      { path: 'transactions',          loadComponent: () => import('./features/user/transactions/transactions.component').then(m => m.TransactionsComponent) },
      { path: 'withdrawal',            loadComponent: () => import('./features/user/withdrawal/withdrawal.component').then(m => m.WithdrawalComponent) },
      { path: 'notifications',         loadComponent: () => import('./features/user/notifications/notifications.component').then(m => m.NotificationsComponent) },
      { path: 'retirement-calculator', loadComponent: () => import('./features/user/retirement-calculator/retirement-calculator.component').then(m => m.RetirementCalculatorComponent) },
      { path: 'portfolio',             loadComponent: () => import('./features/user/portfolio/portfolio.component').then(m => m.PortfolioComponent) },
      { path: 'help',                  loadComponent: () => import('./features/user/help/help.component').then(m => m.HelpComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // ── Trustee ───────────────────────────────────────────────────────────
  {
    path: 'trustee',
    canActivate: [authGuard, roleGuard(['TRUSTEE'])],
    loadComponent: () => import('./shared/components/sidebar/sidebar.component').then(m => m.SidebarComponent),
    children: [
      { path: 'dashboard',   loadComponent: () => import('./features/trustee/dashboard/trustee-dashboard.component').then(m => m.TrusteeDashboardComponent) },
      { path: 'allocations', loadComponent: () => import('./features/trustee/allocations/allocations.component').then(m => m.AllocationsComponent) },
      { path: 'reports',     loadComponent: () => import('./features/trustee/reports/trustee-reports.component').then(m => m.TrusteeReportsComponent) },
      { path: 'withdrawals', loadComponent: () => import('./features/trustee/withdrawals/trustee-withdrawals.component').then(m => m.TrusteeWithdrawalsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // ── Asset Manager ─────────────────────────────────────────────────────
  {
    path: 'asset-manager',
    canActivate: [authGuard, roleGuard(['ASSET_MANAGER'])],
    loadComponent: () => import('./shared/components/sidebar/sidebar.component').then(m => m.SidebarComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/asset-manager/dashboard/am-dashboard.component').then(m => m.AmDashboardComponent) },
      { path: 'holdings',  loadComponent: () => import('./features/asset-manager/holdings/holdings.component').then(m => m.HoldingsComponent) },
      { path: 'reports',   loadComponent: () => import('./features/asset-manager/reports/am-reports.component').then(m => m.AmReportsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // ── Auditor ───────────────────────────────────────────────────────────
  {
    path: 'auditor',
    canActivate: [authGuard, roleGuard(['AUDITOR'])],
    loadComponent: () => import('./shared/components/sidebar/sidebar.component').then(m => m.SidebarComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/auditor/dashboard/auditor-dashboard.component').then(m => m.AuditorDashboardComponent) },
      { path: 'review',    loadComponent: () => import('./features/auditor/review/auditor-review.component').then(m => m.AuditorReviewComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  { path: '**', redirectTo: '/auth/login' }
];
