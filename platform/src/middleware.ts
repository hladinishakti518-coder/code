import { NextResponse, NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { getDomainFromRequest, getTenantByDomain } from '@/lib/tenant'

const PROTECTED = ['/dashboard', '/courses', '/lessons']
const AUTH_ONLY = ['/login']

export async function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') ?? 'localhost'
  const domain = getDomainFromRequest(hostname)
  const tenant = await getTenantByDomain(domain)
  const { pathname } = request.nextUrl

  let response = NextResponse.next({ request })

  // Supabase session refresh
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Защищённые роуты → редирект на /login
  if (!user && PROTECTED.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Залогиненным не нужен /login
  if (user && AUTH_ONLY.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Прокидываем tenant в заголовки
  response.headers.set('x-tenant-id', tenant?.id ?? '')
  response.headers.set('x-tenant-domain', domain)

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
