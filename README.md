# Staff del Interact2Hack

Herramienta del staff el día del evento. El administrador prepara las tareas. El estudiante las marca en el celular. El tablero dice qué está por vencer, qué venció y qué ya se hizo.

Equipo: Mateo Sarango y Esteban Caviedes.

La web publicada está en https://ecaviedesq-hash.github.io/ProyectoFinal-Web2/

GitHub Pages no ejecuta `server.js`. En esa dirección la entrada, las tareas y las cuentas viven en el navegador que las abrió. Recargar conserva los datos de ese navegador. Otro celular no ve la misma copia.

En la laptop, el mismo código sigue compartiendo una sola copia entre quienes entren a esta máquina:

```
node server.js
```

Abrir http://127.0.0.1:8777/

La hora es la de Quito. Hay que entrar con una cuenta. En la laptop los datos quedan en `data/evento.json`, que no se sube al repositorio.

Cuentas de la demostración, dichas en persona como pide el producto:

| Nombre | Contraseña |
| --- | --- |
| Administrador | turno-admin |
| Camila Ruiz | camila-2027 |
| Diego Mora | diego-2027 |
| Mateo Lema | mateo-2027 |
| Andrés Vela | andres-2027 |
| Sofía Navarro | sofia-2027 |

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
- `supabase/rls.sql` — quién puede ver y modificar qué, en la base. Aún no está aplicado a un proyecto.

La clave `service_role` no va en este repositorio. `.env.local` tampoco.
