import { NextResponse, NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { getDomainFromRequest, getTenantByDomain } from '@/lib/tenant'

export async function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') ?? 'localhost'
  const domain = getDomainFromRequest(hostname)
  const tenant = getTenantByDomain(domain)

  // Обновляем сессию Supabase и получаем ответ
  const response = await updateSession(request)

  // Прокидываем tenant-данные в заголовки ответа
  // (читаются в Server Components через headers())
  response.headers.set('x-tenant-id', tenant?.id ?? '')
  response.headers.set('x-tenant-domain', domain)

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
