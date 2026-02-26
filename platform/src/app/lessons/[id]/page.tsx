import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { VideoPlayer } from '@/components/lesson/VideoPlayer'
import { TranscriptSearch } from '@/components/lesson/TranscriptSearch'
import { MarkCompleteButton } from '@/components/lesson/MarkCompleteButton'
import { AiChat } from '@/components/chat/AiChat'
import Link from 'next/link'
import type { Timecode } from '@/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function LessonPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: lesson } = await supabase
    .from('lessons')
    .select('*, course:courses(id, title, slug, tenant_id)')
    .eq('id', id)
    .single()

  if (!lesson) notFound()

  const { data: timecodes } = await supabase
    .from('timecodes')
    .select('*')
    .eq('lesson_id', id)
    .order('time_seconds')

  const { data: progress } = await supabase
    .from('user_progress')
    .select('completed, skill_points')
    .eq('user_id', user.id)
    .eq('lesson_id', id)
    .single()

  const course = lesson.course as { id: string; title: string; slug: string } | null

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-3">
        <Link href={`/courses/${course?.slug ?? ''}`} className="text-gray-400 hover:text-gray-600 text-sm">
          ← {course?.title ?? 'Курс'}
        </Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <h1 className="text-2xl font-bold">{lesson.title}</h1>

        {/* Видеоплеер */}
        {lesson.video_url && (
          <VideoPlayer
            videoUrl={lesson.video_url}
            timecodes={(timecodes as Timecode[]) ?? []}
          />
        )}

        {/* Тайм-коды */}
        {timecodes && timecodes.length > 0 && (
          <div>
            <h2 className="text-base font-semibold mb-3">Содержание урока</h2>
            <div className="space-y-1">
              {(timecodes as Timecode[]).map((tc) => (
                <TimecodeItem key={tc.id} timecode={tc} />
              ))}
            </div>
          </div>
        )}

        {/* Краткое содержание */}
        {lesson.summary && (
          <div className="bg-white rounded-2xl border p-6">
            <h2 className="text-base font-semibold mb-3">Краткое содержание</h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{lesson.summary}</p>
          </div>
        )}

        {/* Поиск по транскрипту */}
        {lesson.transcript && (
          <TranscriptSearch transcript={lesson.transcript} />
        )}

        {/* Отметить урок завершённым */}
        <MarkCompleteButton
          lessonId={id}
          userId={user.id}
          completed={progress?.completed ?? false}
        />
      </main>

      {/* AI-тьютор (плавающий чат) */}
      <AiChat lessonId={id} />
    </div>
  )
}

function TimecodeItem({ timecode }: { timecode: Timecode }) {
  const min = Math.floor(timecode.time_seconds / 60)
  const sec = timecode.time_seconds % 60
  const label = `${min}:${sec.toString().padStart(2, '0')}`

  return (
    <div
      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 cursor-pointer text-sm group"
      data-time={timecode.time_seconds}
    >
      <span
        className="font-mono text-xs px-2 py-0.5 rounded"
        style={{ background: 'var(--color-primary)', color: 'white' }}
      >
        {label}
      </span>
      <span className="text-gray-700 group-hover:text-gray-900">{timecode.label}</span>
    </div>
  )
}
