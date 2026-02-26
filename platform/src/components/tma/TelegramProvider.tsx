'use client'

import { useEffect, useState, createContext, useContext } from 'react'
import type { LaunchParams } from '@telegram-apps/sdk-react'

interface TelegramContextValue {
  isTMA: boolean
  user: LaunchParams['tgWebAppData'] extends { user?: infer U } ? U : null
  platform: string
}

const TelegramContext = createContext<TelegramContextValue>({
  isTMA: false,
  user: null,
  platform: 'web',
})

export function useTelegram() {
  return useContext(TelegramContext)
}

export function TelegramProvider({ children }: { children: React.ReactNode }) {
  const [value, setValue] = useState<TelegramContextValue>({
    isTMA: false,
    user: null,
    platform: 'web',
  })

  useEffect(() => {
    // Динамический импорт — SDK работает только в браузере
    import('@telegram-apps/sdk-react').then(({ retrieveLaunchParams }) => {
      try {
        const lp = retrieveLaunchParams()
        setValue({
          isTMA: true,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          user: (lp.tgWebAppData as any)?.user ?? null,
          platform: lp.tgWebAppPlatform ?? 'unknown',
        })
      } catch {
        // Не TMA — обычный браузер
      }
    }).catch(() => { /* ignore */ })
  }, [])

  return (
    <TelegramContext.Provider value={value}>
      {children}
    </TelegramContext.Provider>
  )
}
