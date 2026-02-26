'use client'

import { useState, useMemo } from 'react'

interface TranscriptSearchProps {
  transcript: string
}

export function TranscriptSearch({ transcript }: TranscriptSearchProps) {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)

  const highlighted = useMemo(() => {
    if (!query.trim()) return null
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`(${escaped})`, 'gi')
    return transcript.replace(regex, '<mark class="bg-yellow-200 rounded">$1</mark>')
  }, [query, transcript])

  return (
    <div className="bg-white rounded-2xl border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold">Транскрипт</h2>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-sm text-gray-400 hover:text-gray-600"
        >
          {expanded ? 'Свернуть' : 'Развернуть'}
        </button>
      </div>

      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          if (e.target.value) setExpanded(true)
        }}
        placeholder="Поиск по тексту..."
        className="w-full px-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 mb-4"
        style={{ '--tw-ring-color': 'var(--color-primary)' } as React.CSSProperties}
      />

      {(expanded || query) && (
        <div
          className="text-sm text-gray-700 leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: highlighted ?? transcript }}
        />
      )}
    </div>
  )
}
