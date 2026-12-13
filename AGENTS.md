# Staff del Interact2Hack

Herramienta para el día del evento. El administrador arma checklists en la laptop. El estudiante los marca en el celular. El tablero muestra qué está por vencer, qué venció y qué ya se confirmó.

Equipo: Mateo Sarango y Esteban Caviedes.

## Stack

- HTML, CSS y JavaScript, sin framework. En la laptop se abre con `node server.js` en http://127.0.0.1:8777/. En GitHub Pages no hay servidor: `almacen.js` guarda la copia en el navegador.
- Hay inicio de sesión. El administrador crea las cuentas de staff y la contraseña temporal se dice en persona. La sesión vive en una cookie del servidor. Las cuentas de revisión salen de variables de entorno, no del repositorio.
- La base prevista es Supabase. Las reglas de acceso están en `supabase/rls.sql`. Todavía no hay un proyecto conectado.
- En el frontend, si más adelante hay clave, solo va `SUPABASE_ANON_KEY`. La `service_role` no se escribe en el cliente ni se sube al repositorio. `.env.local` está en `.gitignore`.

## Antes de tocar la interfaz

Leer `DESIGN.md` y usar solo sus tokens. La paleta es la Señal Neón del brandboard: fondo `#050307`, acción `#A46CFB` con texto `#0B0612`, lima `#5CF000` para lo próximo a vencer. No agregar colores, fuentes ni radios que no estén en la sección 5.

## Convenciones

- La interfaz y los documentos de producto van en español.
- Los estados se escriben como el PRD: Pendiente, En ejecución, Próxima a vencer, Vencida, Completada. «Sin responsables» es texto, no un estado.
- Una tarea completada tarde sigue siendo Completada y agrega el texto «completada después de la hora límite».
- Lo que el cliente no confirmó se marca `[SUPUESTO]`. No se redacta una cita del cliente que no exista.
- Una funcionalidad nueva sale de `docs/backlog/`, se escribe en `docs/specs/NN-slug.md` y se integra con un pull request de la rama `spec/NN-slug`.

## Reglas que el agente no se salta

- No guardar cambios cuando no hay conexión, y no armar una cola para enviarlos después (R17).
- No mostrar a un estudiante tareas de otra persona ni el tablero general (R15).
- No editar ni borrar un paso ya marcado (R7).
- No confirmar si falta un paso. Hay una sola confirmación, hecha por un responsable (R8).
- No usar emoji como icono de estado.
- No instalar una librería de componentes para resolver el diseño.

El producto está en `docs/prd/PRD.md`. El siguiente paso de construcción se pide con la skill `siguiente-spec`.
