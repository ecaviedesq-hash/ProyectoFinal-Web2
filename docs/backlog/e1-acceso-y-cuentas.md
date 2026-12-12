# E1 · Acceso y cuentas

**Prioridad:** Must · **Reglas:** R1, R2, R3, R13, R18

## Historia

Como administrador de la mesa de staff, quiero crear las cuentas, restablecer una contraseña y sacar a alguien del staff sin borrar lo que ya marcó, para que solo entre quien trabaja el día del evento.

## Criterios

DADO que no hay registro propio
CUANDO un estudiante quiere entrar
ENTONCES usa el correo y la contraseña que el administrador le dijo en persona.

DADO un usuario de staff nuevo
CUANDO entra por primera vez
ENTONCES reemplaza la contraseña temporal antes de ver sus tareas.

DADO que un estudiante olvidó la contraseña
CUANDO el administrador la restablece
ENTONCES aparece otra contraseña temporal y el estudiante la cambia al entrar.

DADO que saco a un estudiante del staff
CUANDO miro una tarea que esa persona marcó
ENTONCES el paso sigue mostrando su nombre. Si no queda otro responsable, se lee «Sin responsables» y el estado no cambia.
