import { useMemo, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Bolt, type Mood } from '../core'
import { Ollie } from '../characters'

/* =========================================================
   LAB ART: Bolt in a lab coat, Ollie the supervisor, bubbling flasks,
   CSS-shape confetti and rubber stamps. All inline SVG/CSS.
   ========================================================= */
const K = '#1d1b3a'

/** Bolt wearing a lab coat and goggles. Bolt is drawn `still` so the coat
    overlay lines up perfectly; the whole robot bobs as one piece instead. */
export function LabBolt({ size = 160, mood = 'happy', talking = false, label }: { size?: number; mood?: Mood; talking?: boolean; label?: string }) {
  const reduce = useReducedMotion()
  const anim = !reduce
  return (
    <motion.div className="lab-bolt" style={{ width: size, height: size * 1.1 }}
      role="img" aria-label={label ?? `Bolt the AI robot in a lab coat, looking ${mood}`}
      animate={anim ? (talking ? { y: [0, -6, 0], rotate: [0, -2, 2, 0] } : { y: [0, -6, 0] }) : undefined}
      transition={anim ? { repeat: Infinity, duration: talking ? .5 : 3.2, ease: 'easeInOut' } : undefined}>
      <Bolt size={size} mood={mood} still decorative />
      <svg className="lab-bolt-coat" width={size} height={size * 1.1} viewBox="0 0 200 220" aria-hidden style={{ overflow: 'visible' }}>
        {/* coat body */}
        <g stroke={K} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M60 150Q60 143 70 142L88 141L100 184L112 141L130 142Q140 143 140 150L144 204Q122 208 100 206Q78 208 56 204Z" fill="#ffffff" />
          {/* lapels */}
          <path d="M88 141L80 160L94 166Z" fill="#eef3ff" />
          <path d="M112 141L120 160L106 166Z" fill="#eef3ff" />
          <path d="M100 184V205" fill="none" strokeWidth="4" />
          {/* pocket + pens */}
          <path d="M66 176h18v14q0 4-4 4h-10q-4 0-4-4z" fill="#eef3ff" strokeWidth="3.5" />
          <path d="M70 176v-9" stroke="#ff6b6b" strokeWidth="5" />
          <path d="M77 176v-11" stroke="#4cc9f0" strokeWidth="5" />
        </g>
        <circle cx="104" cy="196" r="2.6" fill={K} />
        {/* name badge */}
        <g transform="translate(116 176) rotate(-6)">
          <rect x="0" y="0" width="22" height="13" rx="3" fill="#ffc93c" stroke={K} strokeWidth="2.5" />
          <path d="M5 6.5h12" stroke={K} strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* goggles pushed up on the forehead */}
        <g strokeLinejoin="round">
          <path d="M44 52Q100 40 156 52" fill="none" stroke={K} strokeWidth="11" strokeLinecap="round" />
          <path d="M44 52Q100 40 156 52" fill="none" stroke="#8b5cf6" strokeWidth="5" strokeLinecap="round" />
          <circle cx="79" cy="48" r="13" fill="#bdefff" stroke={K} strokeWidth="5" />
          <circle cx="121" cy="48" r="13" fill="#bdefff" stroke={K} strokeWidth="5" />
          <path d="M92 47Q100 42 108 47" fill="none" stroke={K} strokeWidth="5" />
          <path d="M73 43q3-4 8-4M115 43q3-4 8-4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    </motion.div>
  )
}

/** Ollie with a clipboard: the lab supervisor. */
export function OllieBoss({ size = 120, mood = 'think' }: { size?: number; mood?: Mood }) {
  return (
    <div className="lab-ollie" style={{ width: size }}>
      <Ollie size={size} mood={mood} />
      <svg className="lab-clip" viewBox="0 0 60 74" width={size * .34} aria-hidden>
        <rect x="4" y="8" width="52" height="62" rx="6" fill="#a0703c" stroke={K} strokeWidth="4" />
        <rect x="11" y="15" width="38" height="49" rx="3" fill="#fff" stroke={K} strokeWidth="3" />
        <rect x="18" y="3" width="24" height="12" rx="4" fill="#c9ced8" stroke={K} strokeWidth="3.5" />
        <path d="M17 28l4 4 7-8M17 42l4 4 7-8M33 30h10M33 44h10M17 56h26" fill="none" stroke={K} strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="chip lab-ollie-tag">Lab boss</span>
    </div>
  )
}

