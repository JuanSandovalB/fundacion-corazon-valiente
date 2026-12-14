-- Corazon Valiente: configuracion independiente del CMS de produccion.
-- Ejecutar en SQL Editor del proyecto existente. No modifica tablas originales ni recursos de pruebas. Crea primero el bucket privado cms-multimedia desde Storage.
begin;
create table if not exists public.cv_cms_state (
  id integer primary key check (id = 1),
  cover jsonb not null default '[]'::jsonb check (jsonb_typeof(cover) = 'array'),
  texts jsonb not null default '{}'::jsonb check (jsonb_typeof(texts) = 'object'),
  blocked jsonb not null default '[]'::jsonb check (jsonb_typeof(blocked) = 'array')
);
alter table public.cv_cms_state enable row level security;
revoke all on table public.cv_cms_state from public, anon, authenticated;
grant select, update on table public.cv_cms_state to service_role;
insert into public.cv_cms_state(id) values (1) on conflict (id) do nothing;

create or replace function public.cv_cms_save_cover(p_items jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  blocked_ids jsonb;
begin
  if jsonb_typeof(p_items) is distinct from 'array' then return false; end if;
  if jsonb_array_length(p_items) > 20 then return false; end if;
  select s.blocked into blocked_ids from public.cv_cms_state s where s.id=1 for update;
  if not found then return false; end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) as e(item)
    where jsonb_typeof(e.item) is distinct from 'object'
       or coalesce(e.item->>'id','') !~ '^[a-f0-9-]{36}--[a-zA-Z0-9_-]{1,70}[.](jpg|png|webp|mp4|webm)$'
       or coalesce(e.item->>'fit','') not in ('cover','contain')
       or blocked_ids ? (e.item->>'id')
       or not exists (select 1 from storage.objects o where o.bucket_id='cms-multimedia' and o.name='archivos/'||(e.item->>'id'))
  ) then return false; end if;
  if (select count(distinct e.item->>'id') from jsonb_array_elements(p_items) e(item)) <> jsonb_array_length(p_items) then return false; end if;
  update public.cv_cms_state set cover=p_items where id=1;
  return true;
end;
$$;

create or replace function public.cv_cms_reserve_delete(p_id text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  selected_ids jsonb;
  blocked_ids jsonb;
begin
  if coalesce(p_id,'') !~ '^[a-f0-9-]{36}--[a-zA-Z0-9_-]{1,70}[.](jpg|png|webp|mp4|webm)$' then return 'missing'; end if;
  select s.cover,s.blocked into selected_ids,blocked_ids from public.cv_cms_state s where s.id=1 for update;
  if not found then return 'missing'; end if;
  if exists (select 1 from jsonb_array_elements(selected_ids) e(item) where e.item->>'id'=p_id) then return 'in-use'; end if;
  if not exists (select 1 from storage.objects o where o.bucket_id='cms-multimedia' and o.name='archivos/'||p_id) then return 'missing'; end if;
  -- Keep reservation even if Storage removal fails; retry is allowed, selection is not.
  if not (blocked_ids ? p_id) then
    update public.cv_cms_state set blocked=blocked_ids || jsonb_build_array(p_id) where id=1;
  end if;
  return 'reserved';
end;
$$;
revoke all on function public.cv_cms_save_cover(jsonb) from public, anon, authenticated;
revoke all on function public.cv_cms_reserve_delete(text) from public, anon, authenticated;
grant execute on function public.cv_cms_save_cover(jsonb) to service_role;
grant execute on function public.cv_cms_reserve_delete(text) to service_role;
commit;
-- Comprobacion de permisos (debe mostrar false, false, true):
select has_table_privilege('anon','public.cv_cms_state','SELECT') as anon_read,
       has_function_privilege('authenticated','public.cv_cms_save_cover(jsonb)','EXECUTE') as auth_write,
       has_function_privilege('service_role','public.cv_cms_save_cover(jsonb)','EXECUTE') as server_write;
