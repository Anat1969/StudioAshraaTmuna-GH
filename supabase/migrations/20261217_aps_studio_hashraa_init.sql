-- סטודיו השראה: טבלה, פונקציות כתיבה ודלי תמונות. פרויקט Supabase: ktqmwpbzcnzkhjskqisy, קידומת aps_.
-- בלי התחברות: קריאה פתוחה, כתיבה רק דרך aps_save ו-aps_delete (security definer) שבודקות כל שדה ומגבילות קצב. מחיקה רכה.
create table if not exists public.aps_projects (
  id uuid primary key default gen_random_uuid(),
  number int generated always as identity,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
alter table public.aps_projects enable row level security;
create policy aps_projects_read on public.aps_projects for select to anon, authenticated using (deleted_at is null);

create table if not exists public.aps_rate (
  ip text not null, minute timestamptz not null, n int not null default 1,
  primary key (ip, minute)
);
alter table public.aps_rate enable row level security;

create or replace function public.aps_check_rate() returns void
language plpgsql security definer set search_path = public as $$
declare v_ip text; v_n int;
begin
  v_ip := coalesce(split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1), 'unknown');
  insert into aps_rate(ip, minute, n) values (v_ip, date_trunc('minute', now()), 1)
    on conflict (ip, minute) do update set n = aps_rate.n + 1 returning n into v_n;
  if v_n > 90 then raise exception 'rate limit'; end if;
  delete from aps_rate where minute < now() - interval '1 hour';
end $$;

create or replace function public.aps_save(p_id uuid, p_data jsonb) returns public.aps_projects
language plpgsql security definer set search_path = public as $$
declare r public.aps_projects; k text; v jsonb;
  img_prefix text := 'https://ktqmwpbzcnzkhjskqisy.supabase.co/storage/v1/object/public/aps-images/';
  styles text[] := array['brutalism','japandi','wabi-sabi','bauhaus','deconstructivism','new-minimalism','scandinavian','mediterranean','industrial-loft','organic-modern','high-tech','tropical-modern','critical-regionalism','biophilic','art-deco','neo-classical',''];
  engines text[] := array['materials','colors','mood','living','kitchen','bedroom','bathroom','private','building'];
begin
  perform aps_check_rate();
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'bad data'; end if;
  if pg_column_size(p_data) > 40000 then raise exception 'too large'; end if;
  if length(coalesce(p_data->>'name','')) > 80 then raise exception 'name too long'; end if;
  if not (coalesce(p_data->>'styleA','') = any(styles)) or not (coalesce(p_data->>'styleB','') = any(styles)) then raise exception 'bad style'; end if;
  if p_data ? 'tags' and jsonb_typeof(p_data->'tags') <> 'object' then raise exception 'bad tags'; end if;
  if coalesce(p_data->>'inspiration','') <> '' and left(p_data->>'inspiration', length(img_prefix)) <> img_prefix then raise exception 'bad image'; end if;
  if p_data ? 'outputs' then
    if jsonb_typeof(p_data->'outputs') <> 'object' then raise exception 'bad outputs'; end if;
    for k, v in select * from jsonb_each(p_data->'outputs') loop
      if not (k = any(engines)) then raise exception 'bad engine'; end if;
      if length(coalesce(v->>'prompt','')) > 3000 then raise exception 'prompt too long'; end if;
      if coalesce(v->>'image','') <> '' and left(v->>'image', length(img_prefix)) <> img_prefix then raise exception 'bad image'; end if;
    end loop;
  end if;
  p_data := jsonb_build_object('name', coalesce(p_data->>'name',''), 'styleA', coalesce(p_data->>'styleA',''), 'styleB', coalesce(p_data->>'styleB',''),
    'tags', coalesce(p_data->'tags','{}'::jsonb), 'inspiration', coalesce(p_data->>'inspiration',''), 'outputs', coalesce(p_data->'outputs','{}'::jsonb));
  if p_id is null then
    insert into aps_projects(data) values (p_data) returning * into r;
  else
    insert into aps_projects(id, data) values (p_id, p_data)
      on conflict (id) do update set data = excluded.data, updated_at = now() where aps_projects.deleted_at is null
      returning * into r;
  end if;
  return r;
end $$;

create or replace function public.aps_delete(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform aps_check_rate();
  update aps_projects set deleted_at = now() where id = p_id and deleted_at is null;
end $$;

revoke all on function public.aps_check_rate() from public, anon, authenticated;
revoke all on function public.aps_save(uuid, jsonb) from public;
revoke all on function public.aps_delete(uuid) from public;
grant execute on function public.aps_save(uuid, jsonb) to anon, authenticated;
grant execute on function public.aps_delete(uuid) to anon, authenticated;
grant select on public.aps_projects to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('aps-images', 'aps-images', true, 1572864, array['image/jpeg','image/webp'])
on conflict (id) do nothing;
create policy aps_images_insert on storage.objects for insert to anon, authenticated with check (bucket_id = 'aps-images');
