import { useMemo, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Bolt } from '../core'
import { Brainy, Ollie } from '../characters'
import { MAX_SCORE, QUESTIONS, SCORED } from './questions'
import { isRight, type Attempt } from './store'

/* =========================================================
   CHEERING: CSS-shape confetti + the whole cast celebrating.
   ========================================================= */
const CONF_COLS = ['var(--sun)', 'var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--grape)', 'var(--pink)', 'var(--lime)']
export function Confetti({ n = 34 }: { n?: number }) {
  const reduce = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: n }, (_, i) => ({
    left: Math.random() * 100, delay: Math.random() * .9, dur: 2.2 + Math.random() * 1.8,
    rot: Math.random() * 720 - 360, drift: Math.random() * 80 - 40,
    shape: ['sq', 'ci', 'tri', 'bar'][i % 4], col: CONF_COLS[i % CONF_COLS.length],
  })), [n])
  if (reduce) return null
  return (
    <div className="qz-confetti" aria-hidden>
      {bits.map((b, i) => (
        <motion.span key={i} className={`qz-bit ${b.shape}`} style={{ left: `${b.left}%`, ['--c' as string]: b.col }}
          initial={{ y: -40, x: 0, rotate: 0, opacity: 1 }} animate={{ y: 520, x: b.drift, rotate: b.rot, opacity: [1, 1, 0] }}
          transition={{ duration: b.dur, delay: b.delay, ease: 'easeIn' }} />
      ))}
    </div>
  )
}

export function CheerSquad({ size = 92 }: { size?: number }) {
  const reduce = useReducedMotion()
  const hop = (d: number) => reduce ? {} : { animate: { y: [0, -16, 0] }, transition: { repeat: Infinity, duration: .9, delay: d, ease: 'easeInOut' as const } }
  return (
    <div className="qz-squad" aria-hidden>
      <motion.div {...hop(0)}><Bolt size={size * .9} mood="wow" wave decorative /></motion.div>
      <motion.div {...hop(.15)}><Brainy size={size * 1.15} mood="wow" crown decorative /></motion.div>
      <motion.div {...hop(.3)}><Ollie size={size * .9} mood="wow" decorative /></motion.div>
    </div>
  )
}

/* ---------- animated before/after bars (SVG) ---------- */
export function BeforeAfterBars({ before, after, max, unit, label }: { before: number; after: number; max: number; unit: (v: number) => string; label: string }) {
  const reduce = useReducedMotion()
  const row = (name: string, v: number, cls: string, delay: number) => {
    const w = max ? Math.max(0, Math.min(1, v / max)) : 0
    return (
      <div className="qz-ba-row">
        <span className="qz-ba-name">{name}</span>
        <svg className="qz-ba-svg" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden>
          <rect x="0.5" y="1" width="99" height="18" rx="4" className="qz-ba-track" />
          <motion.rect x="0.5" y="1" height="18" rx="4" className={cls}
            initial={{ width: reduce ? w * 99 : 0 }} animate={{ width: w * 99 }} transition={{ duration: reduce ? 0 : 1.1, delay: reduce ? 0 : delay, ease: [.2, .8, .2, 1] }} />
        </svg>
        <span className="qz-ba-val">{unit(v)}</span>
      </div>
    )
  }
  return (
    <figure className="qz-ba" aria-label={`${label}: before ${unit(before)}, after ${unit(after)}`}>
      <figcaption>{label}</figcaption>
      {row('Before', before, 'qz-fill-before', .2)}
      {row('After', after, 'qz-fill-after', .9)}
    </figure>
  )
}

const starStr = (n: number) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n))

export function Results({ before, after, actions }: { before: Attempt; after: Attempt; actions: ReactNode }) {
  const diff = after.score - before.score
  const confDiff = after.conf - before.conf
  const grew = diff > 0 || (diff === 0 && confDiff > 0)
  const title = grew ? 'Your brain grew!' : 'Your brain is growing!'
  const line =
    diff > 0 ? `You got ${diff} more brain check${diff > 1 ? 's' : ''} right than before. That is real learning!`
      : after.score === MAX_SCORE ? 'All right, both times! Your brain was already the boss.'
        : diff === 0 ? 'You stayed strong! Every check you do makes your brain stronger.'
          : 'Brains grow in wiggles, not straight lines. Read the cards again and try once more!'
  return (
    <div className="qz-res">
      <Confetti />
      <CheerSquad />
      <h2 className="center qz-res-title">{title}</h2>
      <p className="center qz-res-line">{line}</p>

      <div className="qz-res-grid">
        <div className="sticker qz-res-card">
          <BeforeAfterBars before={before.score} after={after.score} max={MAX_SCORE} unit={v => `${v} of ${MAX_SCORE}`} label="🧠 Brain checks right" />
        </div>
        <div className="sticker qz-res-card">
          <div className="qz-conf">
            <span className="qz-conf-title">⭐ How sure you feel</span>
            <div className="qz-conf-row"><span>Before</span><span className="qz-conf-stars" aria-label={`${before.conf} of 5 stars`}>{starStr(before.conf)}</span></div>
            <div className="qz-conf-row"><span>After</span><span className="qz-conf-stars after" aria-label={`${after.conf} of 5 stars`}>{starStr(after.conf)}</span></div>
            <p className="qz-conf-note">{confDiff > 0 ? `+${confDiff} star${confDiff > 1 ? 's' : ''}! You feel braver.` : confDiff === 0 ? 'Same stars. Feeling steady is good too.' : 'Feeling careful is smart. Careful brains check things.'}</p>
          </div>
        </div>
      </div>

      <h3 className="center" style={{ marginTop: 28 }}>Your power cards</h3>
      <ul className="qz-cards">
        {SCORED.map(qi => {
          const q = QUESTIONS[qi]
          const ok = isRight(qi, after.a[qi])
          return (
            <li key={q.id} className={`qz-card ${ok ? 'ok' : 'grow'}`}>
              <span className="qz-card-ico" aria-hidden>{ok ? '✓' : '🌱'}</span>
              <span className="qz-card-t">{q.short}</span>
              {ok ? <span className="qz-card-s">Got it!</span> : <a className="qz-card-s" href={'#' + q.explain!.link}>Growing: visit {q.explain!.linkLabel.split(':')[0]} →</a>}
            </li>
          )
        })}
      </ul>
      <div className="qz-actions">{actions}</div>
    </div>
  )
}
