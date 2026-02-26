export default function OfflinePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
      <div className="text-5xl">📡</div>
      <h1 className="text-2xl font-bold">Нет соединения</h1>
      <p className="text-gray-500 max-w-sm">
        Проверьте интернет-подключение и попробуйте снова.
        Ваши данные сохранены и синхронизируются автоматически.
      </p>
      <button
        onClick={() => window.location.reload()}
        className="mt-2 px-6 py-3 rounded-xl text-white font-medium"
        style={{ background: 'var(--color-primary)' }}
      >
        Обновить
      </button>
    </main>
  )
}
