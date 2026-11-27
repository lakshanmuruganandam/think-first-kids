import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BrainIcon } from '../core'
import { CAST, Cast } from '../characters'
import { QUESTIONS } from './questions'
import { isRight, type Phase } from './store'

/* =========================================================
   ONE QUESTION PER SCREEN. A character asks in a chat bubble,
   the child taps a big picture button.
   BEFORE: no right or wrong shown, it just moves on.
   AFTER: scored questions show an explanation card with a link to the level.
   ========================================================= */
const TILE = ['bg-sky', 'bg-sun', 'bg-pink', 'bg-lime', 'bg-mint']

export function Progress({ idx, total }: { idx: number; total: number }) {
  const pct = Math.round(((idx + 1) / total) * 100)
  return (
    <div className="qz-prog">
      <div className="qz-prog-top">
        <span>Question {idx + 1} of {total}</span>
        <span aria-hidden>{'●'.repeat(idx + 1)}<span className="qz-prog-dim">{'●'.repeat(total - idx - 1)}</span></span>
      </div>
      <div className="qz-prog-bar" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={idx + 1} aria-label={`Question ${idx + 1} of ${total}`}>
        <motion.div className="qz-prog-fill" initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 140, damping: 20 }}>
          <span className="qz-prog-brain"><BrainIcon size={30} fill={pct} /></span>
        </motion.div>
      </div>
    </div>
  )
}

export function Ask({ idx, phase, value, onPick, onNext, onBack, onExit, exitLabel }: {
  idx: number; phase: Phase; value: number | null
  onPick: (v: number) => void; onNext: () => void; onBack: () => void; onExit: () => void; exitLabel: string
}) {
  const q = QUESTIONS[idx]
  const reduce = useReducedMotion()
  const [talking, setTalking] = useState(true)
  const timer = useRef<number | undefined>(undefined)
  // true while an auto-advance is on its way (so "Next one coming" is only shown when it really is)
  const [pending, setPending] = useState(false)
  useEffect(() => { setPending(false); window.clearTimeout(timer.current) }, [idx])
  const teach = phase === 'after' && !!q.correct && !!q.explain
  const locked = teach && value != null
  const last = idx === QUESTIONS.length - 1

  useEffect(() => {
    setTalking(true)
    const t = window.setTimeout(() => setTalking(false), Math.min(2600, 600 + q.text.length * 30))
    return () => window.clearTimeout(t)
  }, [idx, q.text.length])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const pick = (v: number) => {
    if (locked) return
    onPick(v)
    // BEFORE, or a question that does not teach: hop to the next screen by itself
    if (!teach && q.kind === 'choice') {
      window.clearTimeout(timer.current)
      setPending(true)
      timer.current = window.setTimeout(onNext, reduce ? 150 : 520)
    }
  }

  const c = CAST[q.who]
  const good = value != null && isRight(idx, value)

  return (
    <div className="qz-ask">
      <div className="qz-ask-top">
        <button type="button" className="qz-mini" onClick={onBack} disabled={idx === 0}>← Back</button>
        <span className={`chip qz-phase-chip ${phase}`}>{phase === 'before' ? 'Before' : 'After'}</span>
        <button type="button" className="qz-mini" onClick={onExit}>{exitLabel}</button>
      </div>
      <Progress idx={idx} total={QUESTIONS.length} />

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={idx} className="qz-asker"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, x: -40 }}
          transition={{ duration: .28 }}>
          <div className="qz-asker-who">
            <Cast who={q.who} size={84} mood={locked ? (good ? 'wow' : 'happy') : q.mood} talking={talking} decorative />
            <span className="qz-asker-name">{c.name}</span>
          </div>
          <motion.h2 className="bubble chat-b qz-q" style={{ background: c.color }} id={`qz-q-${idx}`}
            initial={reduce ? false : { scale: .6, rotate: -3 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 480, damping: 18 }}>
            {q.text}
          </motion.h2>
        </motion.div>
      </AnimatePresence>

      {q.kind === 'choice' ? (
        <div className={`qz-opts n${q.opts.length}`} role="group" aria-labelledby={`qz-q-${idx}`}>
          {q.opts.map((o, i) => {
            const on = value === i
            const mark = locked ? (q.correct!.includes(i) ? 'is-right' : on ? 'is-picked' : 'is-dim') : ''
            return (
              <motion.button key={`${idx}-${i}`} type="button" className={`qz-opt ${TILE[i % TILE.length]} ${on ? 'on' : ''} ${mark}`}
                aria-pressed={on} disabled={locked && !on && !q.correct!.includes(i)} onClick={() => pick(i)}
                initial={reduce ? false : { y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: reduce ? 0 : .08 + i * .05 }}
                whileTap={reduce || locked ? undefined : { scale: .94 }}>
                <span className="qz-opt-emo" aria-hidden>{o.emoji}</span>
                <span className="qz-opt-label">{o.label}</span>
                {locked && q.correct!.includes(i) && <span className="qz-opt-tick" aria-label="right answer">✓</span>}
              </motion.button>
            )
          })}
        </div>
      ) : (
        <Stars value={value} onPick={onPick} />
      )}

      <AnimatePresence>
        {locked && q.explain && (
          <motion.div className={`qz-explain ${good ? 'good' : 'grow'}`} aria-live="polite"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}>
            <div className="qz-explain-head">
              <span className="qz-stamp" aria-hidden>{good ? '✓' : '🌱'}</span>
              <b>{good ? 'Brain power! ' : 'Good try! '}{q.explain.right}</b>
            </div>
            <p>{q.explain.why}</p>
            <a className="qz-explain-link" href={'#' + q.explain.link}>Learn it in {q.explain.linkLabel} →</a>
          </motion.div>
        )}
      </AnimatePresence>

      {(locked || (q.kind === 'stars' && value != null) || (q.kind === 'choice' && !teach && value != null && !pending)) && (
        <div className="qz-next-row">
          <button type="button" className="btn big bg-mint qz-next" onClick={onNext} autoFocus>
            {last ? 'Finish ✓' : 'Next question →'}
          </button>
        </div>
      )}
      {!locked && q.kind === 'choice' && value != null && !teach && pending && (
        <p className="qz-hint" aria-live="polite">Got it! Next one coming…</p>
      )}
      {!locked && q.kind === 'choice' && value == null && (
        <p className="qz-hint">{phase === 'before' ? 'No wrong answers here. Just pick what you think!' : 'Tap your answer.'}</p>
      )}
    </div>
  )
}

