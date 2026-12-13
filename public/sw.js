const CACHE_NAME = 'calorie-shalorie-shell-v1'
const SHELL_FILES = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/favicon-32.png',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-192-maskable.png',
  '/icons/icon-512-maskable.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    const page = await fetch('/', { cache: 'reload' })
    if (!page.ok) throw new Error('Could not cache the application shell.')
    const html = await page.clone().text()
    await cache.put('/', page)

    const assets = [...html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+\.(?:js|css))["']/g)].map((match) => match[1])
    await cache.addAll([...SHELL_FILES.slice(1), ...assets])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => key.startsWith('calorie-shalorie-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => response).catch(async () => {
      const shell = await caches.match('/')
      return shell || Response.error()
    }))
    return
  }

  const isLocalStaticAsset = /^\/assets\/.+\.(?:js|css)$/.test(url.pathname)
  const isAppIcon = url.pathname.startsWith('/icons/') || url.pathname === '/favicon.svg'
  if (!isLocalStaticAsset && !isAppIcon) return

  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)))
})