/** A bubbling flask. kind: cone (Erlenmeyer), round (round-bottom) or tube. */
export function Flask({ color = 'var(--mint)', kind = 'cone', size = 70, bubbles = 4, label }: {
  color?: string; kind?: 'cone' | 'round' | 'tube'; size?: number; bubbles?: number; label?: ReactNode
}) {
  const bub = useMemo(() => Array.from({ length: bubbles }, (_, i) => ({ l: 30 + ((i * 37) % 40), d: (i * .55) % 2.2, s: 5 + (i % 3) * 3 })), [bubbles])
  const glass = kind === 'cone'
    ? 'M36 6h28v8h-4v26l26 44q4 10-8 10H22q-12 0-8-10l26-44V14h-4z'
    : kind === 'round'
      ? 'M38 6h24v8h-4v22a30 30 0 1 1-16 0V14h-4z'
      : 'M38 4h24v8h-3v74a9 9 0 0 1-18 0V12h-3z'
  const liquid = kind === 'cone'
    ? 'M27 62h46l13 22q4 10-8 10H22q-12 0-8-10z'
    : kind === 'round'
      ? 'M22 58h56a30 30 0 1 1-56 0z'
      : 'M42 46h16v40a8 8 0 0 1-16 0z'
  const id = useMemo(() => 'fl' + Math.random().toString(36).slice(2, 7), [])
  return (
    <div className="lab-flask" style={{ width: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden style={{ overflow: 'visible' }}>
        <defs><clipPath id={id}><path d={glass} /></clipPath></defs>
        <path d={glass} fill="#f4fbff" />
        <g clipPath={`url(#${id})`}>
          <path d={liquid} fill={color} />
          <path d={liquid} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="4" strokeDasharray="10 70" />
        </g>
        <path d={glass} fill="none" stroke={K} strokeWidth="5" strokeLinejoin="round" />
        <path d={kind === 'tube' ? 'M46 20v40' : 'M45 22v14'} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".9" />
      </svg>
      <span className="lab-bubbles" aria-hidden>
        {bub.map((b, i) => <span key={i} style={{ left: `${b.l}%`, width: b.s, height: b.s, animationDelay: `${b.d}s`, borderColor: K }} />)}
      </span>
      {label && <span className="lab-flask-label">{label}</span>}
    </div>
  )
}

const COLORS = ['var(--sun)', 'var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--grape)', 'var(--pink)', 'var(--lime)']
/** Confetti made of CSS shapes. Bump `fire` to launch. */
export function Confetti({ fire }: { fire: number }) {
  const reduce = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    x: (Math.random() - .5) * 520, y: -(Math.random() * 200 + 80), r: Math.random() * 720 - 360,
    c: COLORS[i % COLORS.length], s: ['sq', 'ci', 'tri', 'strip'][i % 4], d: Math.random() * .2,
  })), [fire]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!fire || reduce) return null
  return (
    <div className="lab-confetti" aria-hidden key={fire}>
      {bits.map((b, i) => (
        <motion.span key={i} className={`lab-bit ${b.s}`} style={{ background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: .3 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 420], opacity: [1, 1, 0], rotate: b.r, scale: 1 }}
          transition={{ duration: 1.7, delay: b.d, ease: 'easeOut' }} />
      ))}
    </div>
  )
}

/** A rubber stamp that thumps onto the page. */
export function Stamp({ children, color = 'var(--coral)', tilt = -8 }: { children: ReactNode; color?: string; tilt?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.span className="lab-stamp" style={{ color, borderColor: color, rotate: tilt }}
      initial={reduce ? { opacity: 0 } : { scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      transition={reduce ? { duration: .15 } : { type: 'spring', stiffness: 520, damping: 16 }}>
      {children}
    </motion.span>
  )
}

/** Station heading used by every experiment. */
export function StationHead({ n, title, color, children }: { n: string; title: ReactNode; color: string; children?: ReactNode }) {
  return (
    <div className="lab-head">
      <div className={`lab-num ${color}`} aria-hidden>
        <span>{n}</span>
      </div>
      <div>
        <span className="chip">Experiment {n}</span>
        <h2 style={{ margin: '10px 0 6px' }}>{title}</h2>
        {children && <p className="lead" style={{ margin: 0 }}>{children}</p>}
      </div>
    </div>
  )
}
