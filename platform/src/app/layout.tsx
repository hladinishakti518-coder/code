import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import { headers } from 'next/headers'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { TelegramProvider } from '@/components/tma/TelegramProvider'
import { ServiceWorkerRegistrar } from '@/components/tma/ServiceWorkerRegistrar'
import { getTenantByDomain } from '@/lib/tenant'
import './globals.css'

const geist = Geist({ variable: '--font-geist', subsets: ['latin', 'cyrillic'] })

export const viewport: Viewport = {
  themeColor: '#6366f1',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'LMS Platform',
  description: 'Образовательная платформа',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'LMS',
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)
  const branding = tenant?.branding_json ?? {
    primaryColor: '#6366f1',
    secondaryColor: '#818cf8',
    logoUrl: '/logo.svg',
  }

  return (
    <html lang="ru">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className={`${geist.variable} antialiased bg-white text-gray-900`}>
        <TelegramProvider>
          <ThemeProvider branding={branding}>
            {children}
          </ThemeProvider>
        </TelegramProvider>
        <ServiceWorkerRegistrar />
      </body>
    </html>
  )
}
