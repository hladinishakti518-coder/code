import { type Tenant } from '@/types'

// Заглушки тенантов для разработки (заменяются запросом к Supabase в проде)
const MOCK_TENANTS: Record<string, Tenant> = {
  localhost: {
    id: '00000000-0000-0000-0000-000000000001',
    domain: 'localhost',
    name: 'Dev School',
    branding_json: {
      primaryColor: '#6366f1',
      secondaryColor: '#818cf8',
      logoUrl: '/logo-dev.svg',
    },
    ai_system_prompt: 'Ты дружелюбный методист онлайн-школы.',
    created_at: new Date().toISOString(),
  },
  'tazovoe.ru': {
    id: '00000000-0000-0000-0000-000000000002',
    domain: 'tazovoe.ru',
    name: 'Тазовое дно',
    branding_json: {
      primaryColor: '#d4a574',
      secondaryColor: '#c4956a',
      logoUrl: '/logo-tazovoe.svg',
    },
    ai_system_prompt:
      'Ты методист по женскому здоровью. Отвечай с заботой и по делу. Опирайся только на материалы курса.',
    created_at: new Date().toISOString(),
  },
}

export function getTenantByDomain(domain: string): Tenant | null {
  // Нормализуем: убираем порт и www
  const normalized = domain.replace(/:\d+$/, '').replace(/^www\./, '')
  return MOCK_TENANTS[normalized] ?? MOCK_TENANTS['localhost'] ?? null
}

export function getDomainFromRequest(hostname: string): string {
  return hostname.replace(/:\d+$/, '').replace(/^www\./, '')
}
