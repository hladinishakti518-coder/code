import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { getTenantByDomain } from '@/lib/tenant'
import { updateUserRole } from '@/app/admin/actions'
import Link from 'next/link'
import type { User } from '@/types'

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  const { data: users } = await supabase
    .from('users')
    .select('*')
    .eq('tenant_id', tenant?.id ?? '')
    .order('created_at', { ascending: false })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Пользователи ({users?.length ?? 0})</h1>

      {!users?.length ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-gray-400">
          <div className="text-4xl mb-3">👥</div>
          <p>Пользователей пока нет</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Email</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Имя</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Telegram</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Роль</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600">Дата</th>
                <th className="text-left px-5 py-3 font-medium text-gray-600"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(users as User[]).map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium">{u.email}</td>
                  <td className="px-5 py-3 text-gray-500">{u.full_name ?? '—'}</td>
                  <td className="px-5 py-3 text-gray-400 font-mono text-xs">{u.telegram_id ?? '—'}</td>
                  <td className="px-5 py-3">
                    <form action={async (fd) => {
                      'use server'
                      await updateUserRole(u.id, fd.get('role') as string)
                    }}>
                      <select
                        name="role"
                        defaultValue={u.role}
                        onChange={(e) => e.currentTarget.form?.requestSubmit()}
                        className="text-xs border rounded-lg px-2 py-1 bg-white focus:outline-none"
                      >
                        <option value="student">student</option>
                        <option value="teacher">teacher</option>
                        <option value="admin">admin</option>
                      </select>
                      <button type="submit" className="ml-2 text-xs text-gray-400 hover:text-gray-600 underline">
                        ок
                      </button>
                    </form>
                  </td>
                  <td className="px-5 py-3 text-gray-400 text-xs">
                    {new Date(u.created_at).toLocaleDateString('ru-RU')}
                  </td>
                  <td className="px-5 py-3">
                    <Link href={`/admin/users/${u.id}`} className="text-sm text-gray-500 hover:text-gray-700">
                      Подробнее →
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
