import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, type MotionStyle } from 'framer-motion'
import { Bolt, BrainIcon, Cite, GuessGate, Reveal, useBrain, type Mood } from '../core'
import { Brainy, Cast, Chat, Ollie, type Line, type Who } from '../characters'
import './Home.css'

/* =========================================================
   HOME: the front door of the Think First game world.
   Charge budget: 6 (home:wake 2 + the guess gate 2..4).
   ========================================================= */

function useNarrow(q = '(max-width: 760px)') {
  const get = () => typeof window !== 'undefined' && window.matchMedia(q).matches
  const [n, setN] = useState(get)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setN(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [q])
  return n
}

/* ---------- little CSS-shape confetti ---------- */
const CONF_COLORS = ['var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--grape)', 'var(--pink)', 'var(--lime)', 'var(--white)']
function Confetti({ count = 22 }: { count?: number }) {
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + Math.random() * .4
    const d = 90 + Math.random() * 120
    return { x: Math.cos(a) * d, y: Math.sin(a) * d - 40, r: Math.random() * 540 - 270, c: CONF_COLORS[i % CONF_COLORS.length], s: ['dot', 'sq', 'tri'][i % 3] }
  }), [count])
  return (
    <div className="home-confetti" aria-hidden>
      {bits.map((b, i) => (
        <motion.span key={i} className={`home-cf home-cf-${b.s}`} style={{ background: b.c }}
          initial={{ x: 0, y: 0, scale: .2, opacity: 1, rotate: 0 }}
          animate={{ x: b.x, y: b.y, scale: 1, opacity: 0, rotate: b.r }}
          transition={{ duration: 1.3, ease: [.15, .7, .3, 1] }} />
      ))}
    </div>
  )
}

/* =========================================================
   1. HERO INVENTION: "Who's the boss?" tug-of-war.
   Brainy is asleep and Bolt holds the BOSS crown.
   Tap Brainy three times to wake up and pull the crown home.
   ========================================================= */
const TUG: { who: Who; text: string; bolt: Mood; brainy: Mood }[] = [
  { who: 'bolt', text: "Your brain is asleep? No problem. I'll be the boss of everything!", bolt: 'happy', brainy: 'think' },
  { who: 'brainy', text: 'Huh? Who said YOU are the boss?', bolt: 'think', brainy: 'oops' },
  { who: 'brainy', text: 'Wait a minute. I can think for myself!', bolt: 'oops', brainy: 'think' },
  { who: 'bolt', text: "Wow, you're strong! You're the boss. I'll be your helper.", bolt: 'wow', brainy: 'happy' },
]
const KNOT = [20, 44, 66, 88]

