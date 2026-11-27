/* =========================================================
   WORKSHOP KIT: shared state + building blocks for the classroom stage.
   - StepCtx: per-step state that survives going back and forth (and a reload),
     plus an "advance" hook so the Next key can reveal builds inside a step first.
   - VoteBoard: hands-up vote. The facilitator taps counters, then reveals with bars.
   - Round: one-at-a-time statements (stand up / sit down, share / keep secret).
   - Timer: countdown with a quiet chime of its own (not tied to the site sound switch).
   Nothing here touches the Brain Battery: the workshop is driven by the facilitator.
   ========================================================= */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { chime, primeAudio } from './chime'

export type StepApi = {
  stepId: string
  data: Record<string, unknown>
  update: (key: string, fn: (prev: unknown) => unknown) => void
  advance: { current: (() => boolean) | null }
  chimeOn: boolean
  setChimeOn: (on: boolean) => void
}
export const StepCtx = createContext<StepApi | null>(null)
function useApi() {
  const a = useContext(StepCtx)
  if (!a) throw new Error('StepCtx missing')
  return a
}

/** like useState, but kept per step (and saved) so going back keeps the class's votes */
export function useStepState<T>(key: string, init: T): [T, (v: T | ((p: T) => T)) => void] {
  const api = useApi()
  const full = api.stepId + ':' + key
  const val = (full in api.data ? api.data[full] : init) as T
  const set = (v: T | ((p: T) => T)) =>
    api.update(full, prev => (typeof v === 'function' ? (v as (p: T) => T)((prev === undefined ? init : prev) as T) : v))
  return [val, set]
}

/** register what the Next key does inside this step. Return true if it used the press. */
export function useAdvance(fn: () => boolean) {
  const api = useApi()
  const ref = useRef(fn)
  ref.current = fn
  const adv = api.advance
  useEffect(() => {
    adv.current = () => ref.current()
    return () => { adv.current = null }
  }, [adv])
}

export function useChime(): [boolean, (on: boolean) => void] {
  const api = useApi()
  return [api.chimeOn, api.setChimeOn]
}

/* ---------- VOTE BOARD ---------- */
const OPT_COLORS = ['var(--sky)', 'var(--pink)', 'var(--lime)', 'var(--sun)']
const LETTERS = ['A', 'B', 'C', 'D']

