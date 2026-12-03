import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    loadChildren: () => import('./features/portal-home/portal-home.routes').then((m) => m.PORTAL_HOME_ROUTES),
  },
  {
    path: 'overtime',
    loadChildren: () => import('./features/portal-overtime/portal-overtime.routes').then((m) => m.PORTAL_OVERTIME_ROUTES),
  },
  {
    path: 'calendar',
    loadChildren: () => import('./features/portal-calendar/portal-calendar.routes').then((m) => m.PORTAL_CALENDAR_ROUTES),
  },
  {
    path: 'communications',
    loadChildren: () => import('./features/portal-communications/portal-communications.routes').then((m) => m.PORTAL_COMMUNICATIONS_ROUTES),
  },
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
  {
    path: 'requests',
    loadChildren: () => import('./features/portal-requests/portal-requests.routes').then((m) => m.PORTAL_REQUESTS_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
