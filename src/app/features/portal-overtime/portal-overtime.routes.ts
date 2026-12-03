import { Routes } from '@angular/router';

export const PORTAL_OVERTIME_ROUTES: Routes = [
  {
    path: '',
    title: 'Horas extras',
    loadComponent: () => import('./pages/portal-overtime-page/portal-overtime-page').then((m) => m.PortalOvertimePage),
  },
];
