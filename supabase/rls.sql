-- Reglas de quién ve y modifica qué. Viven en la base, no solo en la pantalla.
-- El proyecto conectado es ProyectoFinalD2. La clave de servicio no se escribe en el cliente.
-- El navegador solo usa la clave anónima, leída en Vercel desde /api/config.

create table if not exists perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  rol text not null check (rol in ('admin', 'estudiante'))
);

create table if not exists tareas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  lugar text not null,
  limite timestamptz not null,
  confirmada_por uuid references perfiles (id),
  confirmada_en timestamptz
);

create table if not exists responsables (
  tarea_id uuid references tareas (id) on delete cascade,
  perfil_id uuid references perfiles (id) on delete cascade,
  primary key (tarea_id, perfil_id)
);

create table if not exists pasos (
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references tareas (id) on delete cascade,
  texto text not null,
  marcado_por uuid references perfiles (id),
  marcado_en timestamptz
);

create table if not exists historial (
  id uuid primary key default gen_random_uuid(),
  tarea_id uuid not null references tareas (id) on delete cascade,
  quien uuid references perfiles (id),
  texto text not null,
  en timestamptz not null default now()
);

alter table perfiles enable row level security;
alter table tareas enable row level security;
alter table responsables enable row level security;
alter table pasos enable row level security;
alter table historial enable row level security;

create or replace function es_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from perfiles where id = auth.uid() and rol = 'admin'
  );
$$;

create or replace function es_responsable(tarea uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from responsables
    where tarea_id = tarea and perfil_id = auth.uid()
  );
$$;

-- Un estudiante solo lee su ficha. Un administrador lee todas (R1, R15, R18).
create policy perfiles_leer on perfiles
  for select using (id = auth.uid() or es_admin());

create policy perfiles_admin on perfiles
  for all using (es_admin()) with check (es_admin());

-- El estudiante solo ve las tareas donde es responsable (R15).
create policy tareas_leer on tareas
  for select using (es_admin() or es_responsable(id));

create policy tareas_admin_escribe on tareas
  for all using (es_admin()) with check (es_admin());

create policy responsables_leer on responsables
  for select using (es_admin() or perfil_id = auth.uid() or es_responsable(tarea_id));

create policy responsables_admin on responsables
  for all using (es_admin()) with check (es_admin());

create policy pasos_leer on pasos
  for select using (es_admin() or es_responsable(tarea_id));

create policy historial_leer on historial
  for select using (es_admin() or es_responsable(tarea_id));

create policy historial_escribir on historial
  for insert with check (
    quien = auth.uid() and (es_admin() or es_responsable(tarea_id))
  );

-- Marcar o desmarcar: administrador o responsable, y solo si la tarea no está confirmada (R5, R6).
create policy pasos_marcar on pasos
  for update using (
    (es_admin() or es_responsable(tarea_id))
    and not exists (
      select 1 from tareas t
      where t.id = pasos.tarea_id and t.confirmada_en is not null
    )
  )
  with check (es_admin() or es_responsable(tarea_id));

-- Un paso ya marcado no cambia de texto (R7).
create or replace function impedir_editar_paso_marcado()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if old.marcado_en is not null and new.texto is distinct from old.texto then
    raise exception 'Un paso marcado no se edita';
  end if;
  if not es_admin() and old.texto is distinct from new.texto then
    raise exception 'Solo un administrador cambia el texto de un paso';
  end if;
  return new;
end;
$$;

drop trigger if exists pasos_texto on pasos;
create trigger pasos_texto
  before update on pasos
  for each row execute function impedir_editar_paso_marcado();

-- Confirmar: solo un responsable, y solo con todos los pasos marcados (R8).
-- Reabrir: solo un administrador (R9).
create or replace function controlar_confirmacion()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  pendientes int;
begin
  if old.confirmada_en is null and new.confirmada_en is not null then
    if not es_responsable(old.id) then
      raise exception 'Solo un responsable confirma la tarea';
    end if;
    if new.confirmada_por is distinct from auth.uid() then
      raise exception 'La confirmación queda a nombre de quien entra';
    end if;
    select count(*) into pendientes
    from pasos
    where tarea_id = old.id and marcado_en is null;
    if pendientes > 0 then
      raise exception 'Falta un paso por marcar';
    end if;
  end if;

  if old.confirmada_en is not null and new.confirmada_en is null and not es_admin() then
    raise exception 'Solo un administrador reabre la tarea';
  end if;

  if not es_admin() and (
    new.titulo is distinct from old.titulo
    or new.lugar is distinct from old.lugar
    or new.limite is distinct from old.limite
  ) then
    raise exception 'Solo un administrador edita la ficha';
  end if;

  return new;
end;
$$;

drop trigger if exists tareas_confirmacion on tareas;
create trigger tareas_confirmacion
  before update on tareas
  for each row execute function controlar_confirmacion();

-- El administrador crea y quita pasos. Un paso ya marcado no se borra (R7).
create policy pasos_admin_insertar on pasos
  for insert
  to authenticated
  with check (es_admin());

create policy pasos_admin_borrar on pasos
  for delete
  to authenticated
  using (es_admin() and marcado_en is null);

-- Confirmar es un update. El trigger exige responsable y checklist completo (R8).
create policy tareas_confirmar on tareas
  for update
  to authenticated
  using (es_responsable(id))
  with check (es_responsable(id));

-- En una tarea propia se leen los nombres de quien la comparte, la marcó o la confirmó (R5, R13, R15).
create policy perfiles_companeros on perfiles
  for select
  to authenticated
  using (
    exists (
      select 1
      from responsables mio
      join responsables otro on otro.tarea_id = mio.tarea_id
      where mio.perfil_id = (select auth.uid())
        and otro.perfil_id = perfiles.id
    )
    or exists (
      select 1
      from responsables mio
      join pasos p on p.tarea_id = mio.tarea_id
      where mio.perfil_id = (select auth.uid())
        and p.marcado_por = perfiles.id
    )
    or exists (
      select 1
      from responsables mio
      join tareas t on t.id = mio.tarea_id
      where mio.perfil_id = (select auth.uid())
        and t.confirmada_por = perfiles.id
    )
    or exists (
      select 1
      from responsables mio
      join historial h on h.tarea_id = mio.tarea_id
      where mio.perfil_id = (select auth.uid())
        and h.quien = perfiles.id
    )
  );

create index if not exists pasos_tarea_idx on pasos (tarea_id);
create index if not exists historial_tarea_idx on historial (tarea_id);

grant select on perfiles, tareas, responsables, pasos, historial to anon;
grant select, insert, update, delete on perfiles, tareas, responsables, pasos, historial to authenticated;
