import { AppEnvironment } from './environment.model';

/**
 * npm run build — producción: siempre contra el backend real, nunca con mocks. Antes de publicar, completa
 * `firebase` con la configuración web del proyecto (consola de Firebase → Configuración del proyecto → Tus apps).
 */
export const environment: AppEnvironment = {
  apiBaseUrl: '/api',
  useMock: false,
  firebase: {
    apiKey: 'AIzaSyB76Z8eLWIND2j_F088TqKk6tHq_OxWdYA',
    authDomain: 'rh-smart-portal-cola-dev.firebaseapp.com',
    projectId: 'rh-smart-portal-cola-dev',
    appId: '1:25215777387:web:475c835922bc2468174f2e',
  },
  authEmulatorUrl: null,
};
