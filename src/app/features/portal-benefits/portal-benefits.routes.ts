import { Routes } from '@angular/router';

export const PORTAL_BENEFITS_ROUTES: Routes = [
  {
    path: '',
    title: 'Beneficios y saldos',
    loadComponent: () => import('./pages/benefits-page/benefits-page').then((m) => m.BenefitsPage),
  },
];
