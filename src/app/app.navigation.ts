import { AppRole, NavigationItem } from './core/layout/navigation.model';

export const APP_TITLE = 'Colaborador';

// Los módulos de este portal no declaran restricciones de rol en el contrato disponible.
export const APP_ROLES: readonly AppRole[] = [];

export const APP_NAVIGATION: readonly NavigationItem[] = [
  { path: 'requests', label: 'Creación y seguimiento de solicitudes' },
  { path: 'overtime', label: 'Carga y seguimiento de horas extras' },
  { path: 'calendar', label: 'Calendario personal de ausencias y feriados' },
  { path: 'communications', label: 'Lectura de comunicados' },
  { path: 'profile', label: 'Consulta de datos y contrato' },
  { path: 'technical-profile', label: 'Actualización del perfil técnico' },
  { path: 'benefits', label: 'Consulta de beneficios y saldos' },
];

export const APP_FOOTER_PATHS: readonly string[] = [];
export const APP_NAV_GROUPS: readonly { label: string; paths: readonly string[] }[] = [
  { label: 'Mis solicitudes', paths: ['requests', 'overtime'] },
  { label: 'Mi perfil', paths: ['profile', 'technical-profile', 'benefits'] },
];
