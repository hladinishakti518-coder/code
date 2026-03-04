'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/admin', label: 'Обзор', icon: '📊' },
  { href: '/admin/courses', label: 'Курсы', icon: '📚' },
  { href: '/admin/users', label: 'Пользователи', icon: '👥' },
  { href: '/admin/settings', label: 'Настройки', icon: '⚙️' },
]

export function AdminNav() {
  const pathname = usePathname()

  return (
    <>
      {navItems.map(({ href, label, icon }) => {
        const isActive =
          href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
              isActive
                ? 'bg-gray-100 text-gray-900 font-medium'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </Link>
        )
      })}
    </>
  )
}
