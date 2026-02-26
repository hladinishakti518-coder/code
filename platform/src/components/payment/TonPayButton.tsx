'use client'

import { useEffect, useState } from 'react'

interface TonPayButtonProps {
  courseId: string
  priceRub: number | null
  priceTon: number
  onSuccess?: () => void
}

export function TonPayButton({ courseId, priceRub, priceTon, onSuccess }: TonPayButtonProps) {
  const [tonConnectUI, setTonConnectUI] = useState<import('@tonconnect/ui-react').TonConnectUI | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Динамический импорт — TON Connect только в браузере
    import('@tonconnect/ui-react').then(({ TonConnectUI }) => {
      const ui = new TonConnectUI({
        manifestUrl: `${window.location.origin}/tonconnect-manifest.json`,
      })
      setTonConnectUI(ui)
    }).catch(console.error)
  }, [])

  async function handleTonPay() {
    if (!tonConnectUI) return
    setLoading(true)
    setError(null)

    try {
      const wallet = tonConnectUI.wallet
      if (!wallet) {
        await tonConnectUI.openModal()
        setLoading(false)
        return
      }

      // 1 TON = 1_000_000_000 nanotons
      const nanotons = Math.floor(priceTon * 1_000_000_000).toString()

      await tonConnectUI.sendTransaction({
        validUntil: Math.floor(Date.now() / 1000) + 600, // 10 минут
        messages: [
          {
            address: process.env.NEXT_PUBLIC_TON_RECEIVER_ADDRESS ?? '',
            amount: nanotons,
            payload: btoa(`course:${courseId}`), // base64 комментарий
          },
        ],
      })

      onSuccess?.()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка платежа')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      {/* TON оплата */}
      <button
        onClick={handleTonPay}
        disabled={loading || !tonConnectUI}
        className="w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
        style={{ background: '#0098EA', color: 'white' }}
      >
        {loading ? 'Обработка...' : (
          <>
            <span>💎</span>
            <span>Оплатить {priceTon} TON</span>
          </>
        )}
      </button>

      {/* Карта (если есть цена в рублях) */}
      {priceRub && (
        <button
          className="w-full py-3 rounded-xl font-semibold text-sm border"
          style={{ borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
        >
          Оплатить {priceRub.toLocaleString('ru-RU')} ₽ картой
        </button>
      )}

      {error && <p className="text-red-500 text-xs text-center">{error}</p>}
    </div>
  )
}
