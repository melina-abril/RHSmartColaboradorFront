# Colaborador

Portal del colaborador de RH smart, desarrollado con Angular 22.

## Inicio

```sh
npm install
npm start
```

Abre la URL que indica Angular. En modo demostración, ingresa cualquier correo electrónico y la contraseña `Demo1234!`. Los servicios de datos usan mocks.

## Conexión con el backend

En el repositorio del backend, inicia los emuladores con `npm start` y carga sus datos de prueba con `npm run seed:emulator`. Después, en este repositorio, ejecuta `npm run start:backend`. La configuración fija usa el emulador de Firebase Auth en `127.0.0.1:9099` y envía `/api` mediante el proxy al emulador de Functions en `127.0.0.1:5002`. El portal consume los servicios `/api/portal/*` con el ID token de Firebase Auth; el acceso a la sesión utiliza `/api/auth/me`.

Para conectar un proyecto Firebase real, completa `environment.firebase` con la configuración web obtenida en la consola de Firebase y configura la URL base de la API para ese entorno. La configuración web no debe sustituirse por credenciales administrativas. Ejecuta `npm run build` para compilar.

## Secciones

- Inicio del colaborador (`/home`).
- Creación y seguimiento de solicitudes (`/requests`).
- Carga y seguimiento de horas extras (`/overtime`).
- Calendario personal de ausencias y feriados (`/calendar`).
- Lectura de comunicados (`/communications`).
- Datos y contrato (`/profile`).
- Perfil técnico (`/technical-profile`).
- Beneficios y saldos (`/benefits`).

La pantalla de inicio de sesión está disponible en `/login` y la gestiona la sesión común de la aplicación.
