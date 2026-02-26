import { type Tenant } from '@/types'

// In-memory кеш: домен → { tenant, cachedAt }
// Избегаем запроса к БД на каждый HTTP-запрос (middleware вызывается очень часто)
const cache = new Map<string, { tenant: Tenant | null; cachedAt: number }>()
const CACHE_TTL_MS = 5 * 60 * 1000 // 5 минут

export function getDomainFromRequest(hostname: string): string {
  return hostname.replace(/:\d+$/, '').replace(/^www\./, '')
}

export async function getTenantByDomain(domain: string): Promise<Tenant | null> {
  const normalized = domain.replace(/:\d+$/, '').replace(/^www\./, '')

  // Проверяем кеш
  const cached = cache.get(normalized)
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return cached.tenant
  }

  // Запрос к Supabase REST API (tenants — публичная таблица, RLS: select true)
  try {
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/tenants?domain=eq.${encodeURIComponent(normalized)}&limit=1`
    const res = await fetch(url, {
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!}`,
      },
      // В middleware Next.js кешировать нельзя — отключаем
      cache: 'no-store',
    })

    if (res.ok) {
      const rows: Tenant[] = await res.json()
      const tenant = rows[0] ?? null

      // Если домен не найден — пробуем localhost как fallback
      if (!tenant && normalized !== 'localhost') {
        const fallback = await getTenantByDomain('localhost')
        cache.set(normalized, { tenant: fallback, cachedAt: Date.now() })
        return fallback
      }

      cache.set(normalized, { tenant, cachedAt: Date.now() })
      return tenant
    }
  } catch (e) {
    console.error('[tenant] fetch error:', e)
  }

  // Жёсткий fallback если Supabase недоступен
  cache.set(normalized, { tenant: null, cachedAt: Date.now() })
  return null
}
