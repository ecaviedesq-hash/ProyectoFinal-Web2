# Deuda técnica

Atajos para llegar a la demostración del 2 de diciembre. No son decisiones de producto.

| Prioridad | Atajo | Por qué se tomó | Qué falta |
| --- | --- | --- | --- |
| Alta | La cuenta entra y el administrador crea staff, pero el estudiante no reemplaza la contraseña temporal y no hay restablecer ni eliminar. | El 10 de diciembre se cerró el selector de perfil. R2 y R3 siguen a medias. | Cambio de contraseña al entrar, restablecimiento y baja de un estudiante sin borrar lo que marcó (R2, R3, R13). |
| Alta | Los datos viven en `data/evento.json` en esta laptop, no en Supabase. | No hay proyecto ni claves del equipo. | Aplicar `supabase/rls.sql` y leer solo con la clave anónima. |
| Alta | El lugar es obligatorio en el formulario, pero el PRD (R4) todavía no lo nombra. | El enunciado de esta entrega lo pide en el recorrido. | Preguntarlo al cliente y, si lo acepta, pasarlo al PRD. |
| Media | No se puede editar el título, el lugar ni la hora desde la ficha. | R7 lo permite. La demo crea la tarea y no necesita corregirla. | Formulario de edición que no toque un paso ya marcado. |
| Media | No hay filtro por responsable. | Es Should. El filtro por estado y la búsqueda por título o lugar sí están. | Un filtro más en el tablero. |
| Baja | No se conectó un tablero de Trello, así que no hay `.mcp.json`. | El enunciado lo pide solo si el equipo lo usa. Este equipo no tiene ese tablero. | Nada, salvo que el cliente pida ese seguimiento. |

Lo que no es deuda: no hay avisos y no hay cola sin conexión. Eso es Won't en el PRD (R17, R19).
