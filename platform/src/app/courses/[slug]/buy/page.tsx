import { notFound, redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getTenantByDomain } from '@/lib/tenant'
import { TonPayButton } from '@/components/payment/TonPayButton'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function BuyPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  const { data: course } = await supabase
    .from('courses')
    .select('*')
    .eq('slug', slug)
    .eq('tenant_id', tenant?.id ?? '')
    .single()

  if (!course) notFound()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4">
        <Link href={`/courses/${slug}`} className="text-gray-400 hover:text-gray-600 text-sm">
          ← {course.title}
        </Link>
      </header>

      <main className="max-w-md mx-auto px-6 py-12">
        <div className="bg-white rounded-2xl border p-8 space-y-6">
          <div className="text-center">
            <h1 className="text-xl font-bold mb-1">{course.title}</h1>
            <p className="text-gray-500 text-sm">Выберите способ оплаты</p>
          </div>

          <TonPayButton
            courseId={course.id}
            priceRub={course.price_rub}
            priceTon={Number(course.price_ton)}
          />

          <p className="text-center text-xs text-gray-400">
            После оплаты вы получите доступ ко всем урокам курса
          </p>
        </div>
      </main>
    </div>
  )
}
