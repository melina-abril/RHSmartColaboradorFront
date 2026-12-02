import { Routes } from '@angular/router';

export const PORTAL_TECHNICAL_PROFILE_ROUTES: Routes = [
  {
    path: '',
    title: 'Perfil técnico',
    loadComponent: () => import('./pages/technical-profile-page/technical-profile-page').then((m) => m.TechnicalProfilePage),
  },
];
