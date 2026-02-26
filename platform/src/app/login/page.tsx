import { headers } from 'next/headers'
import { getTenantByDomain } from '@/lib/tenant'
import { LoginForm } from '@/components/auth/LoginForm'

export default async function LoginPage() {
  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>
            {tenant?.name ?? 'LMS Platform'}
          </h1>
          <p className="text-gray-500 mt-1">Войдите в личный кабинет</p>
        </div>
        <LoginForm />
      </div>
    </main>
  )
}
