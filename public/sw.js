/* Keeps the Shift board and the built-in teaching pages usable without internet.
   It never caches sign-in, admin, API, blog or episode responses. */
const CACHE = 'pedspulse-v1'
const BOARD = '/shift'

async function storeBoard() {
  const cache = await caches.open(CACHE)
  const res = await fetch(BOARD, { cache: 'no-cache' })
  if (!res.ok) throw new Error('board not available')
  const html = await res.clone().text()
  const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)<>]+/g) || [])]
  // Store the page last: a half-finished save must not leave a page without its code.
  await Promise.all(
    assets.map(async (url) => {
      if (!(await cache.match(url))) await cache.add(url)
    })
  )
  await cache.put(BOARD, res)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    storeBoard()
      .then(() => caches.open(CACHE))
      .then((c) => c.add('/offline.html'))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pedspulse-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request)))
    return
  }
  if (/^\/tools\/[\w-]+\.html$/.test(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone()
            event.waitUntil(caches.open(CACHE).then((c) => c.put(url.pathname, copy)))
          }
          return res
        })
        .catch(async () => (await caches.match(url.pathname)) || caches.match('/offline.html'))
    )
    return
  }
  if (request.mode === 'navigate') {
    if (url.pathname === BOARD) {
      event.respondWith(
        fetch(request)
          .then((res) => {
            event.waitUntil(storeBoard().catch(() => {}))
            return res
          })
          .catch(async () => (await caches.match(BOARD)) || caches.match('/offline.html'))
      )
    } else {
      event.respondWith(fetch(request).catch(() => caches.match('/offline.html')))
    }
  }
})
