import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { getTenantByDomain } from '@/lib/tenant'
import { grantCourseAccessFromForm } from '@/app/admin/actions'
import Link from 'next/link'
import type { User } from '@/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminUserPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .eq('tenant_id', tenant?.id ?? '')
    .single()

  if (!user) notFound()

  const { data: progress } = await supabase
    .from('user_progress')
    .select('*, lesson:lessons(title, course:courses(title))')
    .eq('user_id', id)

  const { data: courses } = await supabase
    .from('courses')
    .select('id, title')
    .eq('tenant_id', tenant?.id ?? '')
    .order('title')

  type ProgressRow = {
    id: string
    completed: boolean
    lesson: { title: string; course: { title: string } | null } | null
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/users" className="text-sm text-gray-500 hover:text-gray-700">
          ← Пользователи
        </Link>
      </div>

      <h1 className="text-2xl font-bold mb-6">Пользователь</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-semibold mb-4">Профиль</h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-gray-500">Email</dt>
              <dd className="font-medium">{(user as User).email}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Имя</dt>
              <dd className="font-medium">{(user as User).full_name ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Telegram</dt>
              <dd className="font-mono text-xs">{(user as User).telegram_id ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Роль</dt>
              <dd className="font-medium">{(user as User).role}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Дата регистрации</dt>
              <dd>{new Date((user as User).created_at).toLocaleDateString('ru-RU')}</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border p-6">
            <h2 className="font-semibold mb-4">Прогресс</h2>
            {!progress?.length ? (
              <p className="text-sm text-gray-400">Прогресса пока нет</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-2">Курс</th>
                    <th className="pb-2">Урок</th>
                    <th className="pb-2">Статус</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {(progress as ProgressRow[]).map((p) => (
                    <tr key={p.id}>
                      <td className="py-2">{(p.lesson?.course as { title?: string })?.title ?? '—'}</td>
                      <td className="py-2">{p.lesson?.title ?? '—'}</td>
                      <td className="py-2">{p.completed ? '✓ завершён' : '— в процессе'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="bg-white rounded-2xl border p-6">
            <h2 className="font-semibold mb-4">Выдать доступ к курсу</h2>
            <form action={grantCourseAccessFromForm.bind(null, id)} className="flex items-center gap-3">
              <select
                name="courseId"
                required
                className="px-3 py-2 border rounded-xl text-sm flex-1 max-w-xs"
              >
                <option value="">Выберите курс</option>
                {(courses ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-white text-sm font-medium"
                style={{ background: 'var(--color-primary)' }}
              >
                Выдать доступ
              </button>
            </form>
            <p className="text-xs text-gray-500 mt-2">
              Добавит записи в прогресс для всех уроков курса (completed: false)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
