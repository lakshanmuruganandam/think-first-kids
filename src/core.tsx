import { createContext, useCallback, useContext, useEffect, useInsertionEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { SOURCES } from './sources'
import { celebrate, flySparks, LevelUp, MILESTONES, PowerIcon, PoweredBrainy, powersAt, type Milestone, type Power } from './celebrate'
import { playSfx, useSound } from './sfx'
import './hud.css'

/* =========================================================
   ROUTER: tiny hash router. Routes: '/', '/meet', '/wrong', '/wise', '/play', '/pledge', '/grownups', '/sources'
   ========================================================= */
export function useRoute() {
  const get = () => (window.location.hash.replace(/^#/, '') || '/').split('?')[0]
  const [route, setRoute] = useState(get)
  useEffect(() => {
    const on = () => { setRoute(get()); window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
export const go = (path: string) => { window.location.hash = path }

/* =========================================================
   BRAIN BATTERY: the signature mechanic.
   Your own brain power charges when you think first, check, question and protect.
   charge(id, amount, msg): each id counts once, so replays don't farm points.
   New points: a "ding", sparks fly into the HUD, the HUD bumps.
   At 25 / 50 / 75 / 100 percent Brainy grows a power (see src/celebrate.tsx); each fires once
   (remembered in localStorage 'thinkfirst.milestones'). Sound lives in src/sfx.ts (off by default).
   ========================================================= */
type Brain = {
  level: number; charge: (id: string, amount: number, msg?: string) => void; earned: (id: string) => boolean; reset: () => void
  /** Brainy's unlocked power-ups, in order: 'bulb' | 'glasses' | 'cape' | 'crown' */
  powers: Power[]
}
const BrainCtx = createContext<Brain | null>(null)
/* internal: lets the HUD tell the provider where it is, and hear when to bump */
type Fx = { hud: { current: HTMLElement | null }; bump: { k: number; n: number } }
const FxCtx = createContext<Fx>({ hud: { current: null }, bump: { k: 0, n: 0 } })
const KEY = 'thinkfirst.brain.v1'
const MKEY = 'thinkfirst.milestones'

function load(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} }
}
function loadFired(): number[] {
  try { const v = JSON.parse(localStorage.getItem(MKEY) || '[]'); return Array.isArray(v) ? v.filter(n => typeof n === 'number') : [] } catch { return [] }
}
function saveFired(xs: number[]) {
  try { localStorage.setItem(MKEY, JSON.stringify(xs)) } catch { /* private mode */ }
}

type Toast = { msg: string; n: number; good: boolean; fresh: boolean; k: number }

export function BrainProvider({ children }: { children: ReactNode }) {
  const [log, setLog] = useState<Record<string, number>>(load)
  const logRef = useRef(log)
  const [toast, setToast] = useState<Toast | null>(null)
  const [bump, setBump] = useState({ k: 0, n: 0 })
  const [lvlUp, setLvlUp] = useState<Milestone | null>(null)
  const t = useRef<number | undefined>(undefined)
  const hud = useRef<HTMLElement | null>(null)
  const fired = useRef<number[]>(loadFired())
  const firstRun = useRef(true)
  const reduce = useReducedMotion()
  const level = Math.max(0, Math.min(100, Object.values(log).reduce((a, b) => a + b, 0)))

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(log)) } catch { /* private mode */ } }, [log])

  const charge = useCallback((id: string, amount: number, msg?: string) => {
    const fresh = !(id in logRef.current)
    if (fresh) {
      logRef.current = { ...logRef.current, [id]: amount }
      setLog(logRef.current)
    }
    if (msg) {
      window.clearTimeout(t.current)
      setToast(p => ({ msg, n: amount, good: amount >= 0, fresh, k: (p?.k ?? 0) + 1 }))
      t.current = window.setTimeout(() => setToast(null), 2400)
    }
    if (fresh && amount > 0) {
      playSfx('ding')
      flySparks(hud.current, Math.max(6, Math.min(14, 4 + amount))).then(() => setBump(b => ({ k: b.k + 1, n: amount })))
    }
  }, [])
  const earned = useCallback((id: string) => id in log, [log])
  const reset = useCallback(() => {
    logRef.current = {}
    setLog({})
    fired.current = []
    saveFired([])
    setLvlUp(null)
  }, [])

  // milestones: fire each once. Levels already reached before this page loaded are marked quietly.
  useEffect(() => {
    const crossed = MILESTONES.filter(m => level >= m.at && !fired.current.includes(m.at))
    const quiet = firstRun.current
    firstRun.current = false
    if (!crossed.length) return
    fired.current = [...fired.current, ...crossed.map(m => m.at)]
    saveFired(fired.current)
    if (quiet) return
    const top = crossed[crossed.length - 1]
    // let the sparks land first; not cleared on re-render so a quick second charge can't swallow it
    window.setTimeout(() => {
      setLvlUp(top)
      playSfx('levelup')
      celebrate()
    }, reduce ? 0 : 720)
  }, [level, reduce])
  const closeLvl = useCallback(() => setLvlUp(null), [])

  const powers = useMemo(() => powersAt(level), [level])
  const value = useMemo(() => ({ level, charge, earned, reset, powers }), [level, charge, earned, reset, powers])
  const fx = useMemo(() => ({ hud, bump }), [bump])

  return (
    <BrainCtx.Provider value={value}>
      <FxCtx.Provider value={fx}>
        {children}
        <AnimatePresence>
          {toast && (
            <motion.div key={toast.k} className={`toast ${toast.good ? 'bg-mint' : 'bg-coral'}`} role="status"
              initial={reduce ? { opacity: 0 } : { y: 20, opacity: 0, scale: .9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 10, opacity: 0 }}>
              {toast.fresh
                ? <><b className="toast-n">{toast.good ? '+' : ''}{toast.n}</b> brain power: {toast.msg}</>
                : <>{toast.msg} <span className="toast-old">already in your battery</span></>}
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {lvlUp && <LevelUp key={lvlUp.at} m={lvlUp} onClose={closeLvl} />}
        </AnimatePresence>
      </FxCtx.Provider>
    </BrainCtx.Provider>
  )
}
export function useBrain() {
  const b = useContext(BrainCtx)
  if (!b) throw new Error('BrainProvider missing')
  return b
}

export function BrainHUD() {
  const { level, reset, powers } = useBrain()
  const fx = useContext(FxCtx)
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [sound, setSound] = useSound()
  const btn = useRef<HTMLButtonElement>(null)
  const pop = useRef<HTMLDivElement>(null)
  const controls = useAnimationControls()
  const reduce = useReducedMotion()
  const next = MILESTONES.find(m => m.at > level)

  useEffect(() => { fx.hud.current = btn.current; return () => { fx.hud.current = null } }, [fx.hud])
  useEffect(() => {
    if (!fx.bump.k || reduce) return
    void controls.start({ scale: [1, 1.24, .9, 1.07, 1], rotate: [0, -5, 3, -1, 0], transition: { duration: .62, ease: 'easeOut' } })
  }, [fx.bump.k, reduce, controls])

  const close = useCallback((refocus = false) => {
    setOpen(false); setConfirm(false)
    if (refocus) btn.current?.focus()
  }, [])
  useEffect(() => {
    if (!open) return
    pop.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(true) }
    const down = (e: PointerEvent) => {
      const n = e.target as Node
      if (!pop.current?.contains(n) && !btn.current?.contains(n)) close()
    }
    window.addEventListener('keydown', key)
    document.addEventListener('pointerdown', down)
    return () => { window.removeEventListener('keydown', key); document.removeEventListener('pointerdown', down) }
  }, [open, close])

  const doReset = () => { reset(); setConfirm(false); playSfx('pop'); btn.current?.focus(); setOpen(false) }

  return (
    <>
      <motion.button ref={btn} className={`hud ${open ? 'is-open' : ''}`} animate={controls} onClick={() => { setOpen(o => !o); setConfirm(false); playSfx('pop') }}
        aria-expanded={open} aria-controls="brain-pop" aria-haspopup="dialog"
        aria-label={`Brain battery ${level}%${powers.length ? `, with ${powers.length} power${powers.length > 1 ? 's' : ''}` : ''}. Open the brain menu.`}>
        <BrainIcon size={38} fill={level} />
        <span className="hud-label"><small>Brain battery</small> {level}%</span>
        <span className="hud-meter" aria-hidden><motion.span className="hud-fill" style={{ display: 'block' }} animate={{ width: `${level}%` }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} /></span>
        {powers.length > 0 && <span className="hud-powers" aria-hidden>{powers.map(p => <PowerIcon key={p} p={p} size={17} />)}</span>}
        <AnimatePresence>
          {fx.bump.k > 0 && !reduce && (
            <motion.span key={fx.bump.k} className="hud-plus" aria-hidden initial={{ y: 0, opacity: 0, scale: .6 }}
              animate={{ y: -34, opacity: [0, 1, 1, 0], scale: 1 }} transition={{ duration: 1.1, ease: 'easeOut' }}>+{fx.bump.n}</motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div ref={pop} id="brain-pop" className="hud-pop" role="dialog" aria-label="Your brain battery" tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: .95 }} transition={reduce ? { duration: .15 } : { type: 'spring', stiffness: 420, damping: 28 }}>
            <button className="hud-x" aria-label="Close the brain menu" onClick={() => close(true)}>✕</button>
            <div className="hud-pop-head">
              <div className="hud-pop-brainy"><PoweredBrainy size={82} powers={powers} mood={level >= 100 ? 'wow' : 'happy'} /></div>
              <div>
                <small className="hud-pop-kicker">Brain battery</small>
                <b className="hud-pop-level">{level}%</b>
                <span className="hud-pop-meter" aria-hidden><span style={{ width: `${level}%` }} /></span>
              </div>
            </div>
            <ul className="hud-slots" aria-label="Brainy's powers">
              {MILESTONES.map(m => {
                const on = level >= m.at
                return (
                  <li key={m.at} className={on ? 'on' : ''} title={m.name}>
                    <PowerIcon p={m.power} on={on} size={26} />
                    <span>{on ? m.name.split(' ').pop() : `${m.at}%`}</span>
                    <span className="sr">{m.name}: {on ? 'unlocked' : `unlocks at ${m.at} percent`}</span>
                  </li>
                )
              })}
            </ul>
            <p className="hud-next">
              {next
                ? <>Next power: <b>{next.name}</b> at {next.at}%. Just <b>{next.at - level}</b> more!</>
                : <>All powers unlocked. <b>Your brain is the boss!</b></>}
            </p>
            <a href="#/pledge" className="btn bg-sun hud-badge" onClick={() => close()}>🏅 See my badge</a>
            <div className="hud-row">
              <span id="hud-sound-l">Sound effects</span>
              <button role="switch" aria-checked={sound} aria-labelledby="hud-sound-l" className="hud-switch" onClick={() => setSound(!sound)}>
                <span className="hud-knob" aria-hidden>{sound ? '🔊' : '🔈'}</span><span className="hud-sw-t" aria-hidden>{sound ? 'On' : 'Off'}</span>
              </button>
            </div>
            <AnimatePresence initial={false} mode="wait">
              {confirm ? (
                <motion.div key="c" className="hud-confirm" role="group" aria-label="Start over?" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <p><b>Start over?</b> Your brain battery goes back to 0 and Brainy's powers hide again.</p>
                  <div className="hud-confirm-btns">
                    <button className="btn ghost" autoFocus onClick={() => setConfirm(false)}>No, keep it</button>
                    <button className="btn bg-coral" onClick={doReset}>Yes, start over</button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <button className="hud-reset" onClick={() => setConfirm(true)}>↺ Start over</button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/* =========================================================
   MASCOTS (inline SVG, no images needed)
   Bolt = the AI helper robot. Mood changes face. 'oops' = confidently wrong.
   Brain = you. Fill = brain battery level.
   ========================================================= */
export type Mood = 'happy' | 'think' | 'oops' | 'wow' | 'sad'
/* ---- Bolt helper markup ----
   Idle life is CSS (blink, bob, antenna glow, talking mouth) injected once,
   plus SMIL for the waving arm. Everything switches off for reduced motion or `still`. */
const BOLT_CSS = `
.bt-bob{animation:bt-bob 3.2s ease-in-out infinite}
@keyframes bt-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.bt-blink{transform-box:fill-box;transform-origin:center;animation:bt-blink 4.4s infinite}
@keyframes bt-blink{0%,91%,97%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}}
.bt-glow{transform-box:fill-box;transform-origin:center;animation:bt-glow 1.9s ease-in-out infinite}
@keyframes bt-glow{0%,100%{opacity:.2;transform:scale(.75)}50%{opacity:.7;transform:scale(1.25)}}
.bt-talk{transform-box:fill-box;transform-origin:center;animation:bt-talk .19s ease-in-out infinite alternate}
@keyframes bt-talk{from{transform:scaleY(.28)}to{transform:scaleY(1.08)}}
.bt-pop{transform-box:fill-box;transform-origin:center bottom;animation:bt-pop 1.2s ease-in-out infinite}
@keyframes bt-pop{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.12) rotate(6deg)}}
.bt-drip{animation:bt-drip 1.6s ease-in-out infinite}
@keyframes bt-drip{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
`
const BT = { ink: '#1d1b3a', sky: '#4cc9f0', skyD: '#2a9fd2', grape: '#8b5cf6', grapeD: '#6a3fd8', sun: '#ffc93c', visor: '#2b2862', cyan: '#8ff0ff', pink: '#ff8fcf', mouth: '#ff6b8f', drop: '#bdefff' }
const btStar = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x + r * .22} ${y - r * .22} ${x + r} ${y}Q${x + r * .22} ${y + r * .22} ${x} ${y + r}Q${x - r * .22} ${y + r * .22} ${x - r} ${y}Q${x - r * .22} ${y - r * .22} ${x} ${y - r}Z`
const btDrop = (x: number, y: number, s: number) => `M${x} ${y - s * 1.8}Q${x + s * 1.1} ${y - s * .3} ${x + s} ${y + s * .2}A${s} ${s} 0 1 1 ${x - s} ${y + s * .2}Q${x - s * 1.1} ${y - s * .3} ${x} ${y - s * 1.8}Z`
type BtArm = { d: string; hx: number; hy: number; front?: boolean }
const BT_ARMS: Record<Mood, { L: BtArm; R: BtArm }> = {
  happy: { L: { d: 'M66 162Q44 166 36 184', hx: 35, hy: 187 }, R: { d: 'M134 162Q156 166 164 184', hx: 165, hy: 187 } },
  think: { L: { d: 'M66 164Q48 174 44 190', hx: 44, hy: 193 }, R: { d: 'M134 166Q166 170 150 146', hx: 146, hy: 142, front: true } },
  oops: { L: { d: 'M66 162Q44 160 32 148', hx: 30, hy: 146 }, R: { d: 'M134 160Q182 150 176 88', hx: 174, hy: 84, front: true } },
  wow: { L: { d: 'M66 158Q38 150 32 118', hx: 31, hy: 114 }, R: { d: 'M134 158Q162 150 168 118', hx: 169, hy: 114 } },
  sad: { L: { d: 'M66 166Q58 182 62 198', hx: 62, hy: 200 }, R: { d: 'M134 166Q142 182 138 198', hx: 138, hy: 200 } },
}

export function Bolt({ size = 160, mood = 'happy', wave = false, talking = false, still = false, decorative = false }: {
  size?: number; mood?: Mood; wave?: boolean
  /** animates the mouth like it is speaking */
  talking?: boolean
  /** turn off all idle animation (e.g. for print or static lists) */
  still?: boolean
  /** hide from screen readers when a visible name is already next to it */
  decorative?: boolean
}) {
  const reduce = useReducedMotion()
  const anim = !reduce && !still
  const compact = size < 72
  const sw = compact ? 6.5 : 5
  const K = BT.ink
  const [delay] = useState(() => `${-(Math.random() * 4).toFixed(2)}s`)
  useInsertionEffect(() => {
    if (typeof document === 'undefined' || document.getElementById('bolt-css')) return
    const el = document.createElement('style')
    el.id = 'bolt-css'
    el.textContent = BOLT_CSS
    document.head.appendChild(el)
  }, [])

  // arms: wave raises the free arm and swings it from the shoulder
  const pose = BT_ARMS[mood]
  const waveR = wave && mood !== 'think' && mood !== 'oops'
  const waveL = wave && !waveR
  const L: BtArm = waveL ? { d: 'M66 160Q38 158 32 132', hx: 31, hy: 128 } : pose.L
  const R: BtArm = waveR ? { d: 'M134 160Q162 158 168 132', hx: 169, hy: 128 } : pose.R
  const arm = (a: BtArm, swing: 0 | 1 | -1) => (
    <g>
      {swing !== 0 && anim && (
        <animateTransform attributeName="transform" type="rotate" dur="1.4s" repeatCount="indefinite"
          values={swing > 0 ? '0 134 160;-18 134 160;6 134 160;-18 134 160;0 134 160' : '0 66 160;18 66 160;-6 66 160;18 66 160;0 66 160'} />
      )}
      <path d={a.d} stroke={K} strokeWidth={12 + sw * 2} fill="none" strokeLinecap="round" />
      <path d={a.d} stroke={BT.grape} strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={a.hx} cy={a.hy} r={10.5} fill={BT.grape} stroke={K} strokeWidth={sw} />
      {!compact && <circle cx={a.hx - 3.5} cy={a.hy - 3.5} r={2.6} fill="#fff" opacity=".55" />}
    </g>
  )
  const armL = arm(L, waveL ? -1 : 0)
  const armR = arm(R, waveR ? 1 : 0)

  // face on the visor: glowing eyes + mouth
  const W = '#ffffff'
  const eyes = {
    happy: <g stroke={W} strokeWidth={compact ? 9 : 8} strokeLinecap="round" fill="none"><path d="M68 100Q78 82 88 100" /><path d="M112 100Q122 82 132 100" /></g>,
    think: <g fill={W}><ellipse cx="83" cy="90" rx="7.5" ry="11" /><path d="M116 88h18v4a9 9 0 0 1-18 0z" /></g>,
    oops: <g fill={W}><circle cx="78" cy="94" r="12.5" /><ellipse cx="123" cy="96" rx="6.5" ry="8.5" /><circle cx="82" cy="90" r="3.2" fill={BT.visor} /></g>,
    wow: <g fill={W}><circle cx="78" cy="94" r="14" /><circle cx="122" cy="94" r="14" /><path d={btStar(82, 90, 5.5)} fill={BT.visor} /><path d={btStar(126, 90, 5.5)} fill={BT.visor} /></g>,
    sad: <g fill={W}><path d="M70 94L86 88V101Q86 108 78 108Q70 108 70 101Z" /><path d="M130 94L114 88V101Q114 108 122 108Q130 108 130 101Z" /></g>,
  }[mood]
  const mouthStroke = { stroke: BT.cyan, strokeWidth: compact ? 5 : 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const mouth = talking
    ? <ellipse className={anim ? 'bt-talk' : undefined} cx="100" cy="120" rx="9" ry="7.5" fill={BT.mouth} {...mouthStroke} />
    : {
      happy: <path d="M85 113Q100 131 115 113Z" fill={BT.mouth} {...mouthStroke} />,
      think: <path d="M97 121Q105 116 114 119" fill="none" {...mouthStroke} />,
      oops: <path d="M82 116Q88 123 94 117Q100 111 106 117Q112 123 118 115" fill="none" {...mouthStroke} />,
      wow: <ellipse cx="100" cy="121" rx="7" ry="9" fill={BT.mouth} {...mouthStroke} />,
      sad: <path d="M88 125Q100 113 112 125" fill="none" {...mouthStroke} />,
    }[mood]

  const sadAntenna = mood === 'sad'
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined} aria-label={decorative ? undefined : `Bolt the AI robot, looking ${mood}`} style={{ overflow: 'visible' }}>
      <g className={anim ? 'bt-bob' : undefined} style={{ animationDelay: delay }} strokeLinejoin="round" strokeLinecap="round">
        {/* legs + feet */}
        <g stroke={K} strokeWidth={sw}>
          <rect x="78" y="188" width="15" height="16" rx="4" fill={BT.skyD} />
          <rect x="107" y="188" width="15" height="16" rx="4" fill={BT.skyD} />
          <path d="M70 212a14 9 0 0 1 28 0z" fill={BT.grape} />
          <path d="M102 212a14 9 0 0 1 28 0z" fill={BT.grape} />
        </g>
        {/* arms that sit behind the body */}
        {!L.front && armL}
        {!R.front && armR}
        {/* torso with shade + chest light */}
        <rect x="62" y="144" width="76" height="52" rx="20" fill={BT.skyD} />
        <rect x="62" y="144" width="70" height="46" rx="18" fill={BT.sky} />
        <rect x="62" y="144" width="76" height="52" rx="20" fill="none" stroke={K} strokeWidth={sw} />
        <circle cx="100" cy="170" r="11.5" fill={BT.sun} stroke={K} strokeWidth={sw - 1} />
        {!compact && <path d="M102.5 161.5L94.5 171.5H100.5L97.5 179L106 168H100Z" fill={K} />}
        {/* antenna */}
        <g>
          <rect x="90" y="34" width="20" height="10" rx="4" fill={BT.grape} stroke={K} strokeWidth={sw - 1} />
          <path d={sadAntenna ? 'M100 38Q100 24 113 21' : 'M100 38V22'} fill="none" stroke={K} strokeWidth={sw} />
          {!sadAntenna && <circle className={anim ? 'bt-glow' : undefined} cx="100" cy="15" r="19" fill={BT.sun} opacity={anim ? undefined : .35} />}
          <circle cx={sadAntenna ? 119 : 100} cy={sadAntenna ? 22 : 15} r={sadAntenna ? 8.5 : 10.5} fill={sadAntenna ? '#e2bd5a' : BT.sun} stroke={K} strokeWidth={sw} />
          {!compact && <circle cx={sadAntenna ? 116 : 96.5} cy={sadAntenna ? 19 : 11.5} r="3" fill="#fff" opacity=".85" />}
          {mood === 'wow' && <g stroke={K} strokeWidth={sw - 1} fill="none"><path d="M78 10l-8-4M122 10l8-4M100-6v-7" /></g>}
        </g>
        {/* ears */}
        <g stroke={K} strokeWidth={sw}>
          <rect x="13" y="76" width="22" height="40" rx="11" fill={BT.grape} />
          <rect x="165" y="76" width="22" height="40" rx="11" fill={BT.grape} />
        </g>
        {!compact && <><circle cx="21" cy="90" r="3.5" fill={BT.sun} /><circle cx="179" cy="90" r="3.5" fill={BT.sun} /></>}
        {/* head: shade, base, outline, shine */}
        <rect x="27" y="40" width="146" height="108" rx="44" fill={BT.skyD} />
        <rect x="27" y="40" width="139" height="100" rx="42" fill={BT.sky} />
        <rect x="27" y="40" width="146" height="108" rx="44" fill="none" stroke={K} strokeWidth={sw} />
        {!compact && <><path d="M44 78Q45 58 64 50" fill="none" stroke="#fff" strokeWidth="6" opacity=".75" /><circle cx="42" cy="92" r="3.2" fill="#fff" opacity=".75" /></>}
        {/* visor */}
        <rect x="43" y="58" width="114" height="78" rx="30" fill={BT.visor} stroke={K} strokeWidth={sw} />
        {!compact && <path d="M128 66Q144 66 148 80" fill="none" stroke="#fff" strokeWidth="5" opacity=".22" />}
        <ellipse cx="60" cy="116" rx="8" ry="5" fill={BT.pink} opacity=".9" />
        <ellipse cx="140" cy="116" rx="8" ry="5" fill={BT.pink} opacity=".9" />
        <g className={anim && mood !== 'happy' ? 'bt-blink' : undefined} style={{ animationDelay: delay }}>{eyes}</g>
        {mouth}
        {/* arms in front (hand on chin, scratching head) */}
        {L.front && armL}
        {R.front && armR}
        {/* mood extras */}
        {mood === 'sad' && <path d={btDrop(70, 121, 4.5)} fill={BT.cyan} stroke={K} strokeWidth={2.5} />}
        {mood === 'think' && (
          <g fill="#fff" stroke={K} strokeWidth={sw - 1.5}>
            <circle cx="150" cy="34" r="4.5" /><circle cx="163" cy="22" r="6" /><circle cx="181" cy="9" r="8" />
          </g>
        )}
        {mood === 'oops' && (
          <>
            <g className={anim ? 'bt-drip' : undefined}><path d={btDrop(34, 46, 7)} fill={BT.drop} stroke={K} strokeWidth={sw - 1.5} /></g>
            <g className={anim ? 'bt-pop' : undefined}>
              <text x="140" y="34" fontFamily="Fredoka, 'Baloo 2', system-ui, sans-serif" fontWeight="700" fontSize="40"
                fill="#ff6b6b" stroke={K} strokeWidth={compact ? 4 : 3} paintOrder="stroke" strokeLinejoin="round">?!</text>
            </g>
          </>
        )}
        {mood === 'wow' && (
          <g fill={BT.sun} stroke={K} strokeWidth={sw - 2}>
            <path d={btStar(20, 40, 11)} /><path d={btStar(186, 54, 8)} />{!compact && <path d={btStar(176, 26, 5)} />}
          </g>
        )}
      </g>
    </svg>
  )
}

export function BrainIcon({ size = 48, fill = 100 }: { size?: number; fill?: number }) {
  const h = 76 * (Math.max(0, Math.min(100, fill)) / 100)
  const id = useMemo(() => 'bclip' + Math.random().toString(36).slice(2, 8), [])
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <clipPath id={id}><path d="M50 14c-8-8-24-6-27 6-12 1-18 14-11 24-7 9-2 24 10 25 2 12 18 18 28 9 10 9 26 3 28-9 12-1 17-16 10-25 7-10 1-23-11-24-3-12-19-14-27-6z" /></clipPath>
      </defs>
      <path d="M50 14c-8-8-24-6-27 6-12 1-18 14-11 24-7 9-2 24 10 25 2 12 18 18 28 9 10 9 26 3 28-9 12-1 17-16 10-25 7-10 1-23-11-24-3-12-19-14-27-6z" fill="#ffd6ea" />
      <rect x="0" y={88 - h} width="100" height={h + 12} fill="#ff8fcf" clipPath={`url(#${id})`} />
      <path d="M50 14c-8-8-24-6-27 6-12 1-18 14-11 24-7 9-2 24 10 25 2 12 18 18 28 9 10 9 26 3 28-9 12-1 17-16 10-25 7-10 1-23-11-24-3-12-19-14-27-6z" fill="none" stroke="#1d1b3a" strokeWidth="5" strokeLinejoin="round" />
      <path d="M50 16v62M30 34c6 0 10 4 10 10M70 34c-6 0-10 4-10 10M26 58c6-2 12 0 14 6M74 58c-6-2-12 0-14 6" fill="none" stroke="#1d1b3a" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

/* =========================================================
   CITE: a small source pill linking to the source page
   ========================================================= */
export function Cite({ id, n }: { id: keyof typeof SOURCES | string; n?: string }) {
  const s = SOURCES[id]
  if (!s) return null
  if (!s.url) return <span className="cite" title={s.label}>{n ?? 'source'}</span>
  return <a className="cite" href={s.url} target="_blank" rel="noreferrer" title={s.label}>{n ?? 'source'} ↗</a>
}

/* =========================================================
   GUESS GATE: the "think first" interaction.
   The real answer stays locked until the reader makes a guess.
   ========================================================= */
export function GuessGate({ id, question, options, answer, reveal, color = 'bg-sun' }: {
  id: string; question: ReactNode; options: string[]; answer: number; reveal: ReactNode; color?: string
}) {
  const [pick, setPick] = useState<number | null>(null)
  const { charge } = useBrain()
  const choose = (i: number) => {
    if (pick !== null) return
    setPick(i)
    charge('gate:' + id, i === answer ? 4 : 2, i === answer ? 'great guess!' : 'you guessed first, nice!')
  }
  return (
    <div className={`sticker ${color}`}>
      <div className="chip" style={{ marginBottom: 12 }}>Guess first</div>
      <h3 style={{ marginBottom: 14 }}>{question}</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {options.map((o, i) => {
          const state = pick === null ? '' : i === answer ? 'bg-mint' : i === pick ? 'bg-coral' : 'bg-paper'
          return (
            <button key={i} className={`btn ${state || 'ghost'}`} style={{ fontSize: '1rem', minHeight: 46, padding: '10px 18px', opacity: pick !== null && i !== answer && i !== pick ? .55 : 1 }}
              onClick={() => choose(i)} aria-pressed={pick === i} disabled={pick !== null && pick !== i && i !== answer}>
              {o}{pick !== null && i === answer ? ' ✓' : ''}
            </button>
          )
        })}
      </div>
      <AnimatePresence>
        {pick !== null && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ overflow: 'hidden' }}>
            <div className="sticker" style={{ marginTop: 16, boxShadow: 'var(--pop-sm)' }}>{reveal}</div>
          </motion.div>
        )}
      </AnimatePresence>
      {pick === null && <p className="muted" style={{ margin: '12px 0 0', fontSize: '.9rem', fontWeight: 700 }}>🔒 The answer unlocks after you guess. Thinking first charges your brain!</p>}
    </div>
  )
}

/* =========================================================
   Reveal on scroll + page header + small helpers
   ========================================================= */
export function Reveal({ children, delay = 0, y = 26 }: { children: ReactNode; delay?: number; y?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: .5, delay, ease: [.2, .8, .2, 1] }}>
      {children}
    </motion.div>
  )
}

export function LevelHeader({ level, title, color, intro, mood = 'happy', say, hero }: {
  level: string; title: ReactNode; color: string; intro: ReactNode; mood?: Mood; say: string
  /** optional character to show instead of Bolt, e.g. <Brainy size={170} mood="happy" /> */
  hero?: ReactNode
}) {
  return (
    <header className={`section ${color}`} style={{ borderBottom: 'var(--line) solid var(--ink)', paddingBottom: 56 }}>
      <div className="wrap lh-wrap" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: 28, alignItems: 'center' }}>
        <div>
          <span className="chip">{level}</span>
          <h1 style={{ marginTop: 14 }}>{title}</h1>
          <p className="lead" style={{ color: 'var(--ink)' }}>{intro}</p>
        </div>
        <div style={{ display: 'grid', justifyItems: 'center', gap: 22 }} className="lh-bot">
          <div className="bubble" style={{ maxWidth: 300 }}>{say}</div>
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}>
            {hero ?? <Bolt size={170} mood={mood} wave />}
          </motion.div>
        </div>
      </div>
      <style>{`@media (max-width: 760px){ .lh-wrap{ grid-template-columns: 1fr !important } .lh-bot{ order:-1 } }`}</style>
    </header>
  )
}

export function NextLevel({ to, label, color = 'bg-sun' }: { to: string; label: string; color?: string }) {
  return (
    <section className="section">
      <div className="wrap center">
        <a href={'#' + to} className={`btn big ${color}`}>{label} →</a>
      </div>
    </section>
  )
}
