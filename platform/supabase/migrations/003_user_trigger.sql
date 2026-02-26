-- Функция: создаёт профиль в public.users при регистрации
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_tenant_id uuid;
  v_domain text;
begin
  -- Определяем тенанта по домену из метаданных или берём localhost по умолчанию
  v_domain := coalesce(
    new.raw_app_meta_data->>'tenant_domain',
    'localhost'
  );

  select id into v_tenant_id
  from public.tenants
  where domain = v_domain
  limit 1;

  -- Если тенант не найден — берём первый доступный
  if v_tenant_id is null then
    select id into v_tenant_id from public.tenants limit 1;
  end if;

  insert into public.users (id, tenant_id, email, full_name, role)
  values (
    new.id,
    v_tenant_id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'student'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Trigger: срабатывает после вставки в auth.users
create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
