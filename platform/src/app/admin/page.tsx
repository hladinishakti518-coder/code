import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { getTenantByDomain } from '@/lib/tenant'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  const [{ count: coursesCount }, { count: usersCount }, { count: lessonsCount }] =
    await Promise.all([
      supabase.from('courses').select('*', { count: 'exact', head: true }).eq('tenant_id', tenant?.id ?? ''),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('tenant_id', tenant?.id ?? ''),
      supabase.from('lessons').select('*', { count: 'exact', head: true }),
    ])

  const stats = [
    { label: 'Курсов', value: coursesCount ?? 0, icon: '📚', href: '/admin/courses' },
    { label: 'Пользователей', value: usersCount ?? 0, icon: '👥', href: '/admin/users' },
    { label: 'Уроков', value: lessonsCount ?? 0, icon: '🎬', href: '/admin/courses' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Обзор</h1>
        <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className="bg-white rounded-2xl border p-6 hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">{s.icon}</div>
            <div className="text-3xl font-bold" style={{ color: 'var(--color-primary)' }}>{s.value}</div>
            <div className="text-sm text-gray-500 mt-1">{s.label}</div>
          </a>
        ))}
      </div>

      <div className="bg-white rounded-2xl border p-6">
        <h2 className="font-semibold mb-4">Быстрые действия</h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/admin/courses/new"
            className="px-4 py-2 rounded-xl text-white text-sm font-medium"
            style={{ background: 'var(--color-primary)' }}
          >
            + Новый курс
          </a>
        </div>
      </div>
    </div>
  )
}
