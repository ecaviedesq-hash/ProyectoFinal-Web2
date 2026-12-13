# Staff del Interact2Hack

Herramienta del staff el día del evento. El administrador prepara las tareas. El estudiante las marca en el celular. El tablero dice qué está por vencer, qué venció y qué ya se hizo.

Integrantes: Mateo Sarango y Esteban Caviedes.

## URL de acceso

https://attacks-cope-johnston-packets.trycloudflare.com

Esa dirección apunta al servidor de esta laptop. Sigue abierta mientras estén corriendo `node server.js` y `cloudflared tunnel --url http://127.0.0.1:8777`. Si se vuelve a abrir el túnel, la dirección cambia y hay que actualizar esta línea.

Para dejarla encendida sin la laptop, el blueprint está en `render.yaml`: servicio web Node, comando `node server.js`. En el panel de Render hay que cargar, sin subirlas al repositorio:

- `ADMIN_CORREO` y `ADMIN_CLAVE`
- `STAFF_CORREO` y `STAFF_CLAVE`

Esas dos cuentas son solo para la revisión. El correo y la contraseña van en D2L, no en este archivo.

En la laptop:

```
node server.js
```

Abrir http://127.0.0.1:8777/

Hay que copiar `.env.example` a `.env.local` y completar las cuentas de revisión. La hora es la de Quito. En la laptop los datos quedan en `data/evento.json`, que no se sube al repositorio.

GitHub Pages, en https://ecaviedesq-hash.github.io/ProyectoFinal-Web2/, no ejecuta el servidor. Cada navegador guarda su propia copia.

## En Vercel

https://proyectofinal-web2.vercel.app

Esa dirección comparte una sola copia en Supabase. El navegador lee la URL y la clave anónima desde `/api/config`, que toma `SUPABASE_URL` y `SUPABASE_ANON_KEY` del entorno de Vercel. No hace falta volver a pegarlas en el repositorio.

Para entrar hace falta una cuenta creada en Authentication y una ficha en Usuarios (nombre y rol `admin` o `estudiante`). Crear el correo, restablecer la contraseña de otra persona y desactivar el acceso se hace en el panel de Supabase. El nombre, el rol, las tareas, el checklist y el historial se guardan desde la aplicación. La hora que se muestra es la de Quito.

Si esas variables no están, la misma web vuelve a la copia del navegador. En la laptop, `node server.js` no las usa: sigue con la cookie y `data/evento.json`.

## Recorrido para la presentación

1. Entrar como Administrador. Crear una tarea con lugar, fecha, hora, responsables y pasos, o crear una cuenta de staff.
2. Salir y entrar con el estudiante asignado. Abrir la tarea, marcar los pasos y confirmar.
3. Volver al administrador. El tablero muestra vencidas, próximas, en ejecución, pendientes y completadas.

## Documentos

- `docs/prd/PRD.md` — qué hace y qué no hace.
- `DESIGN.md` — cómo se ve. Se lee antes de cambiar la interfaz.
- `docs/backlog/` — historias de las épicas construidas.
- `docs/specs/` — una spec por funcionalidad, con wireframes.
- `docs/deuda-tecnica.md` — lo que quedó corto para llegar a hoy.
- `docs/cliente/demo-2-dic.md` — guion y espacio para lo que diga el cliente.
- `supabase/rls.sql` — quién puede ver y modificar qué. Está aplicado en el proyecto ProyectoFinalD2.

La clave `service_role` no va en este repositorio. `.env.local` tampoco.
