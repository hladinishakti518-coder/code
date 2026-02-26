import { notFound, redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getTenantByDomain } from '@/lib/tenant'
import Link from 'next/link'
import type { Lesson } from '@/types'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  const { data: course } = await supabase
    .from('courses')
    .select('*')
    .eq('slug', slug)
    .eq('tenant_id', tenant?.id ?? '')
    .single()

  if (!course) notFound()

  const { data: lessons } = await supabase
    .from('lessons')
    .select('id, title, order_index, video_duration, summary')
    .eq('course_id', course.id)
    .order('order_index')

  // Прогресс текущего пользователя
  const { data: progress } = await supabase
    .from('user_progress')
    .select('lesson_id, completed')
    .eq('user_id', user.id)

  const completedIds = new Set((progress ?? []).filter((p) => p.completed).map((p) => p.lesson_id))

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center gap-4">
        <Link href="/courses" className="text-gray-400 hover:text-gray-600 text-sm">← Все курсы</Link>
        <span className="text-gray-300">|</span>
        <span className="font-semibold text-sm truncate">{course.title}</span>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        {/* Обложка */}
        {course.cover_url && (
          <div className="aspect-video rounded-2xl overflow-hidden mb-8">
            <img src={course.cover_url} alt={course.title} className="w-full h-full object-cover" />
          </div>
        )}

        <h1 className="text-3xl font-bold mb-3">{course.title}</h1>
        {course.description && (
          <p className="text-gray-600 mb-8">{course.description}</p>
        )}

        {/* Список уроков */}
        <div>
          <h2 className="text-lg font-semibold mb-4">
            Уроки ({lessons?.length ?? 0})
          </h2>

          <div className="space-y-2">
            {(lessons as Lesson[] ?? []).map((lesson, i) => {
              const done = completedIds.has(lesson.id)
              return (
                <Link
                  key={lesson.id}
                  href={`/lessons/${lesson.id}`}
                  className="flex items-center gap-4 bg-white rounded-xl border px-4 py-3 hover:shadow-sm transition-shadow group"
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{
                      background: done ? '#22c55e' : 'var(--color-primary)',
                      color: 'white',
                    }}
                  >
                    {done ? '✓' : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{lesson.title}</p>
                    {lesson.video_duration && (
                      <p className="text-xs text-gray-400">
                        {Math.floor(lesson.video_duration / 60)} мин
                      </p>
                    )}
                  </div>
                  <span className="text-gray-300 group-hover:text-gray-500">›</span>
                </Link>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
