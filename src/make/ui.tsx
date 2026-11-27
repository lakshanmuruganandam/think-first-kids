import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { Mood } from '../core'
import { Cast, CAST, type Who } from '../characters'
import BotArt from './BotArt'
import type { Design } from './parts'
import { scoreBand } from './logic'

/* ---------- a quick reaction bubble: the cast (or your bot) says something right now ---------- */
export type Speaker = Who | 'mybot'
export type Reaction = { who: Speaker; mood: Mood; text: ReactNode; k: number }

export function Say({ r, design, name }: { r: Reaction; design: Design; name: string }) {
  const reduce = useReducedMotion()
  const label = r.who === 'mybot' ? (name || 'Your bot') : CAST[r.who].name
  const color = r.who === 'mybot' ? 'var(--white)' : CAST[r.who].color
  return (
    <div className="mk-say" aria-live="polite">
      <div className="mk-say-face" aria-hidden>
        {r.who === 'mybot' ? <BotArt design={design} mood={r.mood} size={62} /> : <Cast who={r.who} size={64} mood={r.mood} decorative />}
      </div>
      <motion.div key={r.k} className="bubble mk-say-b" style={{ background: color }}
        initial={reduce ? { opacity: 0 } : { scale: .7, opacity: 0, rotate: -2 }} animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={reduce ? { duration: .15 } : { type: 'spring', stiffness: 520, damping: 22 }}>
        <b className="mk-say-who">{label}</b>
        <span>{r.text}</span>
      </motion.div>
    </div>
  )
}

/* ---------- safety score: a speedometer ---------- */
export function Gauge({ score, size = 220 }: { score: number; size?: number }) {
  const band = scoreBand(score)
  const a = -90 + (score / 100) * 180
  const arc = (from: number, to: number) => {
    const p = (deg: number) => { const r = (deg - 180) * Math.PI / 180; return `${100 + 80 * Math.cos(r)} ${100 + 80 * Math.sin(r)}` }
    return `M${p(from)}A80 80 0 0 1 ${p(to)}`
  }
  return (
    <div className="mk-gauge" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-label={`Safety score ${score} out of 100: ${band.label}`}>
      <svg viewBox="0 0 200 118" width={size} height={size * .59} aria-hidden>
        <path d={arc(0, 81)} stroke="#ff6b6b" strokeWidth="22" fill="none" />
        <path d={arc(81, 144)} stroke="#ffc93c" strokeWidth="22" fill="none" />
        <path d={arc(144, 180)} stroke="#3ddc97" strokeWidth="22" fill="none" />
        <path d="M9 100A91 91 0 0 1 191 100M31 100A69 69 0 0 1 169 100" stroke="#1d1b3a" strokeWidth="3.5" fill="none" />
        <path d="M9 100H31M169 100H191" stroke="#1d1b3a" strokeWidth="3.5" />
        <g className="mk-needle" style={{ transform: `rotate(${a}deg)` }}>
          <path d="M100 100L95 96L100 30L105 96Z" fill="#1d1b3a" stroke="#1d1b3a" strokeWidth="3" strokeLinejoin="round" />
        </g>
        <circle cx="100" cy="100" r="11" fill="#fff" stroke="#1d1b3a" strokeWidth="4" />
      </svg>
      <div className="mk-gauge-read">
        <b>{score}</b><small>/100</small>
        <span className="mk-gauge-band" style={{ background: band.color }}>{band.label}</span>
      </div>
    </div>
  )
}

/* ---------- training balance: a seesaw ---------- */
export function Seesaw({ city, village }: { city: number; village: number }) {
  const reduce = useReducedMotion()
  const tilt = Math.max(-14, Math.min(14, (village - city) * 3.5))
  const pile = (n: number, e: string) => Array.from({ length: n }, (_, i) => <span key={i} className="mk-see-chip">{e}</span>)
  return (
    <div className="mk-see" role="img" aria-label={`Balance: ${city} city school photos and ${village} village school photos`}>
      <motion.div className="mk-see-plank" initial={false} animate={{ rotate: tilt }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 9 }}>
        <div className="mk-see-pan l"><div className="mk-see-pile">{pile(city, '🏙️')}</div><span>City</span></div>
        <div className="mk-see-pan r"><div className="mk-see-pile">{pile(village, '🌳')}</div><span>Village</span></div>
      </motion.div>
      <div className="mk-see-base" aria-hidden />
    </div>
  )
}

/* ---------- a stamp ---------- */
export function Stamp({ ok, children }: { ok: boolean; children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.span className={`mk-stamp ${ok ? 'ok' : 'no'}`} initial={reduce ? { opacity: 0 } : { scale: 2.2, opacity: 0, rotate: -24 }}
      animate={{ scale: 1, opacity: 1, rotate: -8 }} transition={reduce ? { duration: .1 } : { type: 'spring', stiffness: 500, damping: 18 }}>
      {children}
    </motion.span>
  )
}
