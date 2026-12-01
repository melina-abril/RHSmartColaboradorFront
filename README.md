# Colaborador

Estructura inicial del portal del colaborador en Angular. Los módulos de negocio se incorporarán después; por ahora, la ruta principal muestra una bienvenida y la sesión utiliza los archivos fijos de la arquitectura.

## Desarrollo

Requiere Node.js y npm. Ejecuta `npm install` y luego `npm start` para abrir la aplicación con datos de demostración, sin levantar el backend. En ese modo, la pantalla de acceso acepta cualquier correo electrónico con la contraseña `Demo1234!`.

Para usar la API local, levántala por separado en `http://localhost:8080` y ejecuta `npm run start:backend`. El proxy de desarrollo envía las solicitudes `/api` al puerto 8080; configura `FRONT_URL=http://localhost:4200` en el backend. La sesión compartida por los archivos fijos del frontend usa `POST /api/auth/login`, `POST /api/auth/logout` y `GET /api/auth/me`. El acceso específico por empresa y legajo (`POST /api/portal-access/login`) pertenece a un módulo posterior y no se sustituye por una llamada inventada en esta estructura.

`npm run build` genera la versión de producción **siempre con el backend habilitado**: `environment.production.ts` usa `/api` en el mismo origen. Sirve la aplicación y la API bajo ese origen o configura un proxy inverso equivalente.

## Módulos

Todavía no se han generado módulos funcionales. La ruta principal es una página provisional de bienvenida; `/login` está registrada por la configuración de sesión existente.
