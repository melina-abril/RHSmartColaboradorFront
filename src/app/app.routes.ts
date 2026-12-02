import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'profile' },
  {
    path: 'profile',
    loadChildren: () => import('./features/portal-profile/portal-profile.routes').then((m) => m.PORTAL_PROFILE_ROUTES),
  },
  {
    path: 'technical-profile',
    loadChildren: () => import('./features/portal-technical-profile/portal-technical-profile.routes').then((m) => m.PORTAL_TECHNICAL_PROFILE_ROUTES),
  },
  {
    path: 'benefits',
    loadChildren: () => import('./features/portal-benefits/portal-benefits.routes').then((m) => m.PORTAL_BENEFITS_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
