# 04 · Acceso y cuentas

**Historia:** `docs/backlog/e1-acceso-y-cuentas.md`
**Reglas:** R1, R2, R3, R13, R15, R18

## Historia

Como administrador, creo las cuentas de staff. Como estudiante, entro con el correo, cambio la contraseña temporal y veo solo mis tareas.

## Reglas

R1 separa administrador y estudiante.

R2 no permite registro. El administrador crea la cuenta, la herramienta da una contraseña temporal y el estudiante la reemplaza al entrar.

R3: si alguien olvida la contraseña, solo un administrador genera otra temporal.

R13: sacar a un estudiante no borra el nombre de los pasos que marcó. Si la tarea queda sola, se lee «Sin responsables».

R15: el estudiante no recibe el listado de las otras cuentas ni las tareas ajenas.

R18: puede haber más de un administrador.

## Criterios

DADO el formulario de nuevo staff sin correo
CUANDO el administrador guarda
ENTONCES la cuenta no se crea.

DADO una cuenta nueva
CUANDO esa persona entra
ENTONCES la pantalla pide una contraseña nueva de al menos 8 caracteres.

DADO un estudiante en el listado
CUANDO el administrador restablece o lo saca del staff
ENTONCES la temporal nueva se dice en persona, o el nombre queda en los pasos ya marcados.

## Pantallas

Wireframe: `docs/specs/04-acceso-cuentas/wireframes/cuentas.html`

Entrar pide correo y contraseña. Administrar usuarios muestra nombre, correo, tipo y la contraseña temporal si todavía no se cambió.

## Archivos

| Archivo | Qué cubre |
| --- | --- |
| `server.js` | Alta, entrada, cambio de clave, restablecer y sacar del staff |
| `almacen.js` | Las mismas reglas cuando no hay servidor |
| `prototipo.js` | Pantallas de entrada, clave nueva y usuarios |
| `supabase/rls.sql` | Las mismas reglas en la base, ya aplicadas en ProyectoFinalD2 |

## Verificación

1. Entrar como administrador y crear un staff con correo.
2. Entrar con ese correo y cambiar la contraseña temporal.
3. Restablecerla desde el administrador y volver a cambiarla.
4. Sacar a esa persona y comprobar que un paso marcado conserva el nombre.

## Pendientes

- En Vercel la sesión, las fichas, las tareas y el historial usan Supabase. Crear el correo, restablecer la contraseña de otra persona y desactivar el acceso se hace en el panel de Supabase: la clave pública no puede hacerlo.
- Las dos cuentas de revisión viven en las variables del servicio, no en este archivo.
