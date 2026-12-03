# Colaborador

Portal del colaborador de RH smart, desarrollado con Angular 22.

## Desarrollo

Requiere Node.js compatible con Angular 22. Ejecuta `npm install` y `npm start`. El modo predeterminado usa datos de demostración: inicia sesión con cualquier correo electrónico y la contraseña `Demo1234!`.

Para conectarte a los emuladores del repositorio del backend (`https://github.com/techforb/rrhh-system-back`), levántalos allí con `npm start` y carga sus datos con `npm run seed:emulator`; después ejecuta aquí `npm run start:backend`. Esta configuración usa el emulador de Firebase Auth en `127.0.0.1:9099` y envía `/api` mediante `proxy.conf.json` al emulador de Functions en `127.0.0.1:5002`. El backend expone los servicios del portal bajo `/api/portal`; el proxy conserva ese prefijo. La carga de usuarios de demostración en Firebase Auth debe estar operativa para iniciar sesión contra los emuladores; si todavía no lo está, usa `npm start` con mocks.

Para un proyecto Firebase real, completa `environment.firebase` con la configuración web de la consola de Firebase y configura la URL de la API y el modo sin mocks en los entornos correspondientes. No incluyas credenciales de servicio en el frontend. El backend consulta Firestore; el navegador no accede directamente a esa base. La base de desarrollo del otro repositorio usa el proyecto `demo-rrhh` y el emulador de Firestore en `127.0.0.1:8085`.

## Pantallas

- Inicio del colaborador (`/home`).
- Horas extras (`/overtime`).
- Calendario (`/calendar`).
- Comunicados (`/communications`).
- Datos y contrato (`/profile`).
- Perfil técnico (`/technical-profile`).
- Beneficios y saldos (`/benefits`).
- Solicitudes (`/requests`).

La sesión y la ruta `/login` son compartidas por todas las pantallas. Para compilar, ejecuta `npm run build`.
