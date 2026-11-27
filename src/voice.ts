import { useSyncExternalStore } from 'react'

/* =========================================================
   READ-ALOUD: so young or low-literacy children can LISTEN.
   Uses the browser's own Web Speech API (speechSynthesis): no network, no packages.
   API (stable, pages may depend on it):
     speak(text, who?, opts?)  -> Promise<boolean>  true if it was spoken to the end
     stopSpeaking(owner?)      stop everything (or only what `owner` started)
     useVoiceSupported()       false when the browser has no speechSynthesis: hide buttons
     useVoicePref()            [on, setOn]  global "play with voices", localStorage 'thinkfirst.voice'
     useSpeakingOwner()        owner string of whatever is speaking now (or null)
     cleanForSpeech(text)      what actually gets said (emoji and arrows removed)
   Each character has a voice: Bolt is high and quick (robot), Brainy bright, Ollie low and slow.
   Speech always stops when the page (hash route) changes.
   ========================================================= */
export type VoiceWho = 'bolt' | 'brainy' | 'ollie'
export type SpeakOpts = {
  /** who started it; lets a component stop only its own speech and know when it is speaking */
  owner?: string
  /** true: wait politely for whatever is speaking now. false (default): interrupt and speak now */
  queue?: boolean
  /** fires when the voice actually starts (good moment to start a talking animation) */
  onStart?: () => void
}

const STYLE: Record<VoiceWho | 'narrator', { pitch: number; rate: number }> = {
  bolt: { pitch: 1.6, rate: 1.12 },
  brainy: { pitch: 1.25, rate: 1 },
  ollie: { pitch: 0.72, rate: 0.84 },
  narrator: { pitch: 1.05, rate: 0.94 },
}

const synth: SpeechSynthesis | null =
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function'
    ? window.speechSynthesis
    : null

export const voiceSupported = !!synth

/* ---------- picking a voice: en-IN, then en-GB, then any English ---------- */
let voices: SpeechSynthesisVoice[] = []
const loadVoices = () => { try { voices = synth?.getVoices() ?? [] } catch { voices = [] } }
if (synth) {
  loadVoices()
  try { synth.addEventListener('voiceschanged', loadVoices) } catch { /* old browsers */ }
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (!voices.length) loadVoices()
  const norm = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
  const tier = (v: SpeechSynthesisVoice) => {
    const l = norm(v)
    if (l === 'en-in') return 0
    if (l === 'en-gb') return 1
    if (l.startsWith('en')) return 2
    return 9
  }
  let best: SpeechSynthesisVoice | null = null
  let bestScore = 99
  for (const v of voices) {
    const t = tier(v)
    if (t === 9) continue
    // inside a tier, prefer voices that work offline, then the system default
    const score = t * 4 + (v.localService ? 0 : 2) + (v.default ? 0 : 1)
    if (score < bestScore) { best = v; bestScore = score }
  }
  return best
}