export function VoteBoard({ k, question, options, answer, reveal, how = 'Hands up for your guess! Count the hands and tap the counters.' }: {
  k: string; question: ReactNode; options: string[]; answer: number; reveal: ReactNode; how?: string
}) {
  const reduce = useReducedMotion()
  const [votes, setVotes] = useStepState<number[]>(k + ':v', options.map(() => 0))
  const [shown, setShown] = useStepState(k + ':shown', false)
  useAdvance(() => { if (!shown) { setShown(true); return true } return false })
  const total = votes.reduce((a, b) => a + b, 0)
  const bump = (i: number, d: number) => setVotes(v => v.map((x, j) => (j === i ? Math.max(0, Math.min(199, x + d)) : x)))
  return (
    <div className="ws-vote">
      <div className="ws-q">
        <span className="chip bg-sun">Think first</span>
        <h3 className="ws-q-t">{question}</h3>
        {!shown && <p className="ws-how">✋ {how}</p>}
      </div>
      <div className="ws-opts" role="group" aria-label="Class vote">
        {options.map((o, i) => {
          const right = shown && i === answer
          const pct = total ? Math.round((votes[i] / total) * 100) : 0
          return (
            <div key={i} className={`ws-opt ${shown ? (right ? 'is-right' : 'is-dim') : ''}`} style={{ ['--c' as string]: OPT_COLORS[i] }}>
              <div className="ws-opt-head">
                <span className="ws-letter" aria-hidden>{LETTERS[i]}</span>
                <span className="ws-opt-t"><span className="ws-sr">Option {LETTERS[i]}: </span>{o}</span>
                {right && (
                  <motion.span className="ws-stamp" initial={reduce ? { opacity: 0 } : { scale: 2.4, rotate: -24, opacity: 0 }}
                    animate={{ scale: 1, rotate: -8, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 16, delay: reduce ? 0 : .7 }}>
                    Answer!
                  </motion.span>
                )}
              </div>
              {shown ? (
                <div className="ws-bar-row">
                  <span className="ws-bar-track">
                    <motion.span className="ws-bar-fill" initial={{ width: reduce ? `${pct}%` : 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: reduce ? 0 : .9, ease: [.2, .8, .2, 1], delay: reduce ? 0 : i * .12 }} />
                  </span>
                  <b className="ws-bar-n">{votes[i]} <small>{votes[i] === 1 ? 'hand' : 'hands'}</small></b>
                </div>
              ) : (
                <div className="ws-count">
                  <button className="ws-minus" onClick={() => bump(i, -1)} aria-label={`One less hand for ${LETTERS[i]}`} disabled={votes[i] === 0}>−</button>
                  <b className="ws-count-n" aria-live="polite">{votes[i]}</b>
                  <button className="ws-plus" onClick={() => bump(i, 1)} aria-label={`One more hand for ${LETTERS[i]}`}>+1</button>
                  <button className="ws-plus5" onClick={() => bump(i, 5)} aria-label={`Five more hands for ${LETTERS[i]}`}>+5</button>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {!shown ? (
        <div className="ws-row-c">
          <button className="btn big bg-grape ws-reveal" onClick={() => setShown(true)}>🔓 Reveal the answer</button>
          {total > 0 && <button className="btn ghost" onClick={() => setVotes(options.map(() => 0))}>↺ Clear counts</button>}
        </div>
      ) : (
        <motion.div className="sticker ws-fact" initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 1, duration: .4 }}>
          {reveal}
          <button className="ws-again" onClick={() => setShown(false)}>↺ Vote again</button>
        </motion.div>
      )}
    </div>
  )
}

/* ---------- ROUND: one statement at a time ---------- */
export type RoundItem = { t: string; e?: string; yes: boolean; why: ReactNode }
type Side = { label: string; act: string; icon: string; cls: string }

export function Round({ k, items, yes, no, how }: { k: string; items: RoundItem[]; yes: Side; no: Side; how?: string }) {
  const reduce = useReducedMotion()
  const [s, setS] = useStepState(k, { i: 0, shown: false })
  const it = items[s.i]
  const last = s.i >= items.length - 1
  useAdvance(() => {
    if (!s.shown) { setS({ ...s, shown: true }); return true }
    if (!last) { setS({ i: s.i + 1, shown: false }); return true }
    return false
  })
  const pick = it.yes ? yes : no
  return (
    <div className="ws-round">
      {how && <p className="ws-how center">{how}</p>}
      <div className="ws-dots" aria-label={`Card ${s.i + 1} of ${items.length}`}>
        {items.map((_, i) => <span key={i} className={i < s.i || (i === s.i && s.shown) ? 'done' : i === s.i ? 'on' : ''} />)}
      </div>
      <div className="ws-round-grid">
        <div className={`ws-side ${s.shown ? (it.yes ? 'is-right' : 'is-dim') : ''} ${yes.cls}`}>
          <span className="ws-side-i" aria-hidden>{yes.icon}</span>
          <b>{yes.label}</b>
          <small>{yes.act}</small>
        </div>
        <motion.div key={s.i} className="sticker ws-card" initial={reduce ? { opacity: 0 } : { rotate: -6, scale: .85, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 20 }}>
          {it.e && <span className="ws-card-e" aria-hidden>{it.e}</span>}
          <p className="ws-card-t">{it.t}</p>
          {s.shown && (
            <motion.div className={`ws-verdict ${pick.cls}`} initial={reduce ? { opacity: 0 } : { scale: 1.8, rotate: 10, opacity: 0 }}
              animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={{ type: 'spring', stiffness: 460, damping: 15 }}>
              {pick.icon} {pick.label}
            </motion.div>
          )}
          {s.shown && <p className="ws-why">{it.why}</p>}
        </motion.div>
        <div className={`ws-side ${s.shown ? (!it.yes ? 'is-right' : 'is-dim') : ''} ${no.cls}`}>
          <span className="ws-side-i" aria-hidden>{no.icon}</span>
          <b>{no.label}</b>
          <small>{no.act}</small>
        </div>
      </div>
      <div className="ws-row-c">
        {s.i > 0 && <button className="btn ghost" onClick={() => setS({ i: s.i - 1, shown: true })}>← Last card</button>}
        {!s.shown
          ? <button className="btn big bg-grape" onClick={() => setS({ ...s, shown: true })}>🔓 Show the answer</button>
          : !last
            ? <button className="btn big bg-sun" onClick={() => setS({ i: s.i + 1, shown: false })}>Next card →</button>
            : <span className="chip bg-mint ws-done-chip">All done! Press Next to move on.</span>}
      </div>
    </div>
  )
}

/* ---------- TIMER ---------- */
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function Timer({ k, minutes }: { k: string; minutes: number }) {
  const reduce = useReducedMotion()
  const [total, setTotal] = useStepState(k + ':total', minutes * 60)
  const [left, setLeft] = useStepState(k + ':left', minutes * 60)
  const [running, setRunning] = useState(false)
  const [chimeOn, setChimeOn] = useChime()
  const end = useRef(0)
  const chimeRef = useRef(chimeOn)
  chimeRef.current = chimeOn
  const leftRef = useRef(left)
  leftRef.current = left

  useEffect(() => {
    if (!running) return
    end.current = Date.now() + leftRef.current * 1000
    const id = window.setInterval(() => {
      const l = Math.max(0, Math.ceil((end.current - Date.now()) / 1000))
      if (l !== leftRef.current) setLeft(l)
      if (l === 0) {
        setRunning(false)
        if (chimeRef.current) chime()
      }
    }, 200)
    return () => window.clearInterval(id)
    // setLeft is a fresh function each render; the interval only needs to restart when running changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  const toggle = () => {
    primeAudio()
    if (left === 0) { setLeft(total); setRunning(true); return }
    setRunning(r => !r)
  }
  const reset = () => { setRunning(false); setLeft(total) }
  const add = (d: number) => {
    const nt = Math.max(60, Math.min(30 * 60, total + d))
    const diff = nt - total
    setTotal(nt)
    const nl = Math.max(0, left + diff)
    setLeft(nl)
    if (running) end.current += diff * 1000
  }
  const frac = total ? left / total : 0
  const R = 88, C = 2 * Math.PI * R
  const done = left === 0
  const warn = !done && left <= 30
  return (
    <div className={`sticker ws-timer ${done ? 'is-done' : ''} ${warn ? 'is-warn' : ''}`}>
      <div className="ws-dial">
        <svg viewBox="0 0 200 200" aria-hidden>
          <circle cx="100" cy="100" r={R} fill="var(--paper-2)" stroke="var(--ink)" strokeWidth="6" />
          <circle cx="100" cy="100" r={R} fill="none" stroke={done ? 'var(--coral)' : warn ? 'var(--sun)' : 'var(--mint)'} strokeWidth="16"
            strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 100 100)" strokeLinecap="round"
            style={{ transition: reduce ? 'none' : 'stroke-dashoffset .25s linear' }} />
        </svg>
        <div className="ws-dial-t" role="timer" aria-live="off">
          {done
            ? <motion.b initial={reduce ? false : { scale: .6 }} animate={{ scale: 1 }} className="ws-up">Time's up!</motion.b>
            : <b>{fmt(left)}</b>}
          <small>{running ? 'Going…' : done ? 'Pencils down' : left === total ? 'Ready' : 'Paused'}</small>
        </div>
      </div>
      <div className="ws-timer-btns">
        <button className={`btn big ${running ? 'bg-sun' : 'bg-mint'}`} onClick={toggle}>{running ? '⏸ Pause' : done ? '↻ Again' : left === total ? '▶ Start' : '▶ Go on'}</button>
        <div className="ws-timer-small">
          <button className="btn ghost" onClick={() => add(-60)} aria-label="One minute less" disabled={total <= 60}>−1 min</button>
          <button className="btn ghost" onClick={() => add(60)} aria-label="One minute more">+1 min</button>
          <button className="btn ghost" onClick={reset} disabled={left === total && !running}>↺ Reset</button>
          <button className={`btn ${chimeOn ? 'bg-lime' : 'ghost'}`} aria-pressed={chimeOn} onClick={() => { primeAudio(); setChimeOn(!chimeOn) }}
            title="A quiet bell when time is up">🔔 Chime {chimeOn ? 'on' : 'off'}</button>
        </div>
      </div>
    </div>
  )
}

/* ---------- STAGE CHAT: keeps the newest line in view on the projector ---------- */
export function StageChat({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const main = el.closest('.ws-main') as HTMLElement | null
    if (!main) return
    let last = el.offsetHeight
    const ro = new ResizeObserver(() => {
      const h = el.offsetHeight
      if (h <= last) { last = h; return }
      last = h
      const over = el.getBoundingClientRect().bottom - main.getBoundingClientRect().bottom + 16
      if (over > 0) main.scrollBy({ top: over, behavior: reduce ? 'auto' : 'smooth' })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [reduce])
  return <div ref={ref} className="ws-chat">{children}</div>
}

/* ---------- small helpers ---------- */
export function Tap({ k, children, label, cls = '' }: { k: string; children: ReactNode; label: ReactNode; cls?: string }) {
  const [open, setOpen] = useStepState(k, false)
  return open
    ? <div className={cls}>{children}</div>
    : <button className={`btn ghost ws-tap ${cls}`} onClick={() => setOpen(true)}>{label}</button>
}
