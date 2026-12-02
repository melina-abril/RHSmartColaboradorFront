import { Routes } from '@angular/router';

/** Rutas de funcionalidades: se incorporan aquí cuando se generan sus módulos. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./home-page').then((m) => m.HomePage) },
  { path: '**', redirectTo: '' },
];
