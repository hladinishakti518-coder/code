import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { getTenantByDomain } from '@/lib/tenant'
import Link from 'next/link'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)
  const tenantId = tenant?.id ?? ''

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const [
    { count: coursesCount },
    { count: usersCount },
    { count: lessonsCount },
    { count: active7Count },
    { data: recentUsers },
    { data: courses },
  ] = await Promise.all([
    supabase.from('courses').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId),
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId),
    supabase.from('lessons').select('*', { count: 'exact', head: true }),
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).gte('created_at', sevenDaysAgo),
    supabase.from('users').select('email, full_name, created_at').eq('tenant_id', tenantId).order('created_at', { ascending: false }).limit(5),
    supabase.from('courses').select('id, title').eq('tenant_id', tenantId),
  ])

  const completedResult = await (async () => {
    const ids = (courses ?? []).map((c) => c.id)
    if (ids.length === 0) return 0
    const { data: lessons } = await supabase.from('lessons').select('id').in('course_id', ids)
    const lessonIds = (lessons ?? []).map((l) => l.id)
    if (lessonIds.length === 0) return 0
    const { count } = await supabase.from('user_progress').select('*', { count: 'exact', head: true }).eq('completed', true).in('lesson_id', lessonIds)
    return count ?? 0
  })()

  const courseProgress = await Promise.all(
    (courses ?? []).map(async (course) => {
      const { data: lessons } = await supabase.from('lessons').select('id').eq('course_id', course.id)
      const lessonIds = (lessons ?? []).map((l) => l.id)
      if (lessonIds.length === 0) {
        return { title: course.title, started: 0, completed: 0 }
      }
      const { data: progress } = await supabase.from('user_progress').select('user_id, completed').in('lesson_id', lessonIds)
      const started = new Set((progress ?? []).map((p) => p.user_id)).size
      const completed = (progress ?? []).filter((p) => p.completed).length
      return { title: course.title, started, completed }
    })
  )

  const stats = [
    { label: 'Курсов', value: coursesCount ?? 0, icon: '📚', href: '/admin/courses' },
    { label: 'Пользователей', value: usersCount ?? 0, icon: '👥', href: '/admin/users' },
    { label: 'Уроков', value: lessonsCount ?? 0, icon: '🎬', href: '/admin/courses' },
    { label: 'Завершено уроков', value: completedResult, icon: '✅', href: '/admin/courses' },
    { label: 'Активных за 7 дней', value: active7Count ?? 0, icon: '🔥', href: '/admin/users' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Обзор</h1>
        <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className="bg-white rounded-2xl border p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">{s.icon}</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--color-primary)' }}>{s.value}</div>
            <div className="text-sm text-gray-500 mt-1">{s.label}</div>
          </a>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-semibold mb-4">Последние регистрации</h2>
          {!recentUsers?.length ? (
            <p className="text-sm text-gray-400">Нет регистраций</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2">Email</th>
                  <th className="pb-2">Имя</th>
                  <th className="pb-2">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentUsers.map((u) => (
                  <tr key={u.email}>
                    <td className="py-2 font-medium">{u.email}</td>
                    <td className="py-2 text-gray-500">{u.full_name ?? '—'}</td>
                    <td className="py-2 text-gray-400 text-xs">{new Date(u.created_at).toLocaleDateString('ru-RU')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-semibold mb-4">Прогресс по курсам</h2>
          {!courseProgress.length ? (
            <p className="text-sm text-gray-400">Нет курсов</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-2">Курс</th>
                  <th className="pb-2">Начали</th>
                  <th className="pb-2">Завершено уроков</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {courseProgress.map((cp) => (
                  <tr key={cp.title}>
                    <td className="py-2 font-medium">{cp.title}</td>
                    <td className="py-2">{cp.started}</td>
                    <td className="py-2">{cp.completed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border p-6">
        <h2 className="font-semibold mb-4">Быстрые действия</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/courses/new"
            className="px-4 py-2 rounded-xl text-white text-sm font-medium"
            style={{ background: 'var(--color-primary)' }}
          >
            + Новый курс
          </Link>
        </div>
      </div>
    </div>
  )
}
