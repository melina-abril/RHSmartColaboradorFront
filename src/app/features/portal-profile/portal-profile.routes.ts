import { Routes } from '@angular/router';

export const PORTAL_PROFILE_ROUTES: Routes = [
  {
    path: '',
    title: 'Datos y contrato',
    loadComponent: () => import('./pages/profile-page/profile-page').then((m) => m.ProfilePage),
  },
];
