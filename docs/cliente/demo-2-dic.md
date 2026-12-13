# Demo del 2 de diciembre

Equipo: Mateo Sarango y Esteban Caviedes. Presentación en clase, 7 minutos de demostración y 3 de preguntas.

Quien presenta usa este guion. El otro anota en la sección «Lo que dijo el cliente». Esa sección está vacía a propósito: el cliente todavía no respondió en este documento y no se redacta una respuesta por él.

## Guion

**El problema.** Durante el Interact2Hack el staff reparte el trabajo de boca en boca, y a mitad de la mañana la mesa no sabe qué ya se hizo y qué se está atrasando.

**La demostración.**

1. Administrador. Crear una tarea con lugar, hora y checklist, asignada a uno o dos estudiantes. Mostrar también una que ya está vencida y sin responsable.
2. Estudiante, en ancho de celular. Abrir solo sus tareas, marcar un paso y confirmar una que ya tiene todos los pasos. Mostrar el aviso de sin wifi, sin guardar el cambio.
3. Administrador otra vez. El tablero con próximas, vencidas y completadas, y una completada después de la hora límite.

**Qué falta, en el orden del PRD.**

- Should que falta: filtrar el tablero por responsable. Buscar y filtrar por estado sí están.
- Could: duplicar una tarea para el bloque de la tarde.
- Won't de esta versión: avisos y seguir trabajando sin conexión.
- La base Supabase sigue sin proyecto. Las reglas están escritas en `supabase/rls.sql` y el servidor las aplica.

**Preguntas para el cliente.** Salen de supuestos que siguen abiertos.

1. ¿Confirmamos la tarea una sola vez, cuando todos los pasos están marcados, o cada estudiante confirma la suya? (S-01, S-02)
2. ¿Si un estudiante no puede entrar, el administrador puede marcar el paso a su nombre? (S-09)
3. ¿La contraseña temporal se dice solo en persona y se cambia al primer ingreso? (S-05)

## Lo que dijo el cliente

Completar en los 3 minutos de preguntas. Si no alcanza, anotar después de clase y antes de la presentación del 14 de diciembre.

### Aprobó

No quedó una cita escrita de la presentación del 2 de diciembre. No se redacta una aprobación que el cliente no dijo.

### Pidió cambiar

El 10 de diciembre el docente informó dos pedidos de la sesión en clase. Así quedaron:

- Cinco estados, incluido «en ejecución». «Por reasignar» dejó de ser un estado. Si no hay responsables, el tablero dice «Sin responsables».
- Respetar la identidad del Interact2Hack. La interfaz usa la paleta Señal Neón.

### Sigue abierto

- S-01 y S-02, una confirmación compartida. La herramienta la usa, y sigue marcada como supuesto.
- S-05, contraseña temporal en persona. La herramienta la usa, y sigue marcada como supuesto.
- S-09, el administrador marca pasos. La herramienta lo permite, y sigue marcada como supuesto.
- El resto de supuestos de `docs/prd/PRD.md` que no tienen cita.
- El lugar ya está en el recorrido y en R4. El cliente no lo confirmó por escrito.
