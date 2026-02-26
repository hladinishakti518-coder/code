const CACHE = 'lms-v1'
const OFFLINE_URL = '/offline'

// Файлы для precache при установке
const PRECACHE = [
  '/',
  '/manifest.json',
  OFFLINE_URL,
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  // Только GET-запросы
  if (event.request.method !== 'GET') return

  const url = new URL(event.request.url)

  // API и Supabase — только сеть
  if (url.pathname.startsWith('/api/') || url.hostname.includes('supabase.co')) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Кешируем успешные ответы
        if (response.ok) {
          const clone = response.clone()
          caches.open(CACHE).then((c) => c.put(event.request, clone))
        }
        return response
      })
      .catch(() =>
        // Офлайн — отдаём из кеша или страницу-заглушку
        caches.match(event.request).then((cached) => cached ?? caches.match(OFFLINE_URL))
      )
  )
})
