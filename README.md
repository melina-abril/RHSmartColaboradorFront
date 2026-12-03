# Colaborador

Portal del colaborador de RH smart, desarrollado con Angular 22.

## Inicio rápido

Requiere Node.js compatible con Angular 22. Ejecuta `npm install` y `npm start`. El modo predeterminado utiliza datos de demostración y no necesita Firebase ni el backend. Para iniciar sesión, ingresa cualquier correo y la contraseña `Demo1234!`.

Para conectarte con el backend, inicia sus emuladores en el repositorio `rrhh-system-back` (`npm start` y `npm run seed:emulator` según su configuración) y ejecuta aquí `npm run start:backend`. Esta configuración sustituye el entorno de demostración, utiliza Firebase Auth en `127.0.0.1:9099` y envía `/api` a Firebase Functions mediante `proxy.conf.json`. Los servicios del portal consumen rutas bajo `/api/portal`; el inicio de sesión consulta `/api/auth/me`. Comprueba que el backend tenga habilitada una cuenta de prueba antes de usar este modo: la carga de usuarios del emulador puede requerir completar la integración de Firebase Auth.

Para un proyecto Firebase real, sustituye los valores de ejemplo de `environment.firebase` por la configuración web obtenida en la consola de Firebase, desactiva el emulador de Auth y configura `apiBaseUrl` para el despliegue. La configuración web no sustituye las reglas de acceso del backend. Antes de publicar, verifica también el origen permitido por CORS. `npm run build` genera la aplicación de producción.

## Pantallas

- Inicio del colaborador (`/home`)
- Horas extras (`/overtime`)
- Calendario personal (`/calendar`)
- Comunicados (`/communications`)
- Datos y contrato (`/profile`)
- Perfil técnico (`/technical-profile`)
- Beneficios y saldos (`/benefits`)
- Solicitudes (`/requests`)

La ruta `/login` la proporciona la sesión compartida; no aparece en la navegación del portal.
