interface LessonFormProps {
  action: (formData: FormData) => Promise<void>
  lesson?: {
    title: string
    video_url: string | null
    video_duration: number | null
    transcript: string | null
    summary: string | null
  }
  timecodesText?: string
  submitLabel?: string
}

export function LessonForm({ action, lesson, timecodesText, submitLabel = 'Создать урок' }: LessonFormProps) {
  return (
    <form action={action} className="space-y-4">
      <Field label="Название урока" name="title" required defaultValue={lesson?.title} />

      <Field
        label="URL видео"
        name="video_url"
        type="url"
        defaultValue={lesson?.video_url ?? ''}
        placeholder="https://videodelivery.net/... или прямая ссылка .mp4"
        hint="Cloudflare Stream или прямая ссылка на видеофайл"
      />

      <Field
        label="Длительность, сек"
        name="video_duration"
        type="number"
        defaultValue={lesson?.video_duration?.toString()}
        placeholder="3600"
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Краткое содержание</label>
        <textarea
          name="summary"
          rows={3}
          defaultValue={lesson?.summary ?? ''}
          placeholder="Что студент узнает из этого урока..."
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Тайм-коды
          <span className="ml-1 font-normal text-gray-400">(по одному на строку)</span>
        </label>
        <textarea
          name="timecodes"
          rows={5}
          defaultValue={timecodesText ?? ''}
          placeholder={"0:00 Введение\n1:30 Анатомия тазового дна\n5:45 Первое упражнение"}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 resize-none"
        />
        <p className="text-xs text-gray-400 mt-1">Формат: <code>м:сс Описание</code></p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Транскрипт
          <span className="ml-1 font-normal text-gray-400">(используется AI-тьютором)</span>
        </label>
        <textarea
          name="transcript"
          rows={8}
          defaultValue={lesson?.transcript ?? ''}
          placeholder="Полный текст урока..."
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 resize-none"
        />
      </div>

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
