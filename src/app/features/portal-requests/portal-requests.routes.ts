import { Routes } from '@angular/router';

export const PORTAL_REQUESTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Solicitudes',
    loadComponent: () => import('./pages/requests-page/requests-page').then((m) => m.RequestsPage),
  },
  {
    path: ':id',
    title: 'Detalle de solicitud',
    loadComponent: () => import('./pages/request-detail-page/request-detail-page').then((m) => m.RequestDetailPage),
  },
];