function TugOfWar() {
  const [step, setStep] = useState(0)
  const { charge, earned } = useBrain()
  const reduce = useReducedMotion()
  const done = step >= 3
  const line = TUG[step]

  const pull = () => {
    if (done) return
    const n = step + 1
    setStep(n)
    if (n === 3 && !earned('home:wake')) charge('home:wake', 2, 'Brainy woke up and took charge!')
  }

  return (
    <div className="home-stage sticker">
      <div className="home-stage-top">
        <span className="chip bg-white">Who's the boss?</span>
        <span className="home-pips" role="img" aria-label={`${step} of 3 taps`}>
          {[0, 1, 2].map(i => <span key={i} className={i < step ? 'on' : ''} />)}
        </span>
      </div>

      <div className="home-say" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.div key={step} className={`bubble home-say-b ${line.who === 'brainy' ? 'is-brainy' : 'is-bolt'}`}
            initial={{ opacity: 0, y: 8, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }}>
            <b>{line.who === 'brainy' ? 'Brainy' : 'Bolt'}:</b> {line.text}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="home-arena">
        <motion.div className="home-arena-bolt" animate={{ rotate: step === 1 || step === 2 ? 8 : 0, x: step === 1 || step === 2 ? 6 : 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 12 }}>
          <Bolt size={150} mood={line.bolt} wave={done} />
        </motion.div>

        <div className="home-rope" aria-hidden>
          <svg viewBox="0 0 200 40" preserveAspectRatio="none" className="home-rope-svg">
            <path d="M0 14 Q100 34 200 14" fill="none" stroke="#1d1b3a" strokeWidth="9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d="M0 14 Q100 34 200 14" fill="none" stroke="#e8b86b" strokeWidth="5" strokeLinecap="round" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="home-midline" />
          <motion.div className="home-knot" style={{ x: '-50%', y: '-50%' }}
            animate={{ left: KNOT[step] + '%', rotate: done ? [0, -12, 12, 0] : step % 2 ? -6 : 6 }}
            transition={{ type: 'spring', stiffness: 160, damping: 11 }}>
            <span aria-hidden>👑</span> BOSS
          </motion.div>
        </div>

        <motion.button type="button" className="home-arena-brainy" onClick={pull} disabled={done}
          aria-label={done ? 'Brainy is awake and is the boss' : `Tap to wake up Brainy, ${3 - step} taps to go`}
          whileTap={reduce || done ? undefined : { scale: .88, rotate: -6 }}
          animate={{ rotate: step === 1 || step === 2 ? -8 : 0, x: step === 1 || step === 2 ? -6 : 0, y: done && !reduce ? [0, -18, 0] : 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 12 }}>
          <span className="home-brainy-wrap">
            <Brainy size={150} mood={line.brainy} />
            <AnimatePresence>
              {step < 2 && (
                <motion.span className="home-mask" initial={false}
                  animate={step === 0 ? { top: '43%', rotate: 0 } : { top: '20%', rotate: -10 }}
                  exit={{ y: -60, opacity: 0, rotate: -40 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
                  {step === 0 && (
                    <svg viewBox="0 0 60 16" aria-hidden><path d="M8 6 q7 7 14 0 M38 6 q7 7 14 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /></svg>
                  )}
                </motion.span>
              )}
            </AnimatePresence>
            {step === 0 && <span className="home-zzz" aria-hidden><i>z</i><i>z</i><i>Z</i></span>}
            {step > 0 && !done && <span className="home-spark" aria-hidden>⚡</span>}
          </span>
        </motion.button>
        {done && !reduce && <Confetti />}
      </div>

      <div className="home-stage-bottom">
        {!done ? (
          <button type="button" className="btn big bg-pink home-wake-btn" onClick={pull}>
            <BrainIcon size={34} fill={(step / 3) * 100} /> {step === 0 ? 'Tap to wake up your brain!' : step === 1 ? 'Pull harder! Think!' : 'One more big think!'}
          </button>
        ) : (
          <div className="home-won">
            <span className="home-stamp">YOU ARE THE BOSS</span>
            <button type="button" className="btn ghost" style={{ minHeight: 44, padding: '8px 16px', fontSize: '.95rem' }} onClick={() => setStep(0)}>↻ Again</button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- "Did you catch it?" mini check after the meet-up chat ---------- */
function CatchIt() {
  const [ans, setAns] = useState<null | 'yes' | 'no'>(null)
  return (
    <div className="sticker bg-lime home-catch">
      <div className="home-catch-owl"><Ollie size={110} mood={ans === null ? 'think' : ans === 'no' ? 'happy' : 'wow'} /></div>
      <div>
        <div className="chip">Ollie's check</div>
        <h3 style={{ margin: '10px 0 12px' }}>Bolt said: "Spiders are insects!" Is that right?</h3>
        <div className="home-catch-btns">
          <button type="button" className={`btn ghost ${ans === 'yes' ? 'bg-coral' : ''}`} onClick={() => setAns('yes')} aria-pressed={ans === 'yes'}>Yes, Bolt is sure</button>
          <button type="button" className={`btn ghost ${ans === 'no' ? 'bg-mint' : ''}`} onClick={() => setAns('no')} aria-pressed={ans === 'no'}>No! Count the legs</button>
        </div>
        <AnimatePresence mode="wait">
          {ans && (
            <motion.p key={ans} className="home-catch-say" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {ans === 'no'
                ? 'Hoo hoo, you checked! Spiders have 8 legs. Insects have 6.'
                : 'Hoo! Bolt sounded sure, but spiders have 8 legs and insects have 6. Sounding sure is not the same as being right.'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

const MEET_LINES: Line[] = [
  { who: 'bolt', text: "Hi! I'm Bolt, an AI helper. I answer super fast!", mood: 'happy' },
  { who: 'brainy', text: "Hi Bolt! I'm Brainy, your brain. I'm the boss here.", mood: 'happy' },
  { who: 'ollie', text: "Hoo! I'm Ollie. I check facts. Nice to meet you both.", mood: 'happy' },
  { who: 'bolt', text: "Fun fact: spiders are insects! I'm 100% sure.", mood: 'happy' },
  { who: 'ollie', text: 'Hmm. How do you know? Insects have 6 legs. Spiders have 8.', mood: 'think' },
  { who: 'bolt', text: 'Oops! I sounded sure, but I was wrong.', mood: 'oops' },
  { who: 'brainy', text: 'So AI can sound sure and still be wrong. I will always check!', mood: 'wow' },
]

/* =========================================================
   2. BRAIN BATTERY explainer: tap the four cells
   ========================================================= */
const CELLS = [
  { icon: '🧠', name: 'Think first', color: 'var(--pink)', tip: 'Make your own guess before you ask AI. Your idea first, AI second.' },
  { icon: '🦉', name: 'Check facts', color: 'var(--lime)', tip: 'AI can be wrong and still sound sure. Ask: how do you know?' },
  { icon: '🔒', name: 'Keep secrets safe', color: 'var(--sky)', tip: 'Your name, address, school and photos stay with you. Not for chatbots.' },
  { icon: '⚖️', name: 'Spot unfair AI', color: 'var(--sun)', tip: 'If AI leaves people out or treats someone unfairly, say so!' },
]

function BatteryBlock() {
  const { level } = useBrain()
  const [lit, setLit] = useState<boolean[]>([false, false, false, false])
  const [active, setActive] = useState<number | null>(null)
  const all = lit.every(Boolean)

  const tap = (i: number) => {
    setLit(l => l.map((v, j) => (j === i ? true : v)))
    setActive(i)
  }
  const flashHud = () => {
    const h = document.querySelector('.hud')
    if (!h) return
    h.classList.remove('home-flash')
    void (h as HTMLElement).offsetWidth
    h.classList.add('home-flash')
    window.setTimeout(() => h.classList.remove('home-flash'), 2600)
  }

  return (
    <section className="section home-battery-sec">
      <div className="wrap">
        <Reveal>
          <div className="home-head center">
            <span className="chip bg-mint">Your power-up</span>
            <h2>Meet your <span className="hl">Brain Battery</span></h2>
            <p className="lead">It does not charge when AI thinks for you. It charges when <b>YOU</b> do. Tap each cell!</p>
          </div>
        </Reveal>

        <div className="home-battery-grid">
          <div>
            <div className="home-battery" role="group" aria-label="Brain battery cells">
              {CELLS.map((c, i) => (
                <motion.button key={c.name} type="button" className={`home-cell ${lit[i] ? 'lit' : ''} ${active === i ? 'act' : ''}`}
                  style={{ '--cell': c.color } as unknown as MotionStyle} onClick={() => tap(i)} aria-pressed={lit[i]}
                  whileTap={{ scale: .94 }}>
                  <span className="home-cell-fill" />
                  <span className="home-cell-icon" aria-hidden>{c.icon}</span>
                  <span className="home-cell-name">{c.name}</span>
                </motion.button>
              ))}
              <span className="home-battery-nub" aria-hidden />
            </div>
            <div className="home-battery-say" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={all ? 'all' : String(active)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="home-battery-tip">
                  <Brainy size={64} mood={all ? 'wow' : active === null ? 'think' : 'happy'} />
                  <p className="bubble chat-b">
                    {all ? 'Full battery! That is exactly how your real battery charges on every level.'
                      : active === null ? 'Four ways to charge. Tap a cell to see how.'
                      : CELLS[active].tip}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="sticker bg-paper home-battery-real tilt-r">
            <div className="home-real-top">
              <BrainIcon size={84} fill={level} />
              <div>
                <div className="chip">Your real battery</div>
                <div className="big-num">{level}%</div>
              </div>
            </div>
            <p style={{ fontWeight: 700 }}>It lives in the bottom-left corner and follows you everywhere. Guess first, check facts and play games to fill it to 100%.</p>
            <p className="muted" style={{ fontSize: '.95rem' }}>It never goes down. Brains only grow!</p>
            <button type="button" className="btn bg-mint" onClick={flashHud}>↙ Show me where it is</button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   3. PROGRESS: a read-only look at the brain-battery log.
   A stop is "done" when the log has an id with that page's prefix
   (meet:, gate:meet-, wrong:, ...). Home never writes here.
   ========================================================= */
type StopKey = 'check1' | 'meet' | 'wrong' | 'wise' | 'lab' | 'story' | 'play' | 'check2' | 'badge'
type Stop = {
  key: StopKey; to: string; tag: string; title: string; sub: string; icon: string; color: string
  /** white text on this colour */
  light?: boolean
  /** "Try {next} next." */
  next: string; pitch: string; go: string
}
const STOPS: Stop[] = [
  { key: 'check1', to: '/quiz', tag: 'Start here', title: 'Brain Check', sub: 'Check your brain first', icon: '📝', color: 'var(--lime)',
    next: 'the Brain Check', pitch: 'A quick quiz to see what your brain knows today. Do it again at the end and watch it grow!', go: 'Take the Brain Check' },
  { key: 'meet', to: '/meet', tag: 'Level 1', title: 'Meet the Machine', sub: 'What is AI, really?', icon: '🤖', color: 'var(--sky)',
    next: 'Level 1', pitch: 'Find out what AI really is: a guessing machine that learned from examples.', go: 'Go to Level 1' },
  { key: 'wrong', to: '/wrong', tag: 'Level 2', title: 'When AI Goes Wrong', sub: 'Oops, mix-ups and tricks', icon: '⚠️', color: 'var(--coral)',
    next: 'Level 2', pitch: 'Be a detective and catch AI making mistakes.', go: 'Go to Level 2' },
  { key: 'wise', to: '/wise', tag: 'Level 3', title: 'Be AI Wise', sub: 'Super-skills for your brain', icon: '🧠', color: 'var(--mint)',
    next: 'Level 3', pitch: 'Learn seven habits that keep your brain the boss.', go: 'Go to Level 3' },
  { key: 'lab', to: '/lab', tag: 'The Lab', title: "Bolt's Lab", sub: 'Look inside an AI', icon: '🧪', color: 'var(--pink)',
    next: 'the Lab', pitch: 'Train Bolt, talk to Bolt and x-ray his brain to see how AI works.', go: 'Open the Lab' },
  { key: 'story', to: '/story', tag: 'Story', title: 'Story Mode', sub: 'You choose the ending', icon: '📖', color: '#ffa94d',
    next: 'Story Mode', pitch: 'Read a comic and choose what happens next. Can you make the wise choice?', go: 'Read a story' },
  { key: 'play', to: '/play', tag: 'Arcade', title: 'The Arcade', sub: 'Play and charge up', icon: '🎮', color: 'var(--grape)', light: true,
    next: 'the Arcade', pitch: 'Five quick games. Each one trains a brain power.', go: 'Play a game' },
  { key: 'check2', to: '/quiz', tag: 'Check again', title: 'Brain Check', sub: 'See how much you grew', icon: '📈', color: 'var(--lime)',
    next: 'the Brain Check again', pitch: 'You have been everywhere! Take the Brain Check again and see how much your brain grew.', go: 'Check my brain again' },
  { key: 'badge', to: '/pledge', tag: 'Finish', title: 'My Badge', sub: 'Collect your badge', icon: '🏅', color: 'var(--sun)',
    next: 'your badge', pitch: 'Stamp your promises and make your own Think First badge.', go: 'Get my badge' },
]
const BRAIN_KEY = 'thinkfirst.brain.v1'

/** Brain Check before/after flags, from quiz:* ids or any thinkfirst.quiz* save (read only). */
function readQuiz(keys: string[]) {
  let before = false
  let after = false
  for (const k of keys) {
    if (!k.startsWith('quiz:') && !k.startsWith('gate:quiz-')) continue
    if (/after|post|again|second/i.test(k)) after = true
    else before = true
  }
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const name = localStorage.key(i) || ''
      if (!/^thinkfirst\.(quiz|check|braincheck)/i.test(name)) continue
      const raw = localStorage.getItem(name) || ''
      let v: unknown = null
      try { v = JSON.parse(raw) } catch { /* plain text */ }
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const o = v as Record<string, unknown>
        if (o.before != null || o.pre != null) before = true
        if (o.after != null || o.post != null) after = true
      } else if (Array.isArray(v)) {
        const s = v.map(String).join(' ')
        if (/before|pre/i.test(s)) before = true
        if (/after|post/i.test(s)) after = true
      }
    }
  } catch { /* storage blocked */ }
  return { before: before || after, after }
}

type Progress = { level: number; done: boolean[]; furthest: number; next: number; count: number }
function useProgress(): Progress {
  const { level } = useBrain()
  return useMemo(() => {
    let keys: string[] = []
    try {
      const b = JSON.parse(localStorage.getItem(BRAIN_KEY) || '{}')
      if (b && typeof b === 'object') keys = Object.keys(b)
    } catch { /* ignore */ }
    const q = readQuiz(keys)
    const has = (p: string) => keys.some(k => k.startsWith(p + ':') || k.startsWith('gate:' + p + '-'))
    const done = STOPS.map(s => (
      s.key === 'check1' ? q.before
        : s.key === 'check2' ? q.after
          : s.key === 'badge' ? level >= 100 || has('pledge')
            : has(s.key)
    ))
    let furthest = -1
    done.forEach((d, i) => { if (d) furthest = i })
    let next = 0
    if (done.some(Boolean)) {
      const core = [1, 2, 3, 4, 5, 6].find(i => !done[i])
      next = core ?? (done[7] ? 8 : 7)
    }
    return { level, done, furthest, next, count: done.filter(Boolean).length }
  }, [level])
}

/* =========================================================
   "WHERE NEXT?" smart card (sits under the hero)
   ========================================================= */
function WhereNext({ prog, onMap }: { prog: Progress; onMap: () => void }) {
  const s = STOPS[prog.next]
  const fresh = !prog.done.some(Boolean)
  const all = prog.done.every(Boolean)
  const head = fresh ? 'New here? Start with a Brain Check!'
    : all ? `${prog.level}% charged! You did it all!`
      : `You've charged ${prog.level}%! Try ${s.next} next.`
  const mood: Mood = fresh ? 'think' : all ? 'wow' : 'happy'
  return (
    <div className="sticker home-next">
      <div className="home-next-pic">
        <Brainy size={86} mood={mood} decorative />
        <span className="home-next-pct"><BrainIcon size={26} fill={prog.level} /> {prog.level}%</span>
      </div>
      <div className="home-next-copy">
        <span className="chip bg-sun">🧭 Where next?</span>
        <h2 className="home-next-h">{head}</h2>
        <p className="home-next-p">{all ? 'Your brain is the boss. Go and show off your badge!' : s.pitch}</p>
        <div className="home-trail-row">
          <ol className="home-trail" aria-hidden>
            {STOPS.map((t, i) => (
              <li key={t.key} className={`${prog.done[i] ? 'done' : ''} ${prog.next === i ? 'next' : ''}`} style={{ '--stop': t.color } as CSSProperties}>
                {prog.done[i] ? '✓' : t.icon}
              </li>
            ))}
          </ol>
          <span className="home-trail-count">{prog.count} of {STOPS.length} stops done</span>
        </div>
      </div>
      <div className="home-next-btns">
        <a href={'#' + s.to} className="btn big bg-coral home-next-go">{s.go} →</a>
        <button type="button" className="btn ghost home-next-map" onClick={onMap}>🗺️ See the map</button>
      </div>
    </div>
  )
}

/* =========================================================
   4. QUEST MAP: a winding road, island stops, and Brainy, who
   walks along the road to the furthest stop you have reached.
   ========================================================= */
type Pt = [number, number]
type Geo = { w: number; h: number; start: Pt; pts: Pt[]; vertical: boolean }
const GEO_WIDE: Geo = {
  w: 1000, h: 920, start: [52, 170], vertical: false,
  pts: [[190, 170], [500, 128], [810, 170], [810, 465], [500, 423], [190, 465], [190, 755], [500, 713], [810, 755]],
}
const GEO_NARROW: Geo = {
  w: 360, h: 1300, start: [62, 62], vertical: true,
  pts: STOPS.map((_, i) => [i % 2 ? 262 : 98, 176 + i * 130] as Pt),
}
type Seg = [Pt, Pt, Pt, Pt]
/** The road as cubic Bezier segments (one per stop). Used both to draw the SVG path and to walk it. */
function roadSegs(g: Geo): Seg[] {
  const segs: Seg[] = []
  let a = g.start
  for (const b of g.pts) {
    if (g.vertical) {
      const m = (b[1] - a[1]) / 2
      segs.push([a, [a[0], a[1] + m], [b[0], b[1] - m], b])
    } else if (Math.abs(a[0] - b[0]) < 1) {
      const o = a[0] > g.w / 2 ? 180 : -180 // U-turn at the edge
      segs.push([a, [a[0] + o, a[1]], [b[0] + o, b[1]], b])
    } else {
      const m = (b[0] - a[0]) / 2
      segs.push([a, [a[0] + m, a[1]], [b[0] - m, b[1]], b])
    }
    a = b
  }
  return segs
}
function roadPath(g: Geo) {
  let d = `M${g.start[0]} ${g.start[1]}`
  for (const [, c1, c2, b] of roadSegs(g)) d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`
  return d
}
/* Length lookup table built with plain maths, once per layout. (SVG getPointAtLength is slow on
   long paths: sampling it hundreds of times cost over a second on a cheap phone.) */
type Lut = { l: number[]; x: number[]; y: number[]; stops: number[] }
function buildLut(g: Geo, steps = 48): Lut {
  const l = [0], x = [g.start[0]], y = [g.start[1]], stops: number[] = []
  let total = 0
  for (const [p0, p1, p2, p3] of roadSegs(g)) {
    for (let k = 1; k <= steps; k++) {
      const t = k / steps, u = 1 - t
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t
      const px = a * p0[0] + b * p1[0] + c * p2[0] + e * p3[0]
      const py = a * p0[1] + b * p1[1] + c * p2[1] + e * p3[1]
      total += Math.hypot(px - x[x.length - 1], py - y[y.length - 1])
      l.push(total); x.push(px); y.push(py)
    }
    stops.push(total)
  }
  return { l, x, y, stops }
}
function pointAt(t: Lut, len: number): Pt {
  const { l, x, y } = t
  if (len <= 0) return [x[0], y[0]]
  const n = l.length - 1
  if (len >= l[n]) return [x[n], y[n]]
  let lo = 0, hi = n
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (l[mid] < len) lo = mid; else hi = mid }
  const f = (len - l[lo]) / (l[hi] - l[lo] || 1)
  return [x[lo] + (x[hi] - x[lo]) * f, y[lo] + (y[hi] - y[lo]) * f]
}
const D_WIDE = roadPath(GEO_WIDE)
const D_NARROW = roadPath(GEO_NARROW)
let lutWide: Lut | null = null, lutNarrow: Lut | null = null
const getLut = (narrow: boolean) => narrow ? (lutNarrow ??= buildLut(GEO_NARROW)) : (lutWide ??= buildLut(GEO_WIDE))

function QuestMap({ prog }: { prog: Progress }) {
  const narrow = useNarrow()
  const reduce = useReducedMotion()
  const geo = narrow ? GEO_NARROW : GEO_WIDE
  const lut = useMemo(() => getLut(narrow), [narrow])
  const lens = lut.stops
  const pathRef = useRef<SVGPathElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const inView = useInView(boxRef, { once: true, margin: '0px 0px -25% 0px' })
  const [hover, setHover] = useState<number | null>(null)
  const [walking, setWalking] = useState(false)
  const pct = (p: Pt, g: Geo) => [(p[0] / g.w) * 100, (p[1] / g.h) * 100]
  const dist = useMotionValue(0)
  const mx = useMotionValue(pct(geo.start, geo)[0] + '%')
  const my = useMotionValue(pct(geo.start, geo)[1] + '%')
  const geoRef = useRef(geo)
  geoRef.current = geo
  const lutRef = useRef(lut)
  lutRef.current = lut
  const target = hover ?? prog.furthest
  const targetRef = useRef(target)
  targetRef.current = target
  const walked = useRef(false)

  const place = useCallback((l: number) => {
    const [px, py] = pointAt(lutRef.current, l)
    const g = geoRef.current
    mx.set((px / g.w) * 100 + '%')
    my.set((py / g.h) * 100 + '%')
  }, [mx, my])

  useEffect(() => dist.on('change', place), [dist, place])

  // when the layout switches (wide or narrow road), jump the marker onto the new road
  useLayoutEffect(() => {
    if (walked.current) {
      const t = targetRef.current
      dist.jump(t < 0 ? 0 : lens[t])
    }
    place(dist.get())
  }, [lens, dist, place])

  // walk along the road to the target stop
  useEffect(() => {
    if (!inView) return
    walked.current = true
    const to = target < 0 ? 0 : lens[target]
    const from = dist.get()
    if (Math.abs(to - from) < 1 || reduce) {
      dist.set(to)
      setWalking(false)
      return
    }
    setWalking(true)
    const c = animate(dist, to, {
      duration: Math.min(2.6, Math.max(.45, Math.abs(to - from) / 650)), ease: 'easeInOut',
      onComplete: () => setWalking(false),
    })
    return () => c.stop()
  }, [lens, inView, target, reduce, dist])

  const [sx, sy] = pct(geo.start, geo)
  return (
    <section className="section home-map-sec" id="home-map">
      <div className="wrap">
        <Reveal>
          <div className="home-head center">
            <span className="chip bg-sun">The quest</span>
            <h2>Your <span className="squig">quest map</span></h2>
            <p className="lead">Start with a Brain Check, then follow the road. Every stop charges your brain. Jump anywhere you like!</p>
          </div>
        </Reveal>

        <div className="home-map-box">
          <div ref={boxRef} className={`home-map ${narrow ? 'is-narrow' : 'is-wide'}`}>
            {narrow ? <MapNarrow d={D_NARROW} pathRef={pathRef} /> : <MapWide d={D_WIDE} pathRef={pathRef} />}

            <div className="home-map-start" style={{ left: sx + '%', top: sy + '%' }}>START</div>

            {STOPS.map((s, i) => {
              const [x, y] = pct(geo.pts[i], geo)
              const side = narrow ? (x > 50 ? 'lab-l' : 'lab-r') : ''
              return (
                <a key={s.key} href={'#' + s.to}
                  className={`home-stop ${side} ${prog.done[i] ? 'is-done' : ''} ${prog.next === i ? 'is-next' : ''} ${s.light ? 'is-light' : ''}`}
                  style={{ left: x + '%', top: y + '%', '--stop': s.color } as CSSProperties}
                  aria-label={`${s.tag}: ${s.title}. ${s.sub}.${prog.done[i] ? ' Done!' : ''}${prog.next === i ? ' Try this next.' : ''}`}
                  onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(i) }}
                  onPointerLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
                  <span className="home-island">
                    <span className="home-island-icon" aria-hidden>{s.icon}</span>
                    {prog.done[i] && <span className="home-visited" aria-hidden>✓</span>}
                    {prog.next === i && <span className="home-next-flag" aria-hidden>Next!</span>}
                  </span>
                  <span className="home-stop-label" aria-hidden>
                    <span className="home-stop-tag">{s.tag}</span>
                    <span className="home-stop-title">{s.title}</span>
                    <span className="home-stop-sub">{s.sub}</span>
                  </span>
                </a>
              )
            })}

            <motion.div className={`home-map-marker ${walking ? 'is-walking' : ''}`} style={{ left: mx, top: my }} aria-hidden>
              <span className="home-marker-in">
                <Brainy size={narrow ? 46 : 58} mood={hover !== null ? 'wow' : prog.furthest >= 0 ? 'happy' : 'think'} decorative />
              </span>
            </motion.div>
          </div>
        </div>
        <p className="home-map-note center">
          {prog.furthest < 0 ? 'Brainy is waiting at START. Where will you go first?' : `Brainy walked to your furthest stop: ${STOPS[prog.furthest].title}!`}
        </p>
      </div>
    </section>
  )
}

const ROAD = { stroke: '#1d1b3a', fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
function Road({ d, pathRef }: { d: string; pathRef: RefObject<SVGPathElement> }) {
  return (
    <g>
      <path d={d} {...ROAD} strokeWidth="46" />
      <path d={d} {...ROAD} stroke="#ffe3a8" strokeWidth="36" />
      <path d={d} {...ROAD} stroke="#fff8ec" strokeWidth="5" strokeDasharray="14 16" className="home-road-dash" />
      <path ref={pathRef} d={d} fill="none" stroke="none" />
    </g>
  )
}
function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#1d1b3a" strokeWidth="4" strokeLinejoin="round">
      <rect x="-4" y="10" width="8" height="16" fill="#c98a4b" />
      <circle cx="0" cy="0" r="18" fill="#3ddc97" />
      <circle cx="-6" cy="-6" r="4" fill="#fff" stroke="none" opacity=".5" />
    </g>
  )
}
function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g className="home-cloud">
      <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 20 q0 -16 16 -16 q6 -14 22 -8 q14 -6 20 10 q14 2 10 14 z" fill="#fff" stroke="#1d1b3a" strokeWidth="4" strokeLinejoin="round" />
    </g>
  )
}
function Star({ x, y, c = '#ffc93c' }: { x: number; y: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="home-twinkle" d="M0 -12 L3.5 -3.5 L12 0 L3.5 3.5 L0 12 L-3.5 3.5 L-12 0 L-3.5 -3.5 Z" fill={c} stroke="#1d1b3a" strokeWidth="3" strokeLinejoin="round" />
    </g>
  )
}
function Flower({ x, y, c = '#ff8fcf' }: { x: number; y: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="#1d1b3a" strokeWidth="2.5">
      {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="0" cy="-7" rx="4.5" ry="7" fill={c} transform={`rotate(${a})`} />)}
      <circle r="4" fill="#ffc93c" />
    </g>
  )
}

function MapWide({ d, pathRef }: { d: string; pathRef: RefObject<SVGPathElement> }) {
  return (
    <svg className="home-map-svg" viewBox="0 0 1000 920" aria-hidden>
      <rect x="6" y="6" width="988" height="908" rx="44" fill="#bdf0ff" stroke="#1d1b3a" strokeWidth="5" />
      <path d="M8 560 q90 -40 170 10 q40 60 -20 120 q-70 50 -150 20 z" fill="#d6f8b0" stroke="#1d1b3a" strokeWidth="4" />
      <path d="M600 880 q120 -90 250 -40 q90 30 136 20 v50 q0 30 -30 30 h-356 z" fill="#d6f8b0" stroke="#1d1b3a" strokeWidth="4" />
      <path d="M700 300 q90 -50 170 0 q30 40 -30 70 q-90 30 -140 -10 q-30 -30 0 -60z" fill="#d6f8b0" stroke="#1d1b3a" strokeWidth="4" />
      <ellipse cx="345" cy="600" rx="62" ry="24" fill="#4cc9f0" stroke="#1d1b3a" strokeWidth="4" />
      <path d="M315 600 q10 -6 20 0 M355 596 q10 -6 20 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Cloud x={320} y={30} s={1.1} /><Cloud x={640} y={36} /><Cloud x={880} y={30} s={.8} />
      <Tree x={345} y={300} /><Tree x={655} y={310} s={.9} /><Tree x={60} y={320} s={.9} /><Tree x={940} y={620} />
      <Tree x={655} y={600} s={.85} /><Tree x={90} y={860} s={.9} /><Tree x={130} y={600} s={.7} />
      <Flower x={380} y={320} /><Flower x={620} y={330} c="#ffc93c" /><Flower x={950} y={560} c="#ff6b6b" /><Flower x={300} y={880} />
      <Star x={960} y={110} /><Star x={40} y={100} c="#ff8fcf" /><Star x={500} y={290} c="#8b5cf6" /><Star x={500} y={590} c="#ff6b6b" /><Star x={960} y={880} c="#8b5cf6" />
      <Road d={d} pathRef={pathRef} />
      <g transform="translate(905 755)" stroke="#1d1b3a" strokeWidth="4" strokeLinejoin="round">
        <rect x="-3" y="-60" width="6" height="64" fill="#c98a4b" />
        <path className="home-flag" d="M3 -60 h44 l-10 13 l10 13 h-44 z" fill="#ff6b6b" />
      </g>
    </svg>
  )
}
function MapNarrow({ d, pathRef }: { d: string; pathRef: RefObject<SVGPathElement> }) {
  return (
    <svg className="home-map-svg" viewBox="0 0 360 1300" aria-hidden>
      <rect x="4" y="4" width="352" height="1292" rx="34" fill="#bdf0ff" stroke="#1d1b3a" strokeWidth="5" />
      <path d="M260 1180 q60 -30 94 0 v90 q0 20 -20 20 h-74 q-30 -50 0 -110z" fill="#d6f8b0" stroke="#1d1b3a" strokeWidth="4" />
      <path d="M6 620 q40 -20 60 10 q10 50 -30 60 q-30 4 -30 -20z" fill="#d6f8b0" stroke="#1d1b3a" strokeWidth="4" />
      <Cloud x={200} y={28} s={.9} />
      <Tree x={330} y={245} s={.75} /><Tree x={30} y={375} s={.75} /><Tree x={330} y={505} s={.75} /><Tree x={330} y={895} s={.75} /><Tree x={30} y={1025} s={.75} />
      <Star x={30} y={250} c="#8b5cf6" /><Star x={330} y={640} /><Star x={30} y={900} c="#ff8fcf" /><Star x={330} y={110} c="#ff6b6b" /><Star x={40} y={1270} />
      <Flower x={30} y={770} /><Flower x={330} y={770} c="#ffc93c" />
      <Road d={d} pathRef={pathRef} />
    </svg>
  )
}

/* =========================================================
   5. WHAT'S INSIDE: a bento grid of big stickers, one per area,
   each with a tiny looping illustration starring the cast.
   ========================================================= */
function ArtLab() {
  const flask = 'M52 20 V62 L14 142 Q8 162 28 162 H112 Q132 162 126 142 L88 62 V20 Z'
  return (
    <div className="home-art home-art-lab" aria-hidden>
      <span className="home-steam s1" /><span className="home-steam s2" /><span className="home-steam s3" />
      <svg className="home-flask" viewBox="0 0 140 170">
        <defs><clipPath id="home-flask-clip"><path d={flask} /></clipPath></defs>
        <path d={flask} fill="#fff" />
        <g clipPath="url(#home-flask-clip)">
          <g className="home-liquid">
            <path d="M-140 96 q17.5 -10 35 0 t35 0 t35 0 t35 0 t35 0 t35 0 t35 0 t35 0 V200 H-140 Z" fill="#3ddc97" />
          </g>
          <circle className="home-bub b1" cx="46" cy="150" r="6" fill="#fff" stroke="#1d1b3a" strokeWidth="3" />
          <circle className="home-bub b2" cx="72" cy="156" r="8" fill="#fff" stroke="#1d1b3a" strokeWidth="3" />
          <circle className="home-bub b3" cx="96" cy="150" r="5" fill="#fff" stroke="#1d1b3a" strokeWidth="3" />
          <circle className="home-bub b4" cx="60" cy="158" r="4" fill="#fff" stroke="#1d1b3a" strokeWidth="3" />
        </g>
        <path d={flask} fill="none" stroke="#1d1b3a" strokeWidth="5" strokeLinejoin="round" />
        <path d="M30 120 L44 92" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8" />
        <rect x="44" y="8" width="52" height="16" rx="7" fill="#ff8fcf" stroke="#1d1b3a" strokeWidth="5" />
      </svg>
      <div className="home-art-cast"><Bolt size={108} mood="wow" decorative /></div>
    </div>
  )
}
function ArtStory() {
  return (
    <div className="home-art home-art-story" aria-hidden>
      <div className="home-comic">
        <div className="home-panel p1"><Bolt size={66} mood="happy" decorative /><span className="home-pb pb1">I know!</span></div>
        <div className="home-panel p2"><Brainy size={66} mood="think" decorative /><span className="home-pb pb2">Hmm...</span></div>
        <div className="home-panel p3">
          <svg className="home-burst" viewBox="0 0 100 100"><path d="M50 4 L59 30 L86 18 L72 42 L97 52 L71 61 L82 88 L57 72 L46 97 L39 70 L12 82 L28 58 L3 46 L29 37 L18 12 L42 27 Z" fill="#ffc93c" stroke="#1d1b3a" strokeWidth="4" strokeLinejoin="round" /></svg>
          <span className="home-pow">THINK!</span>
        </div>
      </div>
    </div>
  )
}
function ArtPlay() {
  return (
    <div className="home-art home-art-play" aria-hidden>
      <span className="home-1up">1UP</span>
      <svg className="home-joy" viewBox="0 0 160 130">
        <g className="home-joy-stick">
          <rect x="74" y="34" width="12" height="58" rx="6" fill="#4a4770" stroke="#1d1b3a" strokeWidth="4" />
          <circle cx="80" cy="32" r="19" fill="#ff6b6b" stroke="#1d1b3a" strokeWidth="5" />
          <circle cx="73" cy="25" r="5" fill="#fff" opacity=".75" />
        </g>
        <path d="M22 90 h116 q14 0 14 14 v6 q0 14 -14 14 h-116 q-14 0 -14 -14 v-6 q0 -14 14 -14z" fill="#ffc93c" stroke="#1d1b3a" strokeWidth="5" />
        <ellipse cx="80" cy="92" rx="20" ry="6" fill="#1d1b3a" />
        <circle className="home-joy-btn j1" cx="124" cy="107" r="8" fill="#3ddc97" stroke="#1d1b3a" strokeWidth="4" />
        <circle className="home-joy-btn j2" cx="36" cy="107" r="8" fill="#4cc9f0" stroke="#1d1b3a" strokeWidth="4" />
      </svg>
      <div className="home-art-cast home-art-sm"><Brainy size={62} mood="happy" decorative /></div>
    </div>
  )
}
function ArtQuiz() {
  return (
    <div className="home-art home-art-quiz" aria-hidden>
      <svg className="home-gauge" viewBox="0 0 160 100">
        <path d="M20 88 A60 60 0 0 1 140 88" fill="none" stroke="#1d1b3a" strokeWidth="20" strokeLinecap="round" />
        <path d="M20 88 A60 60 0 0 1 50 36.04" fill="none" stroke="#ff6b6b" strokeWidth="12" strokeLinecap="round" />
        <path d="M50 36.04 A60 60 0 0 1 110 36.04" fill="none" stroke="#ffc93c" strokeWidth="12" />
        <path d="M110 36.04 A60 60 0 0 1 140 88" fill="none" stroke="#3ddc97" strokeWidth="12" strokeLinecap="round" />
        <g className="home-needle"><path d="M80 88 L80 38" stroke="#1d1b3a" strokeWidth="6" strokeLinecap="round" /></g>
        <circle cx="80" cy="88" r="9" fill="#ff8fcf" stroke="#1d1b3a" strokeWidth="4" />
      </svg>
      <div className="home-art-cast home-art-sm"><Brainy size={60} mood="wow" decorative /></div>
    </div>
  )
}
function ArtMeet() {
  return (
    <div className="home-art home-art-meet" aria-hidden>
      <svg className="home-gear g1" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="30" fill="none" stroke="#1d1b3a" strokeWidth="14" strokeDasharray="9.4 6.3" />
        <circle cx="40" cy="40" r="25" fill="#ffc93c" stroke="#1d1b3a" strokeWidth="4" />
        <circle cx="40" cy="40" r="8" fill="#fff8ec" stroke="#1d1b3a" strokeWidth="4" />
      </svg>
      <svg className="home-gear g2" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="30" fill="none" stroke="#1d1b3a" strokeWidth="14" strokeDasharray="9.4 6.3" />
        <circle cx="40" cy="40" r="25" fill="#fff" stroke="#1d1b3a" strokeWidth="4" />
        <circle cx="40" cy="40" r="8" fill="#ff8fcf" stroke="#1d1b3a" strokeWidth="4" />
      </svg>
      <div className="home-art-cast"><Bolt size={82} mood="happy" wave decorative /></div>
    </div>
  )
}
function ArtWrong() {
  return (
    <div className="home-art home-art-wrong" aria-hidden>
      <svg className="home-warn" viewBox="0 0 100 92">
        <path d="M50 8 Q56 8 60 15 L94 74 Q98 84 88 84 H12 Q2 84 6 74 L40 15 Q44 8 50 8 Z" fill="#ffc93c" stroke="#1d1b3a" strokeWidth="6" strokeLinejoin="round" />
        <rect x="45" y="30" width="10" height="30" rx="5" fill="#1d1b3a" />
        <circle cx="50" cy="70" r="6" fill="#1d1b3a" />
      </svg>
      <div className="home-art-cast"><Bolt size={80} mood="oops" decorative /></div>
    </div>
  )
}
function ArtWise() {
  return (
    <div className="home-art home-art-wise" aria-hidden>
      <span className="home-spark1">✦</span><span className="home-spark2">✦</span>
      <div className="home-art-cast"><Brainy size={80} mood="happy" cape crown decorative /></div>
      <div className="home-art-cast home-art-sm home-art-owl"><Ollie size={58} mood="happy" decorative /></div>
    </div>
  )
}
function ArtBadge() {
  return (
    <div className="home-art home-art-badge" aria-hidden>
      <svg className="home-medal" viewBox="0 0 100 130">
        <defs><clipPath id="home-medal-clip"><circle cx="50" cy="82" r="34" /></clipPath></defs>
        <path d="M30 4 h18 l10 44 h-18 z" fill="#ff6b6b" stroke="#1d1b3a" strokeWidth="4" strokeLinejoin="round" />
        <path d="M70 4 h-18 l-10 44 h18 z" fill="#4cc9f0" stroke="#1d1b3a" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="50" cy="82" r="34" fill="#ffc93c" stroke="#1d1b3a" strokeWidth="5" />
        <g clipPath="url(#home-medal-clip)"><rect className="home-shine" x="0" y="40" width="14" height="90" fill="#fff" opacity=".6" transform="rotate(20 50 82)" /></g>
        <circle cx="50" cy="82" r="24" fill="none" stroke="#1d1b3a" strokeWidth="3" strokeDasharray="4 5" />
        <path d="M50 66 L55 77 L67 78 L58 86 L61 98 L50 92 L39 98 L42 86 L33 78 L45 77 Z" fill="#fff" stroke="#1d1b3a" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

type Area = { key: string; stops: number[]; to: string; tag: string; title: string; text: string; chips: string[]; bg: string; art: ReactNode }
const AREAS: Area[] = [
  { key: 'quiz', stops: [0, 7], to: '/quiz', tag: 'Start and finish', title: 'Brain Check', text: 'A quick quiz before and after. Watch your brain grow!', chips: ['Before', 'After'], bg: 'bg-lime', art: <ArtQuiz /> },
  { key: 'meet', stops: [1], to: '/meet', tag: 'Level 1', title: 'Meet the Machine', text: 'AI is a guessing machine. Find it all around you!', chips: ['6 stops', 'Word cards'], bg: 'bg-sky', art: <ArtMeet /> },
  { key: 'wrong', stops: [2], to: '/wrong', tag: 'Level 2', title: 'When AI Goes Wrong', text: 'Mix-ups, unfair answers and tricks. Be the detective.', chips: ['3 case files', '5 rules'], bg: 'bg-coral', art: <ArtWrong /> },
  { key: 'wise', stops: [3], to: '/wise', tag: 'Level 3', title: 'Be AI Wise', text: 'Habits that keep your brain the boss.', chips: ['7 habits', 'Secret vault'], bg: 'bg-mint', art: <ArtWise /> },
  { key: 'lab', stops: [4], to: '/lab', tag: 'Hands-on', title: "Bolt's Lab", text: 'Do real experiments inside an AI. Teach it, test it and look inside its brain!', chips: ['Train Bolt', 'Talk to Bolt', 'X-ray', 'Sticker album'], bg: 'bg-pink', art: <ArtLab /> },
  { key: 'story', stops: [5], to: '/story', tag: 'Comics', title: 'Story Mode', text: 'Comic stories where YOU choose what happens next.', chips: ['4 episodes', 'Your choices'], bg: 'home-bg-orange', art: <ArtStory /> },
  { key: 'play', stops: [6], to: '/play', tag: 'Arcade', title: 'The Arcade', text: 'Quick games. Each one trains a brain power.', chips: ['8 games', 'High scores'], bg: 'bg-grape', art: <ArtPlay /> },
  { key: 'badge', stops: [8], to: '/pledge', tag: 'Finish', title: 'My Badge', text: 'Stamp your promises. Make your own badge.', chips: ['5 promises', 'Your badge'], bg: 'bg-sun', art: <ArtBadge /> },
]

function Inside({ prog }: { prog: Progress }) {
  const seen = AREAS.filter(a => a.stops.some(i => prog.done[i])).length
  return (
    <section className="section home-inside-sec">
      <div className="wrap">
        <Reveal>
          <div className="home-head center">
            <span className="chip bg-lime">So much to do</span>
            <h2>What's <span className="hl">inside</span></h2>
            <p className="lead">{AREAS.length} places to explore. Tap a sticker to jump in!</p>
            <span className="chip home-inside-count">⭐ You have tried {seen} of {AREAS.length}</span>
          </div>
        </Reveal>
        <div className="home-bento">
          {AREAS.map(a => {
            const done = a.stops.some(i => prog.done[i])
            return (
              <a key={a.key} href={'#' + a.to} className={`sticker tap home-tile home-tile-${a.key} ${a.bg}`}>
                <span className="home-tile-art">{a.art}</span>
                <span className="home-tile-body">
                  <span className="chip">{a.tag}</span>
                  <span className="home-tile-title">{a.title}</span>
                  <span className="home-tile-text">{a.text}</span>
                  <span className="home-tile-chips">{a.chips.map(c => <span key={c}>{c}</span>)}</span>
                </span>
                <span className="home-tile-go" aria-hidden>→</span>
                {done && <span className="home-tile-done">✓ Tried</span>}
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   6. FACTS: Guess gate + flip stickers
   ========================================================= */
function FlipSticker({ num, front, back, cite, color, tilt }: { num: string; front: ReactNode; back: ReactNode; cite: ReactNode; color: string; tilt: string }) {
  const [flip, setFlip] = useState(false)
  return (
    <div className={`home-flip ${tilt}`}>
      <button type="button" className={`home-flip-in ${flip ? 'flipped' : ''}`} onClick={() => setFlip(f => !f)} aria-pressed={flip}
        aria-label={flip ? 'Show the number again' : 'Flip to see what Brainy says'}>
        <span className={`home-flip-face home-flip-front ${color}`}>
          <span className="big-num">{num}</span>
          <span className="home-flip-text">{front}</span>
          <span className="home-flip-hint">Tap to flip ↻</span>
        </span>
        <span className="home-flip-face home-flip-back bg-white">
          <Brainy size={56} mood="wow" />
          <span className="home-flip-text">{back}</span>
        </span>
      </button>
      <div className="home-flip-cite">{cite}</div>
    </div>
  )
}

function Facts() {
  return (
    <section className="section home-facts-sec">
      <div className="wrap">
        <Reveal>
          <div className="home-head center">
            <span className="chip bg-pink">Think first</span>
            <h2>Kids and AI, <span className="hl">by the numbers</span></h2>
            <p className="lead">Make a guess before you peek. Guessing first charges your brain!</p>
          </div>
        </Reveal>

        <div className="home-gate">
          <GuessGate id="home-kids-vs-parents" color="bg-sky"
            question="UNICEF asked kids (12 to 17) and their parents in 10 countries: have you used AI? Who said yes more?"
            options={['Parents, by a lot', 'About the same', 'Kids, by a lot']} answer={2}
            reveal={
              <div>
                <div className="home-bars">
                  <div className="home-bar-row">
                    <span className="home-bar-who"><Brainy size={40} mood="wow" /> Kids</span>
                    <span className="home-bar-track"><motion.span className="home-bar-fill bg-pink" initial={{ width: 0 }} animate={{ width: '38%' }} transition={{ duration: .9, delay: .2 }} /></span>
                    <b className="home-bar-num">38%</b>
                  </div>
                  <div className="home-bar-row">
                    <span className="home-bar-who"><span className="home-bar-emoji" aria-hidden>🧑‍🦳</span> Parents</span>
                    <span className="home-bar-track"><motion.span className="home-bar-fill bg-sun" initial={{ width: 0 }} animate={{ width: '12%' }} transition={{ duration: .9, delay: .4 }} /></span>
                    <b className="home-bar-num">12%</b>
                  </div>
                </div>
                <p style={{ margin: '12px 0 0', fontWeight: 700 }}>
                  Kids were <span className="hl">over 3 times</span> more likely to use AI than their parents (38% vs 12% on average).
                  <Cite id="unicefBrief" n="UNICEF 2026" /> So you might be the AI expert at home. Teach your family to think first too!
                </p>
              </div>
            } />
        </div>

        <div className="home-flips">
          <FlipSticker num="60%" color="bg-coral" tilt="tilt-l"
            front="of kids who use AI use it for homework."
            back="Use AI to help you learn, not to do the thinking for you. Try it yourself first!"
            cite={<Cite id="unicefBrief" n="UNICEF 2026" />} />
          <FlipSticker num="1 in 10" color="bg-lime" tilt="tilt-r"
            front="kids who use AI ask it for advice about worries."
            back="For big worries, a real person is the best helper. Talk to a grown-up you trust."
            cite={<Cite id="unicefBrief" n="UNICEF 2026" />} />
          <FlipSticker num="72%" color="bg-grape" tilt="tilt-l"
            front="of US teens have tried an AI 'friend' chatbot."
            back="A chatbot can chat like a friend, but it is not a real friend. Real friends are people."
            cite={<Cite id="commonSense" n="Common Sense 2025" />} />
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   7. MEET THE CAST
   ========================================================= */
const CAST_CARDS: { who: Who; name: string; role: string; bg: string; idle: { mood: Mood; say: string }; act: { mood: Mood; say: string } }[] = [
  { who: 'bolt', name: 'Bolt', role: 'The AI helper', bg: 'bg-sky', idle: { mood: 'happy', say: 'Ask me anything!' }, act: { mood: 'oops', say: '...then check my answer, please!' } },
  { who: 'brainy', name: 'Brainy', role: 'Your brain, the boss', bg: 'bg-pink', idle: { mood: 'happy', say: 'Think first!' }, act: { mood: 'wow', say: "I'm the boss of my own ideas!" } },
  { who: 'ollie', name: 'Ollie', role: 'The fact-checking owl', bg: 'bg-lime', idle: { mood: 'think', say: 'Hoo says so?' }, act: { mood: 'happy', say: 'How do you know? Let us check!' } },
]

function CastCard({ c, i }: { c: (typeof CAST_CARDS)[number]; i: number }) {
  const [on, setOn] = useState(false)
  const s = on ? c.act : c.idle
  return (
    <Reveal delay={i * .08}>
      <motion.button type="button" className={`sticker home-cast ${c.bg} ${on ? 'on' : ''}`} aria-pressed={on}
        onClick={() => setOn(o => !o)}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setOn(true) }}
        onPointerLeave={e => { if (e.pointerType === 'mouse') setOn(false) }}
        whileHover={{ y: -6, rotate: i === 1 ? 1.5 : -1.5 }} whileTap={{ scale: .96 }}>
        <span className="home-cast-pic"><Cast who={c.who} size={120} mood={s.mood} /></span>
        <span className="home-cast-name">{c.name}</span>
        <span className="chip">{c.role}</span>
        <AnimatePresence mode="wait">
          <motion.span key={String(on)} className="bubble home-cast-say" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
            "{s.say}"
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </Reveal>
  )
}

/* =========================================================
   PAGE
   ========================================================= */
export default function Home() {
  const reduce = useReducedMotion()
  const toMap = () => document.getElementById('home-map')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  const words = ['Your', 'brain', 'is', 'the']
  const prog = useProgress()

  return (
    <div className="home">
      {/* ---------- HERO ---------- */}
      <header className="home-hero">
        <div className="home-deco" aria-hidden>
          <span className="home-d home-d1" /><span className="home-d home-d2" /><span className="home-d home-d3" />
          <span className="home-d home-d4" /><span className="home-d home-d5" /><span className="home-d home-d6" />
        </div>
        <div className="wrap home-hero-grid">
          <div className="home-hero-copy">
            <span className="chip bg-white">⭐ Welcome to Think First</span>
            <h1 className="home-h1">
              {words.map((w, i) => (
                <motion.span key={i} className="home-w" initial={reduce ? false : { opacity: 0, y: 30, rotate: -6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: .05 * i, type: 'spring', stiffness: 260, damping: 16 }}>{w} </motion.span>
              ))}
              <motion.span className="home-w home-tag home-tag-boss" initial={reduce ? false : { opacity: 0, scale: .3, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: -3 }} transition={{ delay: .3, type: 'spring', stiffness: 300, damping: 12 }}>boss.</motion.span>
              <br />
              {['AI', 'is', 'the'].map((w, i) => (
                <motion.span key={'b' + i} className="home-w" initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .45 + .05 * i, type: 'spring', stiffness: 260, damping: 16 }}>{w} </motion.span>
              ))}
              <motion.span className="home-w home-tag home-tag-helper" initial={reduce ? false : { opacity: 0, scale: .3, rotate: 20 }} animate={{ opacity: 1, scale: 1, rotate: 2 }} transition={{ delay: .7, type: 'spring', stiffness: 300, damping: 12 }}>helper.</motion.span>
            </h1>
            <p className="lead home-hero-lead">AI is a clever helper. But it can make mistakes. Learn to think first, check facts and stay safe. Then win your badge!</p>
            <div className="home-cta">
              <a href="#/meet" className="btn big bg-coral">Start the quest ▶</a>
              <button type="button" className="btn big ghost" onClick={toMap}>🗺️ See the map</button>
            </div>
          </div>
          <div className="home-hero-stage">
            <TugOfWar />
          </div>
        </div>

        <div className="wrap home-next-wrap">
          <WhereNext prog={prog} onMap={toMap} />
        </div>

        <div className="wrap home-meet">
          <Reveal>
            <div className="home-meet-head">
              <span className="chip bg-white">Episode 1</span>
              <h2>The gang meets</h2>
            </div>
          </Reveal>
          <div className="home-meet-grid">
            <Chat title="Bolt, Brainy and Ollie say hi" lines={MEET_LINES} />
            <CatchIt />
          </div>
        </div>
      </header>

      <BatteryBlock />
      <QuestMap prog={prog} />
      <Inside prog={prog} />
      <Facts />

      {/* ---------- CAST ---------- */}
      <section className="section home-cast-sec">
        <div className="wrap">
          <Reveal>
            <div className="home-head center">
              <span className="chip bg-sky">Your team</span>
              <h2>Meet the cast</h2>
              <p className="lead">Hover or tap a friend to see what they say.</p>
            </div>
          </Reveal>
          <div className="grid g3 home-cast-row">
            {CAST_CARDS.map((c, i) => <CastCard key={c.who} c={c} i={i} />)}
          </div>
        </div>
      </section>

      {/* ---------- GROWN-UPS ---------- */}
      <section className="home-grown-sec">
        <div className="wrap">
          <div className="sticker bg-ink home-grown">
            <div className="home-grown-pic" aria-hidden><Ollie size={110} mood="happy" /></div>
            <div className="home-grown-copy">
              <span className="chip home-grown-chip">For parents and teachers</span>
              <h3>Grown-ups, learn alongside your child</h3>
              <p>At least 3 in 4 parents in UNICEF's 10-country survey had never used AI.<Cite id="unicefBrief" n="UNICEF 2026" /> Kids are using it already, so the best plan is to learn together. Our grown-ups corner has simple tips for home and class, and every fact on this site links to its source.</p>
            </div>
            <div className="home-grown-btns">
              <a href="#/grownups" className="btn bg-sun">👪 Grown-ups corner →</a>
              <a href="#/sources" className="btn ghost">Where our facts come from</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
