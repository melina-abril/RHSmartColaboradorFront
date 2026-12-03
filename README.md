# Colaborador

Portal Angular de RH smart para consultar información laboral, beneficios, solicitudes, horas extras, calendario y comunicados.

## Desarrollo

Requiere Node.js compatible con Angular 22. Ejecuta `npm install` y `npm start`. El entorno predeterminado usa mocks: puedes ingresar con cualquier correo y la contraseña `Demo1234!`; no necesita Firebase ni backend.

Para conectarlo con el backend, inicia sus emuladores en el repositorio `rrhh-system-back` con `npm start` y, cuando corresponda, `npm run seed:emulator`. Después ejecuta aquí `npm run start:backend`. La configuración fija usa Firebase Auth en `127.0.0.1:9099` y un proxy de `/api` a Firebase Functions en `127.0.0.1:5002`; el backend expone los servicios del portal bajo `/api/portal`. El frontend envía el ID token de Firebase Auth como Bearer. La carga de datos de ejemplo del repositorio de la base tiene una integración de Auth pendiente documentada allí; hasta resolverla, el inicio de sesión contra los emuladores podría no funcionar. Verifica también que el backend permita el origen del frontend si no utilizas el proxy.

Para un proyecto Firebase real, completa la configuración web en `environment.firebase` con los valores de la consola de Firebase, establece `authEmulatorUrl` en `null` y configura `apiBaseUrl` para la API desplegada. No almacenes credenciales de servicio en el frontend. Ejecuta `npm run build` para compilar.

## Módulos

- Inicio del colaborador (`home`).
- Datos y contrato (`profile`).
- Perfil técnico (`technical-profile`).
- Beneficios y saldos (`benefits`).
- Solicitudes (`requests`).
- Horas extras (`overtime`).
- Calendario (`calendar`).
- Comunicados (`communications`).

La pantalla `/login` usa la sesión compartida y no figura en el menú.
