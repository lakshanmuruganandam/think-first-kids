/* =========================================================
   CELEBRATE: confetti, brain-power sparks and level-up moments.
   celebrate(opts?)          confetti burst made of CSS shapes (any page can call it)
   flySparks(target, n)      little sparks fly from the tap (or screen centre) to an element
   MILESTONES / Power        Brainy's power-ups at 25, 50, 75 and 100 percent
   <PoweredBrainy powers />  Brainy wearing the powers earned so far
   <PowerIcon p on? />       tiny icon of one power
   <LevelUp m onClose />     the full-screen level-up moment (used by BrainProvider)
   Everything is decorative only and switches off for reduced motion.
   ========================================================= */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Brainy, Cast, type Who } from './characters'
import type { Mood } from './core'
import './hud.css'

const K = '#1d1b3a'

export type Power = 'bulb' | 'glasses' | 'cape' | 'crown'
export type Milestone = { at: number; power: Power; name: string; does: string; who: Who; mood: Mood; line: string }

export const MILESTONES: Milestone[] = [
  { at: 25, power: 'bulb', name: 'Idea Lightbulb', does: 'You think first, before you ask AI.', who: 'bolt', mood: 'wow', line: 'Ding! A lightbulb! You thought first, before asking me. Bright idea!' },
  { at: 50, power: 'glasses', name: 'Fact-check Glasses', does: 'You ask: how do you know?', who: 'ollie', mood: 'happy', line: 'Hoo! Fact-check glasses on. Now Brainy always asks: how do you know?' },
  { at: 75, power: 'cape', name: 'Hero Cape', does: 'You keep secrets safe and stand up for fair.', who: 'bolt', mood: 'happy', line: 'Whoa, a hero cape! Brainy keeps secrets safe and stands up for what is fair.' },
  { at: 100, power: 'crown', name: 'Boss Crown', does: 'Your brain is the boss. AI is the helper.', who: 'ollie', mood: 'wow', line: 'The Boss Crown! Your brain is the boss. AI is the helper. Hoo hoo!' },
]
export const powersAt = (level: number) => MILESTONES.filter(m => level >= m.at).map(m => m.power)

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* ---------------- shared DOM layer for confetti + sparks ---------------- */
function layer() {
  let el = document.getElementById('fx-layer')
  if (!el) {
    el = document.createElement('div')
    el.id = 'fx-layer'
    el.className = 'fx-layer'
    el.setAttribute('aria-hidden', 'true')
    document.body.appendChild(el)
  }
  return el
}
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]
const COLORS = ['var(--sun)', 'var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--grape)', 'var(--pink)', 'var(--lime)']
const SHAPES = ['dot', 'square', 'tri', 'star', 'ribbon', 'ring']

