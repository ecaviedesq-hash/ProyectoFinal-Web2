# 03 · Tablero de cumplimiento

**Historia:** `docs/backlog/e4-tablero-de-cumplimiento.md`
**Reglas:** R10, R11, R14, R16, R19

## Historia

Como administrador, miro el tablero y distingo lo que está por vencer, lo vencido y lo completado.

## Reglas

R10 define pendiente, en ejecución, próxima a vencer, vencida y completada.

R11 fija el umbral en 30 minutos para todas.

R14 no agrega otro estado. «Sin responsables» es texto.

R16 ordena vencidas, próximas, en ejecución, pendientes y completadas, y muestra título, hora, responsables y estado. Esta entrega también muestra el lugar.

R19 no envía avisos.

## Criterios

DADO la hora de Quito
CUANDO el administrador abre el tablero
ENTONCES ve indicadores de vencidas, próximas, en ejecución, pendientes y completadas.

DADO «Recibir al jurado» con límite 08:30
CUANDO se lee su estado
ENTONCES es Próxima a vencer.

DADO «Reponer el agua» con límite 07:30 y sin confirmar
CUANDO se lee su estado
ENTONCES es Vencida y sigue en la lista para terminarla.

DADO «Entregar kits» confirmada a las 07:15, antes de las 08:00
CUANDO se lee su estado
ENTONCES es Completada, sin el texto de retraso.

DADO «Publicar el cronograma» confirmada a las 07:15 con límite 07:00
CUANDO se lee su estado
ENTONCES es Completada y dice «completada después de la hora límite».

## Pantallas

Wireframe: `docs/specs/03-tablero-cumplimiento/wireframes/tablero.html`

Arriba, cinco indicadores. Después, la tabla con lugar, responsables, hora y estado. No hay campana ni aviso automático.

## Archivos

| Archivo | Qué cubre |
| --- | --- |
| `prototipo.js` | `estadoTiempo`, `ordenadas`, `indicadores`, `tabla` |
| `prototipo.css` | Indicadores y colores de estado |
| `DESIGN.md` | Pares de color de cada estado |

## Verificación

1. Entrar como administrador a las 08:10 de la demo.
2. Leer el orden de las primeras filas: primero sin responsables, después vencidas, después próximas.
3. Buscar «jurado» y ver una sola próxima. Buscar «teatro» y ver el lugar.
4. Comprobar que no existe un control de notificaciones.

Resultado el 2 de diciembre: el tablero muestra los cinco grupos, el lugar, la mesa vencida y por reasignar, y los premios próximos y por reasignar. No hay control de avisos. Capturas: `docs/specs/03-tablero-cumplimiento/verificacion/tablero.png` y `docs/specs/03-tablero-cumplimiento/verificacion/wireframe.png`.

## Pendientes

- Filtrar por responsable. Buscar por título o lugar y filtrar por estado sí están. Filtrar por persona es Should y no se construyó.
- El umbral de 30 minutos no se configura. Así lo pide R11.

## Revisión adversarial

- Una tarea sin responsables cuenta en el indicador de su estado. «Sin responsables» es texto, no un sexto grupo.
- Completada tarde no crea un sexto estado.
- El orden se calcula con el reloj fijo de la demo, no con el reloj de la laptop, para que la presentación no cambie de estado a mitad de los 7 minutos.
