import { AppEnvironment } from './environment.model';

/**
 * npm run build — producción: siempre contra el backend real, nunca con mocks. Antes de publicar, completa
 * `firebase` con la configuración web del proyecto (consola de Firebase → Configuración del proyecto → Tus apps).
 */
export const environment: AppEnvironment = {
  apiBaseUrl: '/api',
  useMock: false,
  firebase: { apiKey: 'COMPLETAR', authDomain: 'COMPLETAR.firebaseapp.com', projectId: 'COMPLETAR' },
  authEmulatorUrl: null,
};
