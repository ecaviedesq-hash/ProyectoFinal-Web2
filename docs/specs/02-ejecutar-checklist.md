# 02 · Ejecutar el checklist

**Historia:** `docs/backlog/e3-ejecucion-del-staff.md`
**Reglas:** R5, R6, R8, R9, R12, R15, R17

## Historia

Como estudiante, veo la tarea en el celular, marco los pasos y confirmo la ejecución.

## Reglas

R5: un solo checklist, cualquier orden, y cada marca guarda quién y a qué hora.

R6: el administrador también puede marcar, a su nombre.

R8: se confirma solo con todos los pasos marcados, una vez, por un responsable.

R9: solo el administrador reabre.

R12: confirmar después de la hora límite deja la tarea completada y el texto de retraso.

R15: el estudiante no ve tareas ajenas.

R17: sin conexión, el cambio no se guarda y no queda en cola.

## Criterios

DADO Camila en el celular
CUANDO abre «Probar el sonido del teatro»
ENTONCES ve los pasos, quién los marcó y el botón Confirmar, porque ya están todos marcados.

DADO «Abrir la sala de pitch» con un paso sin marcar
CUANDO Camila intenta confirmar
ENTONCES el botón no actúa y se lee «Falta un paso por marcar».

DADO la casilla «Simular sin wifi»
CUANDO marca un paso
ENTONCES el paso sigue como estaba y aparece el aviso de que el cambio no se guardó.

DADO un administrador en una tarea confirmada
CUANDO reabre
ENTONCES los pasos siguen marcados y la tarea vuelve a su estado de tiempo.

## Pantallas

Wireframe: `docs/specs/02-ejecutar-checklist/wireframes/checklist.html`

La tarjeta del celular muestra insignia, título, lugar, hora, pasos y confirmar. El historial de esa tarea va debajo.

## Archivos

| Archivo | Qué cubre |
| --- | --- |
| `prototipo.js` | `vistaDetalle`, `filaPaso`, `guardar`, `anotar` |
| `prototipo.css` | Tarjeta, paso de 44 px, aviso |
| `index.html` | Casilla de sin wifi |

## Verificación

1. Elegir Camila Ruiz. La lista no muestra la mesa de registro ni el agua.
2. Abrir el sonido: dos pasos marcados por Camila y Confirmar habilitado.
3. Activar sin wifi, desmarcar un paso y comprobar que no cambia.
4. Quitar el sin wifi, confirmar y ver Completada con su nombre a las 08:10.

Resultado el 2 de diciembre: Camila ve la tarea del teatro con lugar, los dos pasos con nombre y hora, Confirmar y el historial. La captura sigue la estructura del wireframe. Capturas: `docs/specs/02-ejecutar-checklist/verificacion/sonido-camila.png` y `docs/specs/02-ejecutar-checklist/verificacion/wireframe.png`.

## Pendientes

- La cuenta real y la contraseña temporal quedaron en la spec 04. El estudiante entra con correo y contraseña.
- La regla de confirmar y de no guardar sin red está en la pantalla y también escrita en `supabase/rls.sql`, pero esa base no está conectada.

## Revisión adversarial

- Confirmar con un paso vacío queda bloqueado en la interfaz y en el trigger de `supabase/rls.sql`.
- El historial de ejemplo no se borra al desmarcar con sin wifi, porque `guardar` no aplica el cambio.
- Sofía Navarro no tiene tareas: su lista vacía comprueba R15 para alguien sin asignación.
