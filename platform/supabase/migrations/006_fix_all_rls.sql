-- =========================================================
-- FIX: убираем все рекурсивные политики из 004_admin_policies
-- =========================================================

drop policy if exists "courses_admin_all"    on courses;
drop policy if exists "lessons_admin_all"    on lessons;
drop policy if exists "timecodes_admin_all"  on timecodes;
drop policy if exists "users_admin_read"     on users;
drop policy if exists "users_admin_update"   on users;

-- =========================================================
-- Пересоздаём через security definer функции (005 уже добавил их)
-- =========================================================

-- Courses: admin видит и редактирует всё в своём тенанте
create policy "courses_admin_all" on courses for all
  using (
    tenant_id = auth_tenant_id()
    and auth_user_role() = 'admin'
  )
  with check (
    tenant_id = auth_tenant_id()
    and auth_user_role() = 'admin'
  );

-- Lessons: admin видит и редактирует все уроки
create policy "lessons_admin_all" on lessons for all
  using (auth_user_role() = 'admin')
  with check (auth_user_role() = 'admin');

-- Timecodes: admin видит и редактирует все тайм-коды
create policy "timecodes_admin_all" on timecodes for all
  using (auth_user_role() = 'admin')
  with check (auth_user_role() = 'admin');

-- Users: admin видит всех пользователей своего тенанта
create policy "users_admin_read" on users for select
  using (
    tenant_id = auth_tenant_id()
    and auth_user_role() = 'admin'
  );

-- Users: admin меняет роли пользователей своего тенанта
create policy "users_admin_update" on users for update
  using (
    tenant_id = auth_tenant_id()
    and auth_user_role() = 'admin'
  );
