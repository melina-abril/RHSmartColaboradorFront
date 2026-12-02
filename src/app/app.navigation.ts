import { AppRole, NavigationItem } from './core/layout/navigation.model';

export const APP_TITLE = 'Colaborador';

export const APP_ROLES: readonly AppRole[] = [];

export const APP_NAVIGATION: readonly NavigationItem[] = [
  { path: 'profile', label: 'Consulta de datos y contrato' },
  { path: 'technical-profile', label: 'Actualización del perfil técnico' },
  { path: 'benefits', label: 'Consulta de beneficios y saldos' },
];

export const APP_FOOTER_PATHS: readonly string[] = [];

export const APP_NAV_GROUPS: readonly { label: string; paths: readonly string[] }[] = [
  { label: 'Mi perfil', paths: ['profile', 'technical-profile', 'benefits'] },
];
