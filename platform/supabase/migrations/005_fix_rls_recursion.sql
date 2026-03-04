-- =========================================================
-- FIX: infinite recursion in RLS policies
-- Заменяем рекурсивные подзапросы на security definer функции
-- =========================================================

-- Вспомогательные функции (обходят RLS через security definer)
create or replace function auth_tenant_id()
returns uuid language sql security definer stable as $$
  select tenant_id from public.users where id = auth.uid()
$$;

create or replace function auth_user_role()
returns text language sql security definer stable as $$
  select role from public.users where id = auth.uid()
$$;

-- =========================================================
-- Пересоздаём политики users (убираем рекурсию)
-- =========================================================
drop policy if exists "users_select_own_tenant" on users;

create policy "users_select_own_tenant" on users for select
  using (tenant_id = auth_tenant_id());

-- =========================================================
-- Пересоздаём политики courses
-- =========================================================
drop policy if exists "courses_select_admin" on courses;

create policy "courses_select_admin" on courses for select
  using (
    tenant_id = auth_tenant_id()
    and auth_user_role() in ('admin', 'teacher')
  );

-- =========================================================
-- Пересоздаём политики lessons
-- =========================================================
drop policy if exists "lessons_select" on lessons;

create policy "lessons_select" on lessons for select
  using (
    course_id in (select id from courses where is_published = true)
    or auth_user_role() in ('admin', 'teacher')
  );
