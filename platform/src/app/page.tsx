import { headers } from 'next/headers'
import { getTenantByDomain } from '@/lib/tenant'
import Link from 'next/link'

export default async function HomePage() {
  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 p-8">
      <div className="text-center max-w-lg">
        <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-primary)' }}>
          {tenant?.name ?? 'LMS Platform'}
        </h1>
        <p className="text-gray-500 text-lg">Образовательная платформа</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          href="/login"
          className="px-6 py-3 rounded-xl text-white font-medium text-center"
          style={{ background: 'var(--color-primary)' }}
        >
          Войти
        </Link>
        <Link
          href="/courses"
          className="px-6 py-3 rounded-xl border font-medium text-center"
          style={{ borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
        >
          Все курсы
        </Link>
      </div>

      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 bg-gray-900 text-white text-xs px-3 py-2 rounded-lg opacity-70">
          tenant: {tenant?.id ?? 'none'} · {domain}
        </div>
      )}
    </main>
  )
}
