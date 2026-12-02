# Staff del Interact2Hack

Herramienta del staff el día del evento. El administrador prepara las tareas. El estudiante las marca en el celular. El tablero dice qué está por vencer, qué venció y qué ya se hizo.

Equipo: Mateo Sarango y Esteban Caviedes.

La demostración es local. No está publicada.

```
node server.js
```

Abrir http://127.0.0.1:8777/

El reloj de la demo está fijo en el sábado 18 de abril de 2027, 08:10, hora de Quito. No pide usuario ni contraseña: arriba se elige Administrador o un estudiante.

## Recorrido para la presentación

1. Como administrador, Nueva tarea. Título, lugar, fecha, hora, uno o varios responsables y los pasos.
2. Cambiar al estudiante asignado. Abrir la tarea, marcar los pasos y confirmar.
3. Volver al administrador. El tablero muestra próximas, vencidas y completadas, en ese orden de atención.

## Documentos

- `docs/prd/PRD.md` — qué hace y qué no hace.
- `DESIGN.md` — cómo se ve. Se lee antes de cambiar la interfaz.
- `docs/backlog/` — historias de las épicas construidas.
- `docs/specs/` — una spec por funcionalidad, con wireframes.
- `docs/deuda-tecnica.md` — lo que quedó corto para llegar a hoy.
- `docs/cliente/demo-2-dic.md` — guion y espacio para lo que diga el cliente.
- `supabase/rls.sql` — quién puede ver y modificar qué, en la base. Aún no está aplicado a un proyecto.

La clave `service_role` no va en este repositorio. `.env.local` tampoco.
