import { Routes } from '@angular/router';

export const PORTAL_CALENDAR_ROUTES: Routes = [
  {
    path: '',
    title: 'Mis ausencias y feriados',
    loadComponent: () => import('./pages/calendar-page/calendar-page').then((m) => m.CalendarPage),
  },
];
