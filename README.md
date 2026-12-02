# Colaborador

Estructura inicial del portal en Angular 22. Todavía no se incorporaron módulos funcionales.

## Desarrollo

```sh
npm install
npm start
```

Abre la URL que muestre Angular (habitualmente `http://localhost:4200`). Este modo usa datos simulados y no requiere Firebase ni el backend. Para iniciar sesión, ingresa cualquier correo válido y la contraseña `Demo1234!`.

Para conectar con los emuladores, inicia primero el backend en su repositorio con `npm start` y `npm run seed:emulator`. Luego, en este repositorio, ejecuta `npm run start:backend`. Esta configuración usa el emulador de Firebase Auth en `127.0.0.1:9099` y envía `/api` mediante `proxy.conf.json` al emulador de Functions en `127.0.0.1:5002`. El backend debe tener habilitado un usuario de ejemplo para que el inicio de sesión funcione. Los servicios y pantallas del portal se incorporarán en pasos posteriores.

Para usar un proyecto Firebase real, completa `environment.firebase` con la configuración web de la consola de Firebase, configura la URL de la API correspondiente y desactiva `useMock`. No incluyas credenciales privadas en el frontend. La compilación se ejecuta con `npm run build`.

## Módulos

Ninguno todavía: esta generación contiene únicamente el arranque, el inicio de sesión y una página provisional.