/** Confetti burst made of CSS shapes. Safe to call many times. No-op for reduced motion. */
export function celebrate(opts: { x?: number; y?: number; count?: number } = {}) {
  if (typeof document === 'undefined' || reduced()) return
  const host = layer()
  const W = window.innerWidth, H = window.innerHeight
  const x0 = opts.x ?? W / 2, y0 = opts.y ?? H * 0.42
  const n = opts.count ?? (W < 560 ? 44 : 80)
  const power = Math.min(1, Math.max(.55, W / 1200))
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i')
    const shape = pick(SHAPES)
    b.className = `cf cf-${shape}`
    const s = rnd(9, 17)
    b.style.cssText = `left:${x0}px;top:${y0}px;width:${shape === 'ribbon' ? s * .45 : s}px;height:${shape === 'ribbon' ? s * 1.5 : s}px;--c:${pick(COLORS)}`
    host.appendChild(b)
    const a = -Math.PI / 2 + rnd(-1.35, 1.35)
    const v = rnd(220, 620) * power
    const dx = Math.cos(a) * v, dy = Math.sin(a) * v
    const fall = rnd(320, 620), spin = rnd(-720, 720), sway = rnd(-60, 60)
    const anim = b.animate?.([
      { transform: 'translate(-50%,-50%) translate(0,0) rotate(0deg) scale(.4)', opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${dx * .8}px,${dy * .8}px) rotate(${spin * .3}deg) scale(1)`, opacity: 1, offset: .28 },
      { transform: `translate(-50%,-50%) translate(${dx + sway}px,${dy + fall * .55}px) rotate(${spin * .7}deg) scale(1)`, opacity: 1, offset: .7 },
      { transform: `translate(-50%,-50%) translate(${dx - sway}px,${dy + fall}px) rotate(${spin}deg) scale(.9)`, opacity: 0 },
    ], { duration: rnd(1500, 2300), delay: rnd(0, 120), easing: 'cubic-bezier(.12,.75,.35,1)', fill: 'both' })
    if (anim) anim.onfinish = () => b.remove()
    else b.remove()
  }
}

/* remember where the child last tapped, so sparks fly from their finger */
let lastTap = { x: 0, y: 0, t: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', e => { lastTap = { x: e.clientX, y: e.clientY, t: Date.now() } }, { capture: true, passive: true })
}
function sparkOrigin() {
  if (Date.now() - lastTap.t < 2500) return { x: lastTap.x, y: lastTap.y }
  const a = document.activeElement
  if (a && a !== document.body) {
    const r = a.getBoundingClientRect()
    if (r.width && r.bottom > 0 && r.top < window.innerHeight) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

/** Brain-power sparks flying into `target`. Resolves when the first spark lands (instantly for reduced motion). */
export function flySparks(target: Element | null, n = 10): Promise<void> {
  if (typeof document === 'undefined' || !target || reduced()) return Promise.resolve()
  const host = layer()
  const to = target.getBoundingClientRect()
  const tx = to.left + Math.min(to.width, 60) / 2 + 4, ty = to.top + to.height / 2
  const from = sparkOrigin()
  const base = 640
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i')
    b.className = `spark ${i % 3 === 0 ? 'spark-star' : ''}`
    const s = rnd(8, 15)
    b.style.cssText = `left:0;top:0;width:${s}px;height:${s}px;--c:${pick(['var(--sun)', 'var(--pink)', 'var(--mint)', 'var(--sky)'])}`
    host.appendChild(b)
    // burst outwards first, then curve into the HUD (quadratic bezier sampled into keyframes)
    const sx = from.x + rnd(-14, 14), sy = from.y + rnd(-14, 14)
    const ang = rnd(0, Math.PI * 2), r = rnd(50, 120)
    const cx = sx + Math.cos(ang) * r * 1.6, cy = sy + Math.sin(ang) * r * 1.6 - 40
    const steps = 10
    const frames: Keyframe[] = []
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, u = 1 - t
      const x = u * u * sx + 2 * u * t * cx + t * t * tx
      const y = u * u * sy + 2 * u * t * cy + t * t * ty
      const sc = k === 0 ? .2 : k < 3 ? 1.3 : 1 - t * .5
      frames.push({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${t * 360}deg) scale(${sc})`, opacity: k === steps ? .2 : 1 })
    }
    const anim = b.animate?.(frames, { duration: base + i * 22, delay: i * 30, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' })
    if (anim) anim.onfinish = () => b.remove()
    else b.remove()
  }
  return new Promise(res => window.setTimeout(res, base + 40))
}

