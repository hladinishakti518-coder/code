import type { Course } from '@/types'

interface CourseFormProps {
  action: (formData: FormData) => Promise<void>
  course?: Course
  submitLabel?: string
}

export function CourseForm({ action, course, submitLabel = 'Создать курс' }: CourseFormProps) {
  return (
    <form action={action} className="space-y-4">
      <Field label="Название курса" name="title" required defaultValue={course?.title} />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Описание</label>
        <textarea
          name="description"
          rows={3}
          defaultValue={course?.description ?? ''}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 resize-none"
        />
      </div>

      <Field
        label="Slug (для URL)"
        name="slug"
        required
        defaultValue={course?.slug}
        placeholder="tazovoe-dno"
        hint="Только латиница, цифры и дефисы"
      />

      <div className="grid grid-cols-2 gap-3">
        <Field label="Цена, ₽" name="price_rub" type="number" defaultValue={course?.price_rub?.toString()} placeholder="0" />
        <Field label="Цена, TON" name="price_ton" type="number" defaultValue={course?.price_ton?.toString() ?? '0'} placeholder="0" />
      </div>

      <Field label="URL обложки" name="cover_url" type="url" defaultValue={course?.cover_url ?? ''} placeholder="https://..." />

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={course?.is_published ?? false}
          className="w-4 h-4 rounded"
        />
        <span className="text-sm text-gray-700">Опубликовать курс</span>
      </label>

      <button
        type="submit"
        className="w-full py-3 rounded-xl text-white font-medium text-sm"
        style={{ background: 'var(--color-primary)' }}
      >
        {submitLabel}
      </button>
    </form>
  )
}

function Field({
  label, name, required, defaultValue, type = 'text', placeholder, hint,
}: {
  label: string
  name: string
  required?: boolean
  defaultValue?: string
  type?: string
  placeholder?: string
  hint?: string
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2"
      />
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  )
}
