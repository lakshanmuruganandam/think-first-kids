/// <reference types="vite/client" />
import { useEffect, useState } from 'react'

/* Offline support. registerSW() is called from main.tsx in production builds only.
   <OfflineReady /> is a small chip that appears once every file is saved on the phone. */

const BASE = import.meta.env.BASE_URL

export function registerSW() {
  if (!('serviceWorker' in navigator)) return
  // Wait for the page to finish loading so the precache never competes with the first paint on slow data.
  const go = () => {
    navigator.serviceWorker.register(`${BASE}sw.js`, { scope: BASE }).catch(() => { /* offline mode is a bonus, never an error */ })
    // Ask the browser not to clear our saved files when the (often shared, full) phone runs low on space.
    navigator.serviceWorker.ready.then(() => navigator.storage?.persist?.()).catch(() => {})
  }
  if (document.readyState === 'complete') go()
  else window.addEventListener('load', go, { once: true })
}

type Status = { ready: boolean; total: number; cached: number }

function askStatus(sw: ServiceWorker): Promise<Status> {
  return new Promise(resolve => {
    const ch = new MessageChannel()
    const t = setTimeout(() => resolve({ ready: false, total: 0, cached: 0 }), 4000)
    ch.port1.onmessage = e => { clearTimeout(t); resolve(e.data as Status) }
    sw.postMessage({ type: 'OFFLINE_STATUS' }, [ch.port2])
  })
}

/** true once the active service worker reports every built file is cached. */
export function useOfflineReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    let alive = true
    const check = async () => {
      const reg = await navigator.serviceWorker.ready
      if (!reg.active || !alive) return
      const s = await askStatus(reg.active)
      if (alive) setReady(!!s.ready)
    }
    check().catch(() => {})
    const onChange = () => { check().catch(() => {}) }
    navigator.serviceWorker.addEventListener('controllerchange', onChange)
    return () => { alive = false; navigator.serviceWorker.removeEventListener('controllerchange', onChange) }
  }, [])
  return ready
}

export function OfflineReady() {
  const ready = useOfflineReady()
  if (!ready) return null
  return (
    <span
      className="chip"
      role="status"
      title="This site is saved on your phone. It works even with no internet."
      style={{ background: 'var(--mint)', color: 'var(--ink)' }}
    >
      <span aria-hidden>📶</span> Works offline
    </span>
  )
}
