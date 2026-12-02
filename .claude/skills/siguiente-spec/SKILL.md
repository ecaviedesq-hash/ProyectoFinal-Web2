# siguiente-spec

Úsala cuando haya que construir la siguiente funcionalidad del staff del Interact2Hack.

## Antes de escribir código

1. Lee `AGENTS.md`, `docs/prd/PRD.md` y `DESIGN.md`. Si la tarea cambia una pantalla, no inventes un color ni una fuente fuera de la sección 5.
2. Mira `docs/backlog/` y `docs/specs/`. Elige la historia Must que todavía no tiene spec, o la que la spec deja en pendientes.
3. No tomes un Won't. No conviertas un `[SUPUESTO]` en una frase del cliente.

## Qué produce

1. `docs/specs/NN-slug.md` con la historia, las reglas R que cubre, criterios DADO / CUANDO / ENTONCES, la tabla de archivos, la verificación, los resultados y los pendientes.
2. Si la spec tiene sección Pantallas, un wireframe en `docs/specs/NN-slug/wireframes/`.
3. La rama `spec/NN-slug`, el cambio mínimo que cumple la spec, y un pull request.
4. En el pull request, la revisión adversarial de `.claude/hooks/revision-adversarial.js` y una nota de revisión humana antes del merge.

## Al cerrar

Actualiza la spec con lo que se comprobó de verdad. Si algo se atajó para llegar a la fecha, anótalo en `docs/deuda-tecnica.md` con prioridad. No dejes la clave de servicio de Supabase en el frontend ni en el repositorio. Solo puede existir la clave anónima, fuera de git, en `.env.local`.
