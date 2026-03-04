import { headers } from 'next/headers'
import { getTenantByDomain } from '@/lib/tenant'
import { updateTenantSettings } from '@/app/admin/actions'

export default async function AdminSettingsPage() {
  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  if (!tenant) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-2xl border p-6 text-center text-gray-500">
          Тенант не найден
        </div>
      </div>
    )
  }

  const branding = tenant.branding_json ?? {}
  const primaryColor = (branding as { primaryColor?: string }).primaryColor ?? '#6366f1'
  const secondaryColor = (branding as { secondaryColor?: string }).secondaryColor ?? '#818cf8'
  const logoUrl = (branding as { logoUrl?: string }).logoUrl ?? ''

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Настройки школы</h1>

      <form action={updateTenantSettings} className="bg-white rounded-2xl border p-6 max-w-xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Название школы</label>
          <input
            type="text"
            name="name"
            defaultValue={tenant.name}
            className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Основной цвет</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              name="primaryColor"
              defaultValue={primaryColor}
              className="w-12 h-10 rounded border cursor-pointer"
            />
            <input
              type="text"
              defaultValue={primaryColor}
              readOnly
              className="text-xs text-gray-500 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Дополнительный цвет</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              name="secondaryColor"
              defaultValue={secondaryColor}
              className="w-12 h-10 rounded border cursor-pointer"
            />
            <input
              type="text"
              defaultValue={secondaryColor}
              readOnly
              className="text-xs text-gray-500 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">URL логотипа</label>
          <input
            type="url"
            name="logoUrl"
            defaultValue={logoUrl}
            placeholder="https://..."
            className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Системный промпт AI-тьютора</label>
          <textarea
            name="ai_system_prompt"
            rows={6}
            defaultValue={tenant.ai_system_prompt}
            placeholder="Ты методист онлайн-школы..."
            className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] resize-y"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-xl text-white text-sm font-medium"
          style={{ background: 'var(--color-primary)' }}
        >
          Сохранить
        </button>
      </form>
    </div>
  )
}
