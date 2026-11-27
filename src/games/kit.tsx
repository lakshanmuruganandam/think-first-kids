import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Cast, type Who } from '../characters'
import type { Mood } from '../core'

/* =========================================================
   ARCADE KIT: shared bits for every mini-game.
   Each game gets GameProps from the arcade hub, shows an Intro,
   plays, then shows an EndScreen that reports the score once.
   ========================================================= */
export type GameProps = {
  onResult: (score: number, max: number) => void
  onReplay: () => void
  onExit: () => void
  skipIntro?: boolean
  charge: number
}

export const PLAY_KEY = 'thinkfirst.play.'
export type Best = { best: number; max: number; stars: number; plays: number }

export function loadBest(id: string): Best | null {
  try {
    const raw = localStorage.getItem(PLAY_KEY + id)
    return raw ? (JSON.parse(raw) as Best) : null
  } catch { return null }
}

export function saveBest(id: string, score: number, max: number): Best {
  const prev = loadBest(id)
  const stars = starsFor(score, max)
  const next: Best = {
    best: Math.max(prev?.best ?? 0, score),
    max,
    stars: Math.max(prev?.stars ?? 0, stars),
    plays: (prev?.plays ?? 0) + 1,
  }
  try { localStorage.setItem(PLAY_KEY + id, JSON.stringify(next)) } catch { /* private mode */ }
  return next
}

export function clearBests(ids: string[]) {
  try { ids.forEach(id => localStorage.removeItem(PLAY_KEY + id)) } catch { /* ignore */ }
}

/** Finishing always earns at least 1 star. 2 stars charges the brain battery. */
export function starsFor(score: number, max: number) {
  const r = max ? score / max : 0
  return r >= 0.85 ? 3 : r >= 0.6 ? 2 : 1
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/* ---------- Intro card ---------- */
export function Intro({ who, mood = 'happy', say, goal, steps, onStart, startLabel = 'Start the game' }: {
  who: Who; mood?: Mood; say: string; goal: string
  steps: { icon: string; text: string }[]; onStart: () => void; startLabel?: string
}) {
  const btn = useRef<HTMLButtonElement>(null)
  const still = useReducedMotion()
  useEffect(() => { btn.current?.focus({ preventScroll: true }) }, [])
  return (
    <div className="play-intro">
      <div className="play-intro-cast">
        <div className="bubble play-intro-bubble">{say}</div>
        <motion.div animate={still ? {} : { y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}>
          <Cast who={who} size={130} mood={mood} />
        </motion.div>
      </div>
      <div className="play-intro-body">
        <span className="chip">🎯 Your goal</span>
        <h3 className="play-intro-goal">{goal}</h3>
        <ol className="play-steps">
          {steps.map((s, i) => (
            <li key={i}><span className="play-step-ico" aria-hidden>{s.icon}</span><span>{s.text}</span></li>
          ))}
        </ol>
        <button ref={btn} className="btn big bg-mint" onClick={onStart}>{startLabel} ▶</button>
      </div>
    </div>
  )
}

/* ---------- Round progress dots (a little game board track) ---------- */
export function Track({ total, at, results }: { total: number; at: number; results: (boolean | null)[] }) {
  return (
    <div className="play-track" role="img" aria-label={`Round ${Math.min(at + 1, total)} of ${total}`}>
      {Array.from({ length: total }, (_, i) => {
        const r = results[i]
        const cls = r === true ? 'ok' : r === false ? 'no' : i === at ? 'now' : ''
        return <span key={i} className={`play-dot ${cls}`}>{r === true ? '★' : r === false ? '•' : i + 1}</span>
      })}
    </div>
  )
}

/* ---------- Big rubber stamp ---------- */
export function Stamp({ text, tone }: { text: string; tone: 'good' | 'bad' | 'info' }) {
  const still = useReducedMotion()
  return (
    <motion.div className={`play-stamp ${tone}`} aria-hidden
      initial={still ? { opacity: 0 } : { scale: 2.2, opacity: 0, rotate: -18 }}
      animate={still ? { opacity: 1 } : { scale: 1, opacity: 1, rotate: -8 }}
      transition={{ type: 'spring', stiffness: 420, damping: 18 }}>
      {text}
    </motion.div>
  )
}

/* ---------- Confetti made of CSS shapes ---------- */
const COLORS = ['var(--sun)', 'var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--grape)', 'var(--pink)', 'var(--lime)']
export function Confetti({ n = 26 }: { n?: number }) {
  const still = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: n }, (_, i) => ({
    x: (Math.random() - 0.5) * 520, y: -(120 + Math.random() * 220), r: Math.random() * 540 - 270,
    c: COLORS[i % COLORS.length], s: ['circle', 'square', 'tri', 'bar'][i % 4], d: Math.random() * 0.25,
  })), [n])
  if (still) return null
  return (
    <div className="play-confetti" aria-hidden>
      {bits.map((b, i) => (
        <motion.span key={i} className={`play-bit ${b.s}`} style={{ background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: .6 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 380], opacity: [1, 1, 0], rotate: b.r, scale: 1 }}
          transition={{ duration: 1.9, delay: b.d, ease: 'easeOut', times: [0, .35, 1] }} />
      ))}
    </div>
  )
}

