import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Загружаем профиль из нашей таблицы users
  const { data: profile } = await supabase
    .from('users')
    .select('*, tenant:tenants(name)')
    .eq('id', user.id)
    .single()

  // Загружаем прогресс
  const { data: progress } = await supabase
    .from('user_progress')
    .select('*, lesson:lessons(title, course:courses(title))')
    .eq('user_id', user.id)
    .eq('completed', true)
    .order('completed_at', { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>
          {(profile?.tenant as { name?: string } | null)?.name ?? 'LMS Platform'}
        </span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{user.email}</span>
          <form action="/auth/signout" method="POST">
            <button className="text-sm text-gray-400 hover:text-gray-600">Выйти</button>
          </form>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        {/* Приветствие */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Привет, {profile?.full_name ?? user.email?.split('@')[0]}!
          </h1>
          <p className="text-gray-500 mt-1">
            Роль: <span className="capitalize">{profile?.role ?? 'student'}</span>
          </p>
        </div>

        {/* Быстрые ссылки */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/courses"
            className="bg-white rounded-2xl border p-6 hover:shadow-md transition-shadow group"
          >
            <div className="text-3xl mb-3">📚</div>
            <h2 className="font-semibold text-gray-900 group-hover:text-primary">Все курсы</h2>
            <p className="text-sm text-gray-500 mt-1">Смотреть доступные курсы</p>
          </Link>

          <div className="bg-white rounded-2xl border p-6">
            <div className="text-3xl mb-3">🏆</div>
            <h2 className="font-semibold text-gray-900">Мой прогресс</h2>
            <p className="text-sm text-gray-500 mt-1">
              Завершено уроков: {progress?.length ?? 0}
            </p>
          </div>
        </div>

        {/* Недавняя активность */}
        {progress && progress.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Недавно завершённые уроки</h2>
            <div className="space-y-2">
              {progress.map((p) => {
                const lesson = p.lesson as { title?: string; course?: { title?: string } } | null
                return (
                  <div key={p.id} className="bg-white rounded-xl border px-4 py-3 flex items-center gap-3">
                    <span className="text-green-500 text-lg">✓</span>
                    <div>
                      <p className="text-sm font-medium">{lesson?.title}</p>
                      <p className="text-xs text-gray-400">{lesson?.course?.title}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
