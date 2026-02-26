import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { LessonForm } from '@/components/admin/LessonForm'
import { updateLesson, deleteLesson } from '@/app/admin/actions'
import type { Timecode } from '@/types'

interface PageProps {
  params: Promise<{ id: string; lessonId: string }>
}

export default async function EditLessonPage({ params }: PageProps) {
  const { id: courseId, lessonId } = await params
  const supabase = await createClient()

  const { data: lesson } = await supabase
    .from('lessons')
    .select('*, timecodes(*)')
    .eq('id', lessonId)
    .single()

  if (!lesson) notFound()

  const timecodes = (lesson.timecodes as Timecode[] ?? [])
    .sort((a, b) => a.time_seconds - b.time_seconds)
    .map((tc) => {
      const m = Math.floor(tc.time_seconds / 60)
      const s = (tc.time_seconds % 60).toString().padStart(2, '0')
      return `${m}:${s} ${tc.label}`
    })
    .join('\n')

  const updateAction = updateLesson.bind(null, lessonId, courseId)
  const deleteAction = deleteLesson.bind(null, lessonId, courseId)

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold truncate max-w-lg">{lesson.title}</h1>
        <form action={deleteAction}>
          <button
            type="submit"
            className="px-3 py-2 rounded-xl border border-red-200 text-red-500 text-sm hover:bg-red-50"
          >
            Удалить
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border p-6">
        <LessonForm action={updateAction} lesson={lesson} timecodesText={timecodes} submitLabel="Сохранить" />
      </div>
    </div>
  )
}
