# 01 · Crear una tarea

**Historia:** `docs/backlog/e2-tareas-y-checklist.md`
**Reglas:** R4, R7, R14, R16

## Historia

Como administrador, creo una tarea con checklist, lugar y vencimiento, y la asigno a uno o varios estudiantes.

## Reglas

R4 pide título, hora límite de Quito y al menos un paso. Permite cero responsables. El enunciado de esta entrega pide además el lugar. R4 no lo nombraba: se agregó como dato obligatorio de la ficha y queda pendiente de confirmar con el cliente.

R7 permite corregir la tarea mientras no esté completada, sin editar un paso ya marcado.

R14 ya no muestra «por reasignar». Si no hay responsables, el tablero dice «Sin responsables» y el estado es el de R10.

## Criterios

DADO un administrador en Nueva tarea
CUANDO escribe título, lugar, fecha, hora y un paso, y elige a Camila y a Diego
ENTONCES la tarea queda en el tablero con los dos nombres y el lugar.

DADO el mismo formulario vacío
CUANDO guarda
ENTONCES no se crea la tarea y se lee qué campo falta.

DADO una tarea sin responsables
CUANDO se guarda
ENTONCES muestra su estado y el texto «Sin responsables». No hay una insignia «Por reasignar».

## Pantallas

Wireframe: `docs/specs/01-crear-tarea/wireframes/nueva-tarea.html`

La pantalla tiene el título, el lugar, la fecha, la hora, los responsables y los pasos, uno por línea. El botón es Guardar tarea.

## Archivos

| Archivo | Qué cubre |
| --- | --- |
| `index.html` | Página del prototipo |
| `prototipo.js` | `enviarNueva`, `camposNueva`, datos de ejemplo con lugar |
| `prototipo.css` | Formulario y campos de fecha y hora |
| `DESIGN.md` | Tokens que usa el formulario |

## Verificación

1. Entrar como administrador a Nueva tarea.
2. Guardar vacío y leer los mensajes de título, lugar, hora y pasos.
3. Crear «Encender las luces del pasillo», lugar Pasillo norte, 19 abr 2027 14:00, sin responsables, con dos pasos.
4. Verla en el tablero como pendiente y por reasignar.

Resultado el 2 de diciembre: el formulario separado de fecha y hora acepta la fecha. La pantalla real sigue el wireframe: título, lugar, fecha, hora, responsables y pasos. Capturas: `docs/specs/01-crear-tarea/verificacion/nueva-tarea.png` y `docs/specs/01-crear-tarea/verificacion/wireframe.png`. El lugar también se ve en la tabla del tablero.

## Pendientes

- Editar título, lugar y hora de una tarea ya creada desde la ficha. Hoy se agregan pasos y se reasigna; no hay formulario para cambiar el título.
- Pasar esta ficha a Supabase con `supabase/rls.sql`.
- Confirmar con el cliente si el lugar queda obligatorio en el PRD.

## Revisión adversarial

- Crear sin lugar dejaba la tarea usable pero el recorrido de la entrega la pedía. Quedó obligatorio.
- El campo único de fecha y hora marcaba cualquier fecha como inválida en Chrome. Se separó en fecha y hora.
- Un estudiante no tiene el botón Nueva tarea. Si abre `#/nueva`, vuelve a su lista.
