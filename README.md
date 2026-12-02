# Colaborador

Portal del colaborador de RH smart, desarrollado con Angular 22 y Firebase Auth.

## Inicio

```sh
npm install
npm start
```

`npm start` utiliza datos de demostración y no requiere backend ni Firebase. Ingresa con cualquier correo electrónico y la contraseña **Demo1234!**.

Para conectarte a los emuladores del repositorio del backend, inicia allí `npm start` y luego `npm run seed:emulator`; después ejecuta aquí `npm run start:backend`. Esta configuración usa el emulador de Firebase Auth en `127.0.0.1:9099` y envía `/api` a la función `api` mediante `proxy.conf.json`, con el emulador de Functions en `127.0.0.1:5002`. Usa el usuario de demostración que crea el seed del backend y la contraseña **Demo1234!**.

Para un proyecto Firebase real, completa `environment.firebase` con la configuración web de la aplicación obtenida en la consola de Firebase, configura la URL de la API en `apiBaseUrl` y desactiva `useMock`. No incluyas credenciales privadas en el frontend. `npm run build` genera la aplicación de producción; la configuración fija actual no reemplaza `environment.ts` durante ese build, por lo que antes de desplegar hay que configurar allí `useMock: false` y el destino de la API.

## Módulos

- Creación y seguimiento de solicitudes (`/requests`)
- Carga y seguimiento de horas extras (`/overtime`)
- Calendario personal de ausencias y feriados (`/calendar`)
- Lectura de comunicados (`/communications`)
- Datos y contrato (`/profile`)
- Perfil técnico (`/technical-profile`)
- Beneficios y saldos (`/benefits`)

La pantalla de inicio de sesión utiliza la ruta `/login` provista por la estructura de sesión. Las llamadas del portal se dirigen a los servicios `/api/portal/*` del backend; la sesión y el token de Firebase los gestiona la infraestructura compartida del frontend.
