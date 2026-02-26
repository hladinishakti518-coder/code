import { createCourse } from '@/app/admin/actions'
import { CourseForm } from '@/components/admin/CourseForm'

export default function NewCoursePage() {
  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Новый курс</h1>
      <CourseForm action={createCourse} />
    </div>
  )
}
