# Colaborador

Portal del colaborador de RH smart, desarrollado en Angular 22.

## Desarrollo con datos de demostración

```sh
npm install
npm start
```

Abre la dirección que indique Angular. `npm start` usa datos de demostración y no necesita Firebase ni el backend. Para iniciar sesión, usa cualquier correo electrónico y la contraseña `Demo1234!`.

## Desarrollo con el backend

En el repositorio del backend, inicia sus emuladores con `npm start` y, cuando la integración de sus datos de prueba esté disponible, ejecuta `npm run seed:emulator`. La configuración fija del frontend espera Firebase Auth en `http://127.0.0.1:9099` y envía `/api` mediante `proxy.conf.json` a Firebase Functions en el puerto 5002. El contexto de la base de datos sitúa el emulador de Firestore en el puerto 8085. Después, en este repositorio, ejecuta:

```sh
npm run start:backend
```

La integración usa Firebase Auth y el ID token del usuario para llamar a los servicios del backend bajo `/api/portal`. Necesitas una cuenta habilitada en el proyecto de los emuladores: el inicio de sesión de demostración de `npm start` no crea esa cuenta. La documentación de la base advierte que su carga actual requiere completar la integración del seed con Firebase Auth antes de poder usar la cuenta de ejemplo contra los emuladores.

## Producción

```sh
npm run build
```

El build de producción **no usa mocks**. Antes de publicar, completa la configuración web `firebase` en `src/environments/environment.prod.ts` con los valores de la consola de Firebase y configura el alojamiento para que `/api` llegue al backend autorizado. No incluyas credenciales de servicio en el frontend.

## Módulos

- Inicio del colaborador (`home`).
- Habilitación y acceso: pantalla de inicio de sesión en `/login`, integrada con la sesión existente.
- Carga y seguimiento de horas extras (`overtime`).
- Calendario personal de ausencias y feriados (`calendar`).
- Lectura de comunicados (`communications`).
- Consulta de datos y contrato (`profile`).
- Actualización del perfil técnico (`technical-profile`).
- Consulta de beneficios y saldos (`benefits`).
- Creación y seguimiento de solicitudes (`requests`).
