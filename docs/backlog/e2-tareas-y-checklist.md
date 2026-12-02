# E2 · Tareas y checklist

**Prioridad:** Must · **Reglas:** R4, R7, R14

## Historia

Como administrador de la mesa de staff, quiero crear una tarea con lugar, hora límite, checklist y uno o varios responsables, para que el trabajo del día quede asignado antes de que empiece el bloque.

## Criterios

DADO que entro como administrador
CUANDO guardo una tarea con título, lugar, fecha, hora y al menos un paso
ENTONCES la tarea aparece en el tablero con ese lugar y esa hora límite.

DADO que no escribo el lugar, la hora o ningún paso
CUANDO intento guardar
ENTONCES la tarea no se crea y el formulario dice qué falta.

DADO que no elijo responsables
CUANDO guardo la tarea
ENTONCES queda por reasignar, además de su estado de tiempo.

DADO que una tarea no está completada
CUANDO agrego un paso o cambio responsables
ENTONCES el cambio se guarda y un paso ya marcado no se borra.
