/* =========================================================
   SFX: tiny synthesised sound effects (Web Audio, no files).
   Sound is OFF by default. The choice lives in localStorage 'thinkfirst.sound' ('on' | 'off').
   playSfx('ding' | 'levelup' | 'pop') does nothing while sound is off.
   ========================================================= */
import { useSyncExternalStore } from 'react'

export type SfxName = 'ding' | 'levelup' | 'pop'

const KEY = 'thinkfirst.sound'
const EVT = 'thinkfirst:sound'

export function isSoundOn(): boolean {
  try { return localStorage.getItem(KEY) === 'on' } catch { return false }
}

export function setSoundOn(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* private mode */ }
  memo = on
  window.dispatchEvent(new Event(EVT))
  if (on) playSfx('pop')
}

let memo: boolean | null = null
const read = () => (memo ??= isSoundOn())
function subscribe(cb: () => void) {
  const on = (e: Event) => {
    if (e instanceof StorageEvent) { if (e.key !== KEY) return; memo = null }
    cb()
  }
  window.addEventListener(EVT, on)
  window.addEventListener('storage', on)
  return () => { window.removeEventListener(EVT, on); window.removeEventListener('storage', on) }
}
/** React hook: [soundOn, setSoundOn] */
export function useSound(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, read, () => false)
  return [on, setSoundOn]
}

let ctx: AudioContext | null = null
let master: GainNode | null = null
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.22
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** one short tone with a quick attack and an exponential tail */
function tone(c: AudioContext, freq: number, at: number, dur: number, { type = 'sine' as OscillatorType, vol = 1, slideTo = 0 } = {}) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, at)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + dur * 0.6)
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(vol, at + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(master!)
  o.start(at)
  o.stop(at + dur + 0.02)
}

export function playSfx(name: SfxName) {
  if (!read()) return
  try {
    const c = audio()
    if (!c) return
    const t = c.currentTime + 0.01
    if (name === 'ding') {
      // bright little bell: two partials, the second one a fifth above
      tone(c, 1318.5, t, 0.55, { vol: 0.7 })
      tone(c, 1975.5, t + 0.015, 0.4, { vol: 0.28 })
      tone(c, 2637, t + 0.02, 0.18, { type: 'triangle', vol: 0.12 })
    } else if (name === 'levelup') {
      // happy arpeggio C E G C, then a sparkle on top
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(c, f, t + i * 0.085, i === 3 ? 0.6 : 0.22, { type: 'triangle', vol: 0.65 })
        tone(c, f * 2, t + i * 0.085, 0.12, { type: 'square', vol: 0.06 })
      })
      ;[2093, 2637, 3136].forEach((f, i) => tone(c, f, t + 0.38 + i * 0.06, 0.25, { vol: 0.18 }))
    } else {
      // soft bubble pop: fast upward pitch slide
      tone(c, 320, t, 0.09, { vol: 0.8, slideTo: 980 })
    }
  } catch { /* audio is a nice-to-have */ }
}