function Stars({ value, onPick }: { value: number | null; onPick: (v: number) => void }) {
  const q = QUESTIONS[QUESTIONS.length - 1]
  const reduce = useReducedMotion()
  return (
    <div className="qz-stars-wrap">
      <div className="qz-stars" role="radiogroup" aria-label="How sure you feel, 1 to 5 stars">
        {[1, 2, 3, 4, 5].map(n => {
          const lit = value != null && n <= value
          return (
            <motion.button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}: ${q.opts[n - 1].label}`}
              className={`qz-star ${lit ? 'lit' : ''}`} onClick={() => onPick(n)}
              animate={lit && !reduce ? { scale: [1, 1.25, 1], rotate: [0, -12, 0] } : { scale: 1 }} transition={{ duration: .35, delay: (n - 1) * .04 }}>
              <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden>
                <path d="M24 4l6 13 14 1.6-10.5 9.6 3 14L24 35l-12.5 7.2 3-14L4 18.6 18 17z" fill={lit ? 'var(--sun)' : 'var(--white)'} stroke="var(--ink)" strokeWidth="3.5" strokeLinejoin="round" />
              </svg>
            </motion.button>
          )
        })}
      </div>
      <p className="qz-stars-label" aria-live="polite">{value ? `${value} star${value > 1 ? 's' : ''}: ${q.opts[value - 1].label}` : 'Tap a star. 1 = not yet, 5 = super sure.'}</p>
    </div>
  )
}
