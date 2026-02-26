import Link from 'next/link'
import type { Course } from '@/types'

interface CourseCardProps {
  course: Course
}

export function CourseCard({ course }: CourseCardProps) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="bg-white rounded-2xl border overflow-hidden hover:shadow-md transition-shadow group"
    >
      {course.cover_url ? (
        <div className="aspect-video overflow-hidden">
          <img
            src={course.cover_url}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      ) : (
        <div
          className="aspect-video flex items-center justify-center text-white text-4xl"
          style={{ background: 'var(--color-primary)' }}
        >
          📚
        </div>
      )}

      <div className="p-5">
        <h2 className="font-semibold text-gray-900 mb-1 line-clamp-2">{course.title}</h2>
        {course.description && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{course.description}</p>
        )}
        <div className="flex items-center justify-between">
          {course.price_rub ? (
            <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
              {course.price_rub.toLocaleString('ru-RU')} ₽
            </span>
          ) : (
            <span className="text-sm font-bold text-green-600">Бесплатно</span>
          )}
          {course.price_ton > 0 && (
            <span className="text-xs text-gray-400">{course.price_ton} TON</span>
          )}
        </div>
      </div>
    </Link>
  )
}
