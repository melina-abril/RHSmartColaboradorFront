# Colaborador

Portal del colaborador de RH smart, desarrollado con Angular 22.

## Inicio

Requiere Node.js compatible con Angular 22. Ejecuta `npm install` y `npm start`. Este modo usa datos de demostración y no necesita backend ni Firebase: ingresa con cualquier correo electrónico y la contraseña `Demo1234!`.

Para usar la API, inicia los emuladores en el repositorio del backend (`npm start` y `npm run seed:emulator` allí) y luego ejecuta `npm run start:backend` en este repositorio. El login utiliza Firebase Auth; el proxy envía `/api` a la función `api` del emulador en `127.0.0.1:5002`. Las pantallas consumen los endpoints del portal bajo `/api/portal`. El emulador de Firestore del otro repositorio escucha en `127.0.0.1:8085` con el proyecto `demo-rrhh`; el frontend no se conecta directamente a Firestore. Antes de usar un usuario real del emulador, comprueba que la carga de prueba de Firebase Auth esté operativa en el repositorio del backend.

`npm run build` compila para producción **sin mocks**. Antes de publicar, completa `firebase` en `src/environments/environment.prod.ts` con la configuración web de tu proyecto Firebase y configura el servidor para dirigir `/api` al backend. No agregues credenciales de servicio al frontend.

## Secciones

- Inicio del colaborador (`/home`)
- Consulta de datos y contrato (`/profile`)
- Actualización del perfil técnico (`/technical-profile`)
- Consulta de beneficios y saldos (`/benefits`)
- Creación y seguimiento de solicitudes (`/requests`)
- Carga y seguimiento de horas extras (`/overtime`)
- Calendario personal de ausencias y feriados (`/calendar`)
- Lectura de comunicados (`/communications`)
