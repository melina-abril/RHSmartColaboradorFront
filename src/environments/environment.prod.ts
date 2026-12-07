import { AppEnvironment } from './environment.model';

/**
 * npm run build — producción: siempre contra el backend real, nunca con mocks. Hoy apunta a rrhh-tech-dev, el mismo
 * proyecto del back (rrhh-system-back).
 */
export const environment: AppEnvironment = {
  apiBaseUrl: '/api',
  useMock: false,
  firebase: {
    apiKey: 'AIzaSyBWRIQBNI8NcZSbErmmo3O3H7ngmhBX2oM',
    authDomain: 'rrhh-tech-dev.firebaseapp.com',
    projectId: 'rrhh-tech-dev',
    appId: '1:974018624651:web:69b8732e9f175ca781e88e',
  },
  authEmulatorUrl: null,
};