/* ---------------- power icons + powered-up Brainy ---------------- */
export function PowerIcon({ p, on = true, size = 18 }: { p: Power; on?: boolean; size?: number }) {
  const sw = 2.2
  const fill = (c: string) => (on ? c : '#e7e3f3')
  const art = {
    bulb: <g stroke={K} strokeWidth={sw} strokeLinejoin="round"><path d="M7 13.5A6.4 6.4 0 1 1 17 13.5Q15.6 15 15.6 17H8.4Q8.4 15 7 13.5Z" fill={fill('#fff07a')} /><rect x="8.6" y="17" width="6.8" height="4" rx="1.4" fill={fill('#b9b6d3')} />{on && <path d="M10 11.5l1-2 1 2 1-2 1 2" fill="none" stroke="#ff9f1c" strokeWidth="1.6" strokeLinecap="round" />}</g>,
    glasses: <g stroke={K} strokeWidth={sw} fill={fill('#bdefff')}><circle cx="7" cy="13" r="4.6" /><circle cx="17" cy="13" r="4.6" /><path d="M11.4 12Q12 10.6 12.6 12M2.4 12L1 9.5M21.6 12L23 9.5" fill="none" strokeLinecap="round" /></g>,
    cape: <g stroke={K} strokeWidth={sw} strokeLinejoin="round"><path d="M8 4Q5 13 3 21Q12 19 21 21Q19 13 16 4Z" fill={fill('#8b5cf6')} /><path d="M8 4Q12 7 16 4" fill={fill('#6a3fd8')} /></g>,
    crown: <g stroke={K} strokeWidth={sw} strokeLinejoin="round"><path d="M3 19L2 7L8 12L12 4L16 12L22 7L21 19Z" fill={fill('#ffc93c')} />{on && <circle cx="12" cy="14.5" r="1.8" fill="#ff6b6b" strokeWidth="1.2" />}</g>,
  }[p]
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ overflow: 'visible', opacity: on ? 1 : .55 }}>{art}</svg>
}

const POWER_SPOT: Record<Power, [number, number]> = { bulb: [54, -18], glasses: [100, 96], cape: [100, 156], crown: [118, 8] }

/** Brainy wearing the powers. `fresh` pops in after a beat with a poof. Brainy itself stays still: wrap it to bob. */
export function PoweredBrainy({ size = 150, powers, fresh, mood = 'happy' }: { size?: number; powers: Power[]; fresh?: Power; mood?: Mood }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(!fresh)
  useEffect(() => {
    if (!fresh) return
    const t = window.setTimeout(() => setShown(true), reduce ? 0 : 420)
    return () => window.clearTimeout(t)
  }, [fresh, reduce])
  const list = shown ? powers : powers.filter(p => p !== fresh)
  const has = (p: Power) => list.includes(p)
  const popIn = reduce ? { initial: { opacity: 0 }, animate: { opacity: 1 } }
    : { initial: { scale: 0, rotate: -25, opacity: 0 }, animate: { scale: 1, rotate: 0, opacity: 1 }, transition: { type: 'spring' as const, stiffness: 320, damping: 11 } }
  const spot = fresh ? POWER_SPOT[fresh] : null
  return (
    <div className="pb" style={{ width: size, height: size }}>
      <Brainy size={size} mood={mood} still cape={has('cape')} crown={has('crown')} decorative />
      <svg className="pb-layer" viewBox="0 0 200 200" width={size} height={size} aria-hidden>
        <AnimatePresence>
          {has('glasses') && (
            <motion.g key="g" {...popIn}>
              <g stroke={K} strokeWidth="6" strokeLinecap="round" fill="none">
                <path d="M57 92L36 82M143 92L164 82" />
                <path d="M96 89Q100 83 104 89" />
              </g>
              <circle cx="78" cy="96" r="22" fill="#bdefff" fillOpacity=".28" stroke={K} strokeWidth="6" />
              <circle cx="122" cy="96" r="22" fill="#bdefff" fillOpacity=".28" stroke={K} strokeWidth="6" />
              <circle cx="78" cy="96" r="18.5" fill="none" stroke="#4cc9f0" strokeWidth="2.5" />
              <circle cx="122" cy="96" r="18.5" fill="none" stroke="#4cc9f0" strokeWidth="2.5" />
              <path d="M66 86Q70 80 77 79M110 86Q114 80 121 79" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity=".9" />
            </motion.g>
          )}
          {has('bulb') && (
            <motion.g key="b" {...popIn}>
              <circle className={reduce ? undefined : 'pb-glow'} cx="54" cy="-22" r="30" fill="#ffe96b" opacity=".45" />
              <g stroke={K} strokeWidth="4.5" strokeLinecap="round">
                <path d="M54 -48v-8M30 -40l-6-6M78 -40l6-6M24 -20h-8M84 -20h8" />
              </g>
              <path d="M44 -10A16 16 0 1 1 64 -10Q61 -6 61 -1H47Q47 -6 44 -10Z" fill="#fff07a" stroke={K} strokeWidth="4.5" strokeLinejoin="round" />
              <path d="M49 -16l2.5-6 2.5 6 2.5-6 2.5 6" fill="none" stroke="#ff9f1c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="46" y="-2" width="16" height="9" rx="3" fill="#b9b6d3" stroke={K} strokeWidth="4.5" />
              <path d="M45 -26Q46 -32 51 -34" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
            </motion.g>
          )}
        </AnimatePresence>
        {shown && spot && !reduce && (
          <g key={'poof' + fresh}>
            <circle className="pb-poof" cx={spot[0]} cy={spot[1]} r="34" fill="none" stroke="#ffc93c" strokeWidth="6" style={{ transformOrigin: `${spot[0]}px ${spot[1]}px` }} />
            {[0, 60, 120, 180, 240, 300].map(d => (
              <path key={d} className="pb-ray" d={`M${spot[0]} ${spot[1] - 40}v-14`} stroke={K} strokeWidth="5" strokeLinecap="round"
                style={{ transform: `rotate(${d}deg)`, transformOrigin: `${spot[0]}px ${spot[1]}px` }} />
            ))}
          </g>
        )}
      </svg>
    </div>
  )
}

