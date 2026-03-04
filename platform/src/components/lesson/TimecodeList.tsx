'use client'

import type { Timecode } from '@/types'

interface TimecodeListProps {
  timecodes: Timecode[]
}

export function TimecodeList({ timecodes }: TimecodeListProps) {
  function seekTo(seconds: number) {
    const fn = (window as Window & { videoSeekTo?: (s: number) => void }).videoSeekTo
    fn?.(seconds)
  }

  return (
    <div className="space-y-1">
      {timecodes.map((tc) => {
        const min = Math.floor(tc.time_seconds / 60)
        const sec = tc.time_seconds % 60
        const label = `${min}:${sec.toString().padStart(2, '0')}`

        return (
          <div
            key={tc.id}
            onClick={() => seekTo(tc.time_seconds)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 cursor-pointer text-sm group"
            data-time={tc.time_seconds}
          >
            <span
              className="font-mono text-xs px-2 py-0.5 rounded shrink-0"
              style={{ background: 'var(--color-primary)', color: 'white' }}
            >
              {label}
            </span>
            <span className="text-gray-700 group-hover:text-gray-900">{tc.label}</span>
          </div>
        )
      })}
    </div>
  )
}
