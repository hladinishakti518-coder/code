import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CourseForm } from '@/components/admin/CourseForm'
import { updateCourse, deleteCourse, moveLessonUp, moveLessonDown } from '@/app/admin/actions'
import Link from 'next/link'
import type { Course, Lesson } from '@/types'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditCoursePage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: course } = await supabase.from('courses').select('*').eq('id', id).single()
  if (!course) notFound()

  const { data: lessons } = await supabase
    .from('lessons')
    .select('id, title, order_index, video_duration')
    .eq('course_id', id)
    .order('order_index')

  const updateWithId = updateCourse.bind(null, id)
  const deleteWithId = deleteCourse.bind(null, id)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold truncate max-w-lg">{(course as Course).title}</h1>
        <div className="flex gap-3">
          <Link
            href={`/courses/${(course as Course).slug}`}
            target="_blank"
            className="px-3 py-2 rounded-xl border text-sm text-gray-600 hover:bg-gray-50"
          >
            Просмотр ↗
          </Link>
          <form action={deleteWithId}>
            <button
              type="submit"
              className="px-3 py-2 rounded-xl border border-red-200 text-red-500 text-sm hover:bg-red-50"
              onClick={(e) => { if (!confirm('Удалить курс?')) e.preventDefault() }}
            >
              Удалить
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Форма курса */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border p-6">
            <h2 className="font-semibold mb-4">Данные курса</h2>
            <CourseForm action={updateWithId} course={course as Course} submitLabel="Сохранить" />
          </div>
        </div>

        {/* Уроки */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Уроки ({lessons?.length ?? 0})</h2>
              <Link
                href={`/admin/courses/${id}/lessons/new`}
                className="text-xs px-3 py-1.5 rounded-lg text-white font-medium"
                style={{ background: 'var(--color-primary)' }}
              >
                + Урок
              </Link>
            </div>

            {!lessons?.length ? (
              <p className="text-sm text-gray-400 text-center py-6">Уроков пока нет</p>
            ) : (
              <div className="space-y-2">
                {(lessons as Lesson[]).map((lesson, i) => (
                  <div
                    key={lesson.id}
                    className="flex items-center gap-2 p-3 rounded-xl hover:bg-gray-50 group"
                  >
                    <div className="flex flex-col gap-0.5 flex-shrink-0">
                      {i > 0 && (
                        <form action={moveLessonUp.bind(null, lesson.id, id)}>
                          <button type="submit" className="p-0.5 text-gray-400 hover:text-gray-600 text-xs" title="Вверх">
                            ↑
                          </button>
                        </form>
                      )}
                      {i < (lessons?.length ?? 0) - 1 && (
                        <form action={moveLessonDown.bind(null, lesson.id, id)}>
                          <button type="submit" className="p-0.5 text-gray-400 hover:text-gray-600 text-xs" title="Вниз">
                            ↓
                          </button>
                        </form>
                      )}
                    </div>
                    <Link
                      href={`/admin/courses/${id}/lessons/${lesson.id}`}
                      className="flex items-center gap-3 flex-1 min-w-0"
                    >
                      <span className="w-6 h-6 rounded-full bg-gray-100 text-xs flex items-center justify-center font-medium text-gray-500 flex-shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-sm text-gray-800 flex-1 truncate">{lesson.title}</span>
                      {lesson.video_duration && (
                        <span className="text-xs text-gray-400 flex-shrink-0">
                          {Math.floor(lesson.video_duration / 60)} мин
                        </span>
                      )}
                      <span className="text-gray-300 group-hover:text-gray-500 text-xs">›</span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
