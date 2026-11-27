/* Think First service worker (hand written, no dependencies).
   - Precaches every built file so the whole site works offline after one visit.
   - Navigation (the HTML page): network first with a short timeout, cached page as fallback.
   - Everything else (JS, CSS, fonts, icons): cache first.
   - On a new version, files whose hashed name did not change are copied from the old cache
     instead of downloaded again (saves mobile data), then old caches are deleted.
   The two lines below are rewritten at build time by the precache plugin in vite.config.ts. */
const VERSION = 'dev'
const PRECACHE = []

const PREFIX = 'think-first-'
const CACHE = PREFIX + VERSION
const NAV_TIMEOUT_MS = 3500
const scopeUrl = (p) => new URL(p, self.registration.scope).href
const SHELL = () => scopeUrl('index.html')
// Servers often send "Vary: Origin". Module scripts and CSS preloads carry an Origin header but our
// precache requests do not, so without ignoreVary every lookup misses and the site breaks offline.
const MATCH = { ignoreSearch: true, ignoreVary: true }

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const oldKeys = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== CACHE)
    await Promise.all(PRECACHE.map(async (path) => {
      const url = scopeUrl(path)
      if (await cache.match(url, MATCH)) return
      // Hashed build files never change content, so reuse them from an older cache if present.
      if (/\/assets\/[^/]+-[\w-]{6,}\.\w+$/.test(url)) {
        for (const k of oldKeys) {
          const hit = await (await caches.open(k)).match(url, MATCH)
          if (hit) { await cache.put(url, hit); return }
        }
      }
      const res = await fetch(new Request(url, { cache: 'reload' }))
      if (!res.ok) throw new Error('precache failed: ' + url)
      await cache.put(url, res)
    }))
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))
    await self.clients.claim()
  })())
})

async function networkFirstPage(request) {
  const cache = await caches.open(CACHE)
  const network = fetch(request).then((res) => {
    if (res.ok) cache.put(SHELL(), res.clone())
    return res
  })
  network.catch(() => {})
  // On slow data, fall back to the cached page after a short wait; the network copy still refreshes the cache.
  const timeout = new Promise((resolve) => setTimeout(resolve, NAV_TIMEOUT_MS))
  try {
    const first = await Promise.race([network, timeout])
    if (first) return first
  } catch (_) { /* offline: use the cache */ }
  const cached = (await cache.match(request, MATCH)) || (await cache.match(SHELL(), MATCH))
  if (cached) return cached
  return network
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE)
  const cached = await cache.match(request, MATCH)
  if (cached) return cached
  const res = await fetch(request)
  if (res.ok && res.type === 'basic') cache.put(request, res.clone())
  return res
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (request.mode === 'navigate') event.respondWith(networkFirstPage(request))
  else event.respondWith(cacheFirst(request))
})

// The page asks "is everything saved for offline?" and gets { type, ready, total, cached }.
self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'OFFLINE_STATUS') return
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const hits = await Promise.all(PRECACHE.map((p) => cache.match(scopeUrl(p), MATCH)))
    const cached = hits.filter(Boolean).length
    const reply = { type: 'OFFLINE_STATUS', version: VERSION, total: PRECACHE.length, cached, ready: PRECACHE.length > 0 && cached === PRECACHE.length }
    if (event.ports && event.ports[0]) event.ports[0].postMessage(reply)
    else if (event.source) event.source.postMessage(reply)
  })())
})