/* ---------- what gets said ---------- */
const EMOJI = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}‍︎️⃣←-⇿⌀-⏿☀-➿⬀-⯿]/gu
export function cleanForSpeech(text: string): string {
  return text
    .replace(EMOJI, ' ')
    .replace(/\bAI\b/g, 'A.I.')
    .replace(/[*_#~`|<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/* ---------- a tiny store: who is speaking right now ---------- */
type Active = { owner: string; finish: (ok: boolean) => void }
let active: Active | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(f => f())
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }
export function useSpeakingOwner(): string | null {
  return useSyncExternalStore(subscribe, () => active?.owner ?? null, () => null)
}

let gen = 0 // bumped by a global stop: anything still waiting in the queue is dropped
const ownerGen: Record<string, number> = {} // bumped by stopSpeaking(owner)
let chain: Promise<unknown> = Promise.resolve()
let keep: SpeechSynthesisUtterance | null = null // Chrome can garbage-collect a playing utterance and never fire onend

function run(text: string, who: VoiceWho | undefined, owner: string, onStart?: () => void): Promise<boolean> {
  return new Promise<boolean>(resolve => {
    if (!synth) return resolve(false)
    const s = STYLE[who ?? 'narrator']
    const u = new SpeechSynthesisUtterance(text)
    const v = pickVoice()
    if (v) { u.voice = v; u.lang = v.lang } else u.lang = 'en-IN'
    u.pitch = s.pitch
    u.rate = s.rate
    u.volume = 1
    let done = false
    let started = false
    let noStart = 0
    let safety = 0
    const finish = (ok: boolean) => {
      if (done) return
      done = true
      window.clearTimeout(noStart)
      window.clearTimeout(safety)
      if (keep === u) keep = null
      if (active && active.finish === finish) { active = null; emit() }
      resolve(ok)
    }
    u.onstart = () => {
      if (done) return
      started = true
      window.clearTimeout(noStart)
      // some phones never fire onend: give up politely after a generous estimate
      safety = window.setTimeout(() => finish(true), (text.length * 95) / s.rate + 2500)
      onStart?.()
    }
    u.onend = () => finish(true)
    u.onerror = () => finish(false)
    // no voice at all (no voices installed, autoplay blocked, headless): fall back quickly
    noStart = window.setTimeout(() => { if (!started) { try { synth.cancel() } catch { /* ignore */ } finish(false) } }, 2500)
    active = { owner, finish }
    emit()
    keep = u
    try {
      if (synth.paused) synth.resume()
      synth.speak(u)
    } catch { finish(false) }
  })
}

/** Read `text` aloud in `who`'s voice. Resolves true when it was spoken to the end,
 *  false if speech is unavailable, blocked, or was stopped. Never rejects. */
export function speak(text: string, who?: VoiceWho, opts: SpeakOpts = {}): Promise<boolean> {
  const said = cleanForSpeech(text)
  if (!synth || !said) return Promise.resolve(false)
  const owner = opts.owner ?? 'speak'
  if (!opts.queue) stopSpeaking()
  const myGen = gen
  const myOwnerGen = ownerGen[owner] ?? 0
  const p = chain.then(() =>
    myGen === gen && myOwnerGen === (ownerGen[owner] ?? 0) ? run(said, who, owner, opts.onStart) : false,
  )
  chain = p.catch(() => false)
  return p
}

/** Stop talking. With an owner, only stops (and un-queues) what that owner started. */
export function stopSpeaking(owner?: string): void {
  if (!synth) return
  if (owner !== undefined) {
    ownerGen[owner] = (ownerGen[owner] ?? 0) + 1
    if (active && active.owner === owner) {
      try { synth.cancel() } catch { /* ignore */ }
      active.finish(false)
    }
    return
  }
  gen++
  try { synth.cancel() } catch { /* ignore */ }
  active?.finish(false)
}

if (synth && typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => stopSpeaking())
  window.addEventListener('pagehide', () => stopSpeaking())
}

export function useVoiceSupported(): boolean {
  return voiceSupported
}

/* ---------- global "play with voices" preference ---------- */
const PREF_KEY = 'thinkfirst.voice'
const readPref = (): boolean => {
  try { return localStorage.getItem(PREF_KEY) === 'on' } catch { return false }
}
let pref = readPref()
const prefListeners = new Set<() => void>()
const prefSub = (f: () => void) => { prefListeners.add(f); return () => { prefListeners.delete(f) } }
export function setVoicePref(on: boolean): void {
  pref = on
  try { localStorage.setItem(PREF_KEY, on ? 'on' : 'off') } catch { /* private mode */ }
  if (!on) stopSpeaking()
  prefListeners.forEach(f => f())
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === PREF_KEY) { pref = readPref(); prefListeners.forEach(f => f()) }
  })
}
export function useVoicePref(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(prefSub, () => pref, () => false)
  return [on, setVoicePref]
}
