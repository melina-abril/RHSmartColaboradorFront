import { Routes } from '@angular/router';

export const PORTAL_COMMUNICATIONS_ROUTES: Routes = [
  {
    path: '',
    title: 'Lectura de comunicados',
    loadComponent: () => import('./pages/communications-page/communications-page').then((m) => m.CommunicationsPage),
  },
  {
    path: ':id',
    title: 'Leer comunicado',
    loadComponent: () => import('./pages/communications-page/communications-page').then((m) => m.CommunicationsPage),
  },
];