/* ---------- Star row ---------- */
export function Stars({ n, size = 54, animate = true }: { n: number; size?: number; animate?: boolean }) {
  const still = useReducedMotion()
  return (
    <div className="play-stars" role="img" aria-label={`${n} out of 3 stars`}>
      {[0, 1, 2].map(i => (
        <motion.svg key={i} width={size} height={size} viewBox="0 0 50 50"
          initial={animate && !still ? { scale: 0, rotate: -40 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 14, delay: animate ? 0.25 + i * 0.28 : 0 }}>
          <path d="M25 4l6.2 13.3 14.5 1.7-10.7 10 2.9 14.3L25 36.1 12.1 43.3 15 29 4.3 19l14.5-1.7z"
            fill={i < n ? '#ffc93c' : '#fff1da'} stroke="#1d1b3a" strokeWidth="3.5" strokeLinejoin="round" />
        </motion.svg>
      ))}
    </div>
  )
}

/* ---------- End screen ---------- */
export function EndScreen({ score, max, who, reactions, lesson, onResult, onReplay, onExit, charge }: {
  score: number; max: number; who: Who
  reactions: [string, string, string]
  lesson: ReactNode
  onResult: (score: number, max: number) => void
  onReplay: () => void; onExit: () => void; charge: number
}) {
  const stars = starsFor(score, max)
  const sent = useRef(false)
  const again = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!sent.current) { sent.current = true; onResult(score, max) }
    again.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const mood: Mood = stars === 3 ? 'wow' : stars === 2 ? 'happy' : 'think'
  return (
    <div className="play-end">
      {stars === 3 && <Confetti />}
      <div className="play-end-top">
        <div className="chip">Game over · well played</div>
        <div className="play-end-score"><span className="big-num">{score}</span><span className="play-end-of">/ {max}</span></div>
        <Stars n={stars} />
      </div>
      <div className="play-end-react">
        <Cast who={who} size={96} mood={mood} />
        <div className="bubble play-end-bubble">{reactions[stars - 1]}</div>
      </div>
      <AnimatePresence>
        <motion.div className={`play-end-charge ${stars >= 2 ? 'bg-mint' : 'bg-paper'}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
          {stars >= 2
            ? <>⚡ Brain battery charged! <b>+{charge}</b> (only counts once)</>
            : <>Get 2 stars to charge your brain battery with <b>+{charge}</b>. You can do it!</>}
        </motion.div>
      </AnimatePresence>
      <div className="play-lesson sticker bg-paper">
        <div className="chip">🧠 Brain tip</div>
        <div className="play-lesson-body">{lesson}</div>
      </div>
      <div className="play-end-btns">
        <button ref={again} className="btn big" onClick={onReplay}>↻ Play again</button>
        <button className="btn big ghost" onClick={onExit}>🕹️ Back to the arcade</button>
      </div>
    </div>
  )
}

/* ---------- Helper: focus an element when a key changes ---------- */
export function useFocusOn<T extends HTMLElement>(dep: unknown, scroll = true) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.focus({ preventScroll: true })
    if (scroll) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep])
  return ref
}

/* ---------- Helper: scroll the game modal back to the top when a key changes ---------- */
export function useModalTop<T extends HTMLElement>(dep: unknown) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const box = ref.current?.closest('.play-modal-body')
    if (box) box.scrollTop = 0
  }, [dep])
  return ref
}
