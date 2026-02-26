import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { headers } from 'next/headers'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { getTenantByDomain } from '@/lib/tenant'
import './globals.css'

const geist = Geist({ variable: '--font-geist', subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: 'LMS Platform',
  description: 'Образовательная платформа',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = getTenantByDomain(domain)
  const branding = tenant?.branding_json ?? {
    primaryColor: '#6366f1',
    secondaryColor: '#818cf8',
    logoUrl: '/logo.svg',
  }

  return (
    <html lang="ru">
      <body className={`${geist.variable} antialiased bg-white text-gray-900`}>
        <ThemeProvider branding={branding}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
