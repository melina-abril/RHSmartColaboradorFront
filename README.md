# Colaborador

Portal del colaborador de RH smart, construido con Angular y Firebase Auth.

## Inicio rápido

```sh
npm install
npm start
```

`npm start` usa datos de demostración y no necesita backend ni Firebase. Para entrar, usa cualquier correo con la contraseña **Demo1234!**.

## Conexión con el backend

Con los emuladores del repositorio backend en funcionamiento (`npm start` y `npm run seed:emulator` en ese repositorio), ejecuta aquí:

```sh
npm run start:backend
```

Esta configuración usa el emulador de Firebase Auth en `http://127.0.0.1:9099` y envía las solicitudes `/api` a Firebase Functions mediante `proxy.conf.json` (`http://127.0.0.1:5002`). El inicio de sesión usa Firebase Auth; el cliente adjunta su ID token a las solicitudes de la API. Las pantallas consultan exclusivamente los servicios del portal para el colaborador autenticado.

Para conectar un proyecto Firebase real, completa `environment.firebase` con la configuración web obtenida en la consola de Firebase y configura `apiBaseUrl` y `authEmulatorUrl` para ese entorno. No incluyas credenciales privadas en el frontend.

## Módulos

- Datos personales y laborales y consulta del contrato (`/profile`).
- Formación y documentación del perfil técnico (`/technical-profile`).
- Beneficios y saldos (`/benefits`).

La ruta `/login` y la sesión son comunes a los módulos. Para compilar, ejecuta `npm run build`.
