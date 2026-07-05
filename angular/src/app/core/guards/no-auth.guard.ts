import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

export const noAuthGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) return true;
  const role = auth.getRole();
  const redirectMap: Record<string, string> = {
    'USER': '/user/dashboard',
    'TRUSTEE': '/trustee/dashboard',
    'ASSET_MANAGER': '/asset-manager/dashboard',
    'AUDITOR': '/auditor/dashboard'
  };
  return router.createUrlTree([redirectMap[role!] ?? '/auth/login']);
};
