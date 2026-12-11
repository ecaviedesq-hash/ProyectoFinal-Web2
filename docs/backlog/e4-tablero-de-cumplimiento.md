# E4 · Tablero de cumplimiento

**Prioridad:** Must · **Reglas:** R10, R11, R16, R19

## Historia

Como administrador, quiero ver primero lo atrasado y lo que ya se está haciendo, para decidir a quién muevo antes de que el bloque empiece.

## Criterios

DADO que son las 08:10 del sábado 18 de abril de 2027
CUANDO abro el tablero
ENTONCES el orden es vencidas, próximas a vencer, en ejecución, pendientes y completadas.

DADO que faltan 30 minutos o menos
CUANDO miro esa tarea
ENTONCES está próxima a vencer, no pendiente.

DADO que la hora límite ya pasó y nadie confirmó
CUANDO miro esa tarea
ENTONCES está vencida y se puede seguir trabajando.

DADO que una tarea está próxima a vencer
CUANDO miro el tablero
ENTONCES no llega un aviso al teléfono. El estudiante se entera al abrir su lista.
