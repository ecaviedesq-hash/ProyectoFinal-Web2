# Deuda técnica

Atajos que siguen después de la entrega final. No son decisiones de producto.

| Prioridad | Atajo | Por qué se tomó | Qué falta |
| --- | --- | --- | --- |
| Alta | Las reglas de acceso están en el servidor y en `supabase/rls.sql`, pero no hay un proyecto Supabase conectado. | No hay URL ni clave anónima del equipo. | Crear el proyecto, aplicar `supabase/rls.sql` y leer solo con la clave anónima. |
| Media | No hay filtro por responsable. | Es Should. El filtro por estado y la búsqueda por título o lugar sí están. | Un filtro más en el tablero. |
| Baja | No se conectó un tablero de Trello, así que no hay `.mcp.json`. | El enunciado lo pide solo si el equipo lo usa. Este equipo no tiene ese tablero. | Nada, salvo que el cliente pida ese seguimiento. |
| Baja | En un plan gratuito el disco del servicio puede vaciarse al reiniciar. | La entrega necesita una URL pública y el servidor guarda `data/evento.json`. | Pasar el evento a Supabase para que sobreviva un reinicio. |

Lo que no es deuda: no hay avisos y no hay cola sin conexión. Eso es Won't en el PRD (R17, R19). Cambiar la contraseña temporal, restablecerla, sacar a un estudiante y editar la ficha de una tarea no confirmada ya están en la aplicación.
