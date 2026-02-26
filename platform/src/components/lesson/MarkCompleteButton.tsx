'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface MarkCompleteButtonProps {
  lessonId: string
  userId: string
  completed: boolean
}

export function MarkCompleteButton({ lessonId, userId, completed: initialCompleted }: MarkCompleteButtonProps) {
  const [completed, setCompleted] = useState(initialCompleted)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function toggle() {
    setLoading(true)
    const newVal = !completed

    await supabase.from('user_progress').upsert({
      user_id: userId,
      lesson_id: lessonId,
      completed: newVal,
      completed_at: newVal ? new Date().toISOString() : null,
      skill_points: newVal ? 10 : 0,
    }, { onConflict: 'user_id,lesson_id' })

    setCompleted(newVal)
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="w-full py-4 rounded-2xl font-semibold text-sm transition-all disabled:opacity-60"
      style={{
        background: completed ? '#22c55e' : 'var(--color-primary)',
        color: 'white',
      }}
    >
      {loading ? '...' : completed ? '✓ Урок завершён' : 'Отметить как завершённый'}
    </button>
  )
}
