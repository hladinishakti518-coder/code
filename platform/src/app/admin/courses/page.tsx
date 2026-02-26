import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { getTenantByDomain } from '@/lib/tenant'
import Link from 'next/link'
import type { Course } from '@/types'

export default async function AdminCoursesPage() {
  const supabase = await createClient()
  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  const { data: courses } = await supabase
    .from('courses')
    .select('*')
    .eq('tenant_id', tenant?.id ?? '')
    .order('created_at', { ascending: false })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Курсы</h1>
        <Link
          href="/admin/courses/new"
          className="px-4 py-2 rounded-xl text-white text-sm font-medium"
          style={{ background: 'var(--color-primary)' }}
        >
          + Новый курс
        </Link>
      </div>

      {!courses?.length ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-gray-400">
          <div className="text-4xl mb-3">📭</div>
          <p className="mb-4">Курсов ещё нет</p>
          <Link
            href="/admin/courses/new"
            className="px-4 py-2 rounded-xl text-white text-sm font-medium inline-block"
            style={{ background: 'var(--color-primary)' }}
          >
            Создать первый курс
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Название</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Slug</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Цена</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Статус</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {(courses as Course[]).map((course) => (
                <tr key={course.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium">{course.title}</td>
                  <td className="px-5 py-3 text-gray-400 font-mono text-xs">{course.slug}</td>
                  <td className="px-5 py-3 text-gray-600">
                    {course.price_rub ? `${course.price_rub.toLocaleString('ru-RU')} ₽` : '—'}
                    {course.price_ton > 0 && <span className="ml-2 text-xs text-gray-400">{course.price_ton} TON</span>}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      course.is_published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {course.is_published ? 'Опубликован' : 'Черновик'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/courses/${course.id}`}
                      className="text-xs font-medium hover:underline"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      Редактировать →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
