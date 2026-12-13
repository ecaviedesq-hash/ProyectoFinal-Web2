# Deuda técnica

Atajos que siguen después de la entrega final. No son decisiones de producto.

| Prioridad | Atajo | Por qué se tomó | Qué falta |
| --- | --- | --- | --- |
| Alta | Crear el correo, restablecer la contraseña de otra persona y desactivar el acceso viven en el panel de Supabase. | La clave pública no administra Authentication. | Nada más en la aplicación. Esas tres acciones se hacen en el panel, en Authentication. |
| Media | La observación no tiene columna. Queda en el historial, con el texto «Dejó una observación: …». | `tareas` tiene las columnas de `supabase/rls.sql` y no se agregó otra. | Si más adelante hay columna, el tablero puede leerla directo. |
| Media | No hay filtro por responsable. | Es Should. El filtro por estado y la búsqueda por título o lugar sí están. | Un filtro más en el tablero. |
| Baja | No se conectó un tablero de Trello, así que no hay `.mcp.json`. | El enunciado lo pide solo si el equipo lo usa. Este equipo no tiene ese tablero. | Nada, salvo que el cliente pida ese seguimiento. |
| Baja | En un plan gratuito el disco del servicio Node puede vaciarse al reiniciar. | La entrega en Render guarda `data/evento.json`. | En Vercel el evento ya vive en Supabase y sobrevive un reinicio. El servicio Node de la laptop sigue en el archivo local. |

Lo que no es deuda: no hay avisos y no hay cola sin conexión. Eso es Won't en el PRD (R17, R19). Cambiar la contraseña temporal, restablecerla, sacar a un estudiante y editar la ficha de una tarea no confirmada ya están en la aplicación.
