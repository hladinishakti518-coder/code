import { createLesson } from '@/app/admin/actions'
import { LessonForm } from '@/components/admin/LessonForm'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function NewLessonPage({ params }: PageProps) {
  const { id } = await params
  const action = createLesson.bind(null, id)

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Новый урок</h1>
      <LessonForm action={action} />
    </div>
  )
}
