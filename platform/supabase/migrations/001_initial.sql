-- Включаем расширение для векторных эмбеддингов (AI-поиск)
create extension if not exists vector;

-- =========================================================
-- TENANTS (мульти-арендность)
-- =========================================================
create table tenants (
  id          uuid primary key default gen_random_uuid(),
  domain      text unique not null,
  name        text not null,
  branding_json jsonb not null default '{
    "primaryColor": "#6366f1",
    "secondaryColor": "#818cf8",
    "logoUrl": "/logo.svg"
  }',
  ai_system_prompt text not null default 'Ты методист онлайн-школы. Отвечай по существу.',
  created_at  timestamptz default now()
);

-- =========================================================
-- USERS
-- =========================================================
create table users (
  id          uuid primary key references auth.users on delete cascade,
  tenant_id   uuid not null references tenants(id) on delete cascade,
  email       text not null,
  telegram_id text,
  role        text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  full_name   text,
  created_at  timestamptz default now()
);

-- =========================================================
-- COURSES
-- =========================================================
create table courses (
  id           uuid primary key default gen_random_uuid(),
  tenant_id    uuid not null references tenants(id) on delete cascade,
  title        text not null,
  description  text,
  slug         text not null,
  price_ton    numeric(18,6) not null default 0,
  price_rub    integer,
  cover_url    text,
  is_published boolean not null default false,
  created_at   timestamptz default now(),
  unique(tenant_id, slug)
);

-- =========================================================
-- LESSONS
-- =========================================================
create table lessons (
  id             uuid primary key default gen_random_uuid(),
  course_id      uuid not null references courses(id) on delete cascade,
  title          text not null,
  order_index    integer not null default 0,
  video_url      text,
  video_duration integer, -- в секундах
  transcript     text,
  summary        text,
  embeddings     vector(1536), -- OpenAI text-embedding-3-small
  created_at     timestamptz default now()
);

-- =========================================================
-- TIMECODES (тайм-коды для видео)
-- =========================================================
create table timecodes (
  id             uuid primary key default gen_random_uuid(),
  lesson_id      uuid not null references lessons(id) on delete cascade,
  time_seconds   integer not null,
  label          text not null
);

-- =========================================================
-- USER PROGRESS
-- =========================================================
create table user_progress (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references users(id) on delete cascade,
  lesson_id       uuid not null references lessons(id) on delete cascade,
  completed       boolean not null default false,
  ai_feedback_log jsonb,
  skill_points    integer not null default 0,
  completed_at    timestamptz,
  unique(user_id, lesson_id)
);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table tenants       enable row level security;
alter table users         enable row level security;
alter table courses       enable row level security;
alter table lessons       enable row level security;
alter table timecodes     enable row level security;
alter table user_progress enable row level security;

-- Tenants: читают все (для публичных страниц)
create policy "tenants_select_all" on tenants for select using (true);

-- Users: видят только свой тенант
create policy "users_select_own_tenant" on users for select
  using (tenant_id = (select tenant_id from users where id = auth.uid()));

create policy "users_insert_own" on users for insert
  with check (id = auth.uid());

create policy "users_update_own" on users for update
  using (id = auth.uid());

-- Courses: опубликованные видят все, неопубликованные — только admin/teacher
create policy "courses_select_published" on courses for select
  using (is_published = true);

create policy "courses_select_admin" on courses for select
  using (
    tenant_id in (
      select tenant_id from users
      where id = auth.uid() and role in ('admin', 'teacher')
    )
  );

-- Lessons: доступны если курс опубликован или роль admin/teacher
create policy "lessons_select" on lessons for select
  using (
    course_id in (select id from courses where is_published = true)
    or
    course_id in (
      select c.id from courses c
      join users u on u.tenant_id = c.tenant_id
      where u.id = auth.uid() and u.role in ('admin', 'teacher')
    )
  );

-- Timecodes: те же правила что у lessons
create policy "timecodes_select" on timecodes for select
  using (
    lesson_id in (select id from lessons)
  );

-- User progress: только свой
create policy "progress_select_own" on user_progress for select
  using (user_id = auth.uid());

create policy "progress_upsert_own" on user_progress for insert
  with check (user_id = auth.uid());

create policy "progress_update_own" on user_progress for update
  using (user_id = auth.uid());

-- =========================================================
-- SEED: тестовый тенант
-- =========================================================
insert into tenants (id, domain, name, branding_json, ai_system_prompt) values (
  'dev-tenant-00000000-0000-0000-0000-000000000001'::uuid,
  'localhost',
  'Dev School',
  '{"primaryColor":"#6366f1","secondaryColor":"#818cf8","logoUrl":"/logo-dev.svg"}',
  'Ты дружелюбный методист онлайн-школы.'
) on conflict (domain) do nothing;

insert into tenants (id, domain, name, branding_json, ai_system_prompt) values (
  'dev-tenant-00000000-0000-0000-0000-000000000002'::uuid,
  'tazovoe.ru',
  'Тазовое дно',
  '{"primaryColor":"#d4a574","secondaryColor":"#c4956a","logoUrl":"/logo-tazovoe.svg"}',
  'Ты методист по женскому здоровью. Отвечай с заботой и по делу. Опирайся только на материалы курса.'
) on conflict (domain) do nothing;
