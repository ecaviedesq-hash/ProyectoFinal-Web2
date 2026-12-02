# Deuda técnica

Atajos para llegar a la demostración del 2 de diciembre. No son decisiones de producto.

| Prioridad | Atajo | Por qué se tomó | Qué falta |
| --- | --- | --- | --- |
| Alta | No hay cuentas ni contraseña. El perfil se cambia con un botón. | El recorrido que se demuestra hoy es crear, ejecutar y mirar el tablero. El inicio de sesión es Must (E1) y no alcanzó. | Alta de cuentas, contraseña temporal dicha en persona, restablecimiento y eliminar un estudiante sin borrar lo que marcó (R2, R3, R13). |
| Alta | Los datos viven en `prototipo.js`, no en Supabase. | No hay proyecto ni claves del equipo. La demo tenía que abrir en la laptop de la clase. | Aplicar `supabase/rls.sql` y leer solo con la clave anónima. |
| Alta | El lugar es obligatorio en el formulario, pero el PRD (R4) todavía no lo nombra. | El enunciado de esta entrega lo pide en el recorrido. | Preguntarlo al cliente y, si lo acepta, pasarlo al PRD. |
| Media | No se puede editar el título, el lugar ni la hora desde la ficha. | R7 lo permite. La demo crea la tarea y no necesita corregirla. | Formulario de edición que no toque un paso ya marcado. |
| Media | No hay filtro por responsable. | Es Should. El filtro por estado y la búsqueda por título o lugar sí están. | Un filtro más en el tablero. |
| Baja | No se conectó un tablero de Trello, así que no hay `.mcp.json`. | El enunciado lo pide solo si el equipo lo usa. Este equipo no tiene ese tablero. | Nada, salvo que el cliente pida ese seguimiento. |
| Baja | El reloj de la demo no es el reloj real. | Si usara la hora de la laptop, el 2 de diciembre todas las tareas de abril de 2027 saldrían vencidas o pendientes según el mes, y no se verían los cinco estados. | Cuando haya datos del día real, usar la hora de Quito. |

Lo que no es deuda: no hay avisos y no hay cola sin conexión. Eso es Won't en el PRD (R17, R19).