/* ---------------- the level-up moment ---------------- */
export const LEVELUP_MS = 2700

export function LevelUp({ m, onClose }: { m: Milestone; onClose: () => void }) {
  const reduce = useReducedMotion()
  useEffect(() => {
    const t = window.setTimeout(onClose, LEVELUP_MS)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    // non-blocking: any tap closes it, and the tap still reaches the page underneath
    const tap = () => onClose()
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', tap, true)
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', tap, true) }
  }, [onClose])
  return (
    <motion.div className="lvl" role="status" aria-live="polite"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? .2 : .25 }}>
      {!reduce && <div className="lvl-burst" aria-hidden />}
      <motion.div className="lvl-card"
        initial={reduce ? { opacity: 0 } : { scale: .5, rotate: -8, y: 60 }}
        animate={reduce ? { opacity: 1 } : { scale: 1, rotate: -1.5, y: 0 }}
        exit={reduce ? { opacity: 0, transition: { duration: .2 } } : { scale: .85, opacity: 0, y: 20, transition: { duration: .2 } }}
        transition={reduce ? { duration: .2 } : { type: 'spring', stiffness: 260, damping: 16 }}>
        <span className="chip lvl-chip">Level up! Brain battery {m.at}%</span>
        <motion.div className="lvl-hero" animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}>
          <PoweredBrainy size={150} powers={powersAt(m.at)} fresh={m.power} mood="wow" />
        </motion.div>
        <h2 className="lvl-title">Brainy got the <span className="hl">{m.name}</span>!</h2>
        <p className="lvl-does">{m.does}</p>
        <div className="lvl-say">
          <span className="lvl-face"><Cast who={m.who} size={56} mood={m.mood} talking={!reduce} decorative /></span>
          <p className="lvl-bubble"><b>{m.who === 'bolt' ? 'Bolt' : 'Ollie'}:</b> {m.line}</p>
        </div>
        <div className="lvl-timer" aria-hidden><span style={{ animationDuration: `${LEVELUP_MS}ms` }} /></div>
        <small className="lvl-hint">Tap anywhere to keep going</small>
      </motion.div>
    </motion.div>
  )
}
