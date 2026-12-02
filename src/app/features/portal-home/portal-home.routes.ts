import { Routes } from '@angular/router';

export const PORTAL_HOME_ROUTES: Routes = [
  {
    path: '',
    title: 'Inicio del colaborador',
    loadComponent: () => import('./pages/home-page/home-page').then((m) => m.HomePage),
  },
];
