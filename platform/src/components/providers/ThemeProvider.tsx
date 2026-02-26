'use client'

import { useEffect } from 'react'
import { type BrandingJson } from '@/types'

interface ThemeProviderProps {
  branding: BrandingJson
  children: React.ReactNode
}

export function ThemeProvider({ branding, children }: ThemeProviderProps) {
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--color-primary', branding.primaryColor)
    root.style.setProperty('--color-secondary', branding.secondaryColor)
    if (branding.fontFamily) {
      root.style.setProperty('--font-brand', branding.fontFamily)
    }
  }, [branding])

  return <>{children}</>
}
