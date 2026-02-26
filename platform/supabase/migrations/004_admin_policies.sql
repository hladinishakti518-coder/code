-- Admin: полный доступ к курсам своего тенанта
create policy "courses_admin_all" on courses for all
  using (
    tenant_id in (
      select tenant_id from users where id = auth.uid() and role = 'admin'
    )
  )
  with check (
    tenant_id in (
      select tenant_id from users where id = auth.uid() and role = 'admin'
    )
  );

-- Admin: полный доступ к урокам своего тенанта
create policy "lessons_admin_all" on lessons for all
  using (
    course_id in (
      select c.id from courses c
      join users u on u.tenant_id = c.tenant_id
      where u.id = auth.uid() and u.role = 'admin'
    )
  )
  with check (
    course_id in (
      select c.id from courses c
      join users u on u.tenant_id = c.tenant_id
      where u.id = auth.uid() and u.role = 'admin'
    )
  );

-- Admin: полный доступ к тайм-кодам
create policy "timecodes_admin_all" on timecodes for all
  using (
    lesson_id in (
      select l.id from lessons l
      join courses c on c.id = l.course_id
      join users u on u.tenant_id = c.tenant_id
      where u.id = auth.uid() and u.role = 'admin'
    )
  )
  with check (
    lesson_id in (
      select l.id from lessons l
      join courses c on c.id = l.course_id
      join users u on u.tenant_id = c.tenant_id
      where u.id = auth.uid() and u.role = 'admin'
    )
  );

-- Admin: читает всех пользователей своего тенанта
create policy "users_admin_read" on users for select
  using (
    tenant_id in (
      select tenant_id from users where id = auth.uid() and role = 'admin'
    )
  );

-- Admin: меняет роли пользователей своего тенанта
create policy "users_admin_update" on users for update
  using (
    tenant_id in (
      select tenant_id from users where id = auth.uid() and role = 'admin'
    )
  );
