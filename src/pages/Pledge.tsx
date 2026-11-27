import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Bolt, BrainIcon, go, useBrain, type Mood } from '../core'
import { Brainy, Cast, Chat, Ollie, type Who } from '../characters'
import './Pledge.css'

/* =========================================================
   MY BADGE: the finish line.
   Brain battery, five stampable promises, a thumbprint signature
   and a printable "AI Wise Explorer" badge.
   ========================================================= */

const BRAIN_KEY = 'thinkfirst.brain.v1'
const PLEDGE_KEY = 'thinkfirst.pledge.v1'

const LEVELS = [
  { n: 1, keys: ['meet'], to: '/meet', label: 'Meet the Machine', budget: 22, color: 'bg-sky', emoji: '🤖' },
  { n: 2, keys: ['wrong'], to: '/wrong', label: 'When AI Goes Wrong', budget: 22, color: 'bg-coral', emoji: '⚠️' },
  { n: 3, keys: ['wise'], to: '/wise', label: 'Be AI Wise', budget: 26, color: 'bg-mint', emoji: '🧠' },
  { n: 4, keys: ['play', 'game'], to: '/play', label: 'Play', budget: 24, color: 'bg-pink', emoji: '🎮' },
]

type Promise5 = { id: string; title: string; say: string; icon: string; color: string; who: Who; mood: Mood; react: string }
const PROMISES: Promise5[] = [
  { id: 'think', title: 'Think first, then ask', say: 'I try it myself before I ask AI for help.', icon: '💡', color: 'bg-pink', who: 'brainy', mood: 'wow', react: 'Yes! I get to be the boss!' },
  { id: 'check', title: 'Check and compare', say: 'I check AI answers with a book, a website or a teacher.', icon: '🔍', color: 'bg-lime', who: 'ollie', mood: 'happy', react: 'Hoo! How do we know? We check!' },
  { id: 'secret', title: 'Keep my secrets safe', say: 'No full name, address, school, passwords or face photos.', icon: '🔒', color: 'bg-sky', who: 'bolt', mood: 'happy', react: 'Good thinking. I do not need your address!' },
  { id: 'honest', title: 'Be honest about how I used AI', say: 'I tell my teacher how AI helped me. Honest is brave.', icon: '🙋', color: 'bg-sun', who: 'brainy', mood: 'happy', react: 'Telling the truth makes my brain glow.' },
  { id: 'person', title: 'Talk to a real person when something feels wrong', say: 'A chatbot is not a friend. A grown-up I trust can help.', icon: '🤝', color: 'bg-coral', who: 'ollie', mood: 'happy', react: 'Real people care about you. That is the wisest promise.' },
]

const INKS = [
  { id: 'coral', c: '#ff6b6b' }, { id: 'grape', c: '#8b5cf6' }, { id: 'sky', c: '#1f9fd0' }, { id: 'ink', c: '#1d1b3a' },
]
const THEMES = ['sun', 'mint', 'sky', 'pink'] as const
type Theme = typeof THEMES[number]

type Saved = { stamps: string[]; name: string; signed: boolean; ink: string; theme: Theme }
const EMPTY: Saved = { stamps: [], name: '', signed: false, ink: 'coral', theme: 'sun' }

function readJSON<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? { ...fallback, ...JSON.parse(v) } : fallback } catch { return fallback }
}

function pointsByLevel(log: Record<string, number>) {
  return LEVELS.map(l => {
    let pts = 0
    for (const [id, v] of Object.entries(log)) {
      const bare = id.replace(/^gate:/, '').toLowerCase()
      if (l.keys.some(k => bare.startsWith(k))) pts += v
    }
    const pct = Math.max(0, Math.min(100, Math.round((pts / l.budget) * 100)))
    return { ...l, pts, pct, done: pct >= 50 }
  })
}

function useCountUp(target: number, still: boolean) {
  const [v, setV] = useState(still ? target : 0)
  useEffect(() => {
    if (still) { setV(target); return }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1300)
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, still])
  return v
}

const SEAL = (() => {
  const pts: string[] = []
  const n = 26
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? 44 : 50
    const a = (Math.PI * i) / n
    pts.push(`${(50 + r * Math.sin(a)).toFixed(2)},${(50 - r * Math.cos(a)).toFixed(2)}`)
  }
  return pts.join(' ')
})()

function Fingerprint({ ink, faint = false }: { ink: string; faint?: boolean }) {
  return (
    <svg viewBox="0 0 60 72" aria-hidden className="pl-fp">
      <g fill="none" stroke={faint ? '#c9c4dd' : ink} strokeWidth="3.2" strokeLinecap="round" strokeDasharray={faint ? '4 5' : undefined}>
        <path d="M30 6c-14 0-24 11-24 26 0 12 3 22 8 30" />
        <path d="M30 6c14 0 24 11 24 26 0 10-1 18-4 26" />
        <path d="M30 14c-10 0-17 8-17 19 0 11 3 20 7 27" />
        <path d="M30 14c10 0 17 8 17 19 0 9-1 16-3 23" />
        <path d="M30 22c-6 0-10 5-10 12 0 10 3 18 7 25" />
        <path d="M30 22c6 0 10 5 10 12 0 8-1 14-3 20" />
        <path d="M30 30c-2.5 0-3.5 2-3.5 5 0 9 2 16 5 22" />
        <path d="M33.5 35c0 7 0 12-1 16" />
      </g>
    </svg>
  )
}

/* ---------- The badge itself (used on screen and in the print copy) ---------- */
type BadgeProps = { name: string; level: number; done: number; stars: boolean[]; date: string; signed: boolean; ink: string; theme: Theme; stamps: number }
function Badge({ name, level, done, stars, date, signed, ink, theme, stamps }: BadgeProps) {
  return (
    <div className="pb-wrap">
      <div className={`pb-badge pb-${theme}`}>
        <div className="pb-inner">
          <div className="pb-top">
            <div className="pb-char pb-bolt"><Bolt size={120} mood="happy" /></div>
            <div className="pb-title">
              <span className="pb-kicker">Think First · Official badge</span>
              <div className="pb-h">AI Wise Explorer</div>
            </div>
            <div className="pb-char pb-ollie"><Ollie size={120} mood="happy" /></div>
          </div>

          <div className="pb-mid">
            <div className="pb-seal">
              <svg viewBox="0 0 100 100" aria-hidden className="pb-seal-bg"><polygon points={SEAL} /></svg>
              <div className="pb-seal-in">
                <div className="pb-seal-brain"><BrainIcon size={80} fill={level} /></div>
                <b>{level}%</b>
                <small>brain battery</small>
              </div>
            </div>
            <div className="pb-text">
              <small>This badge is proudly given to</small>
              <div className="pb-name">{name || 'A Brave Thinker'}</div>
              <p>who promised to think first, check and compare, keep secrets safe, be honest about AI and talk to a real person when something feels wrong.</p>
              <div className="pb-motto">My brain is the boss. AI is the helper.</div>
            </div>
          </div>

          <div className="pb-bottom">
            <div className="pb-char pb-brainy"><Brainy size={120} mood="wow" /></div>
            <div className="pb-stats">
              <div className="pb-stat"><small>Brain battery</small><b>{level}%</b></div>
              <div className="pb-stat"><small>Levels completed</small><b>{done} of 4</b>
                <span className="pb-stars" aria-label={`${done} of 4 levels completed`}>{stars.map((s, i) => <span key={i} className={s ? 'on' : ''}>★</span>)}</span>
              </div>
              <div className="pb-stat"><small>Promises</small><b>{stamps} of 5</b></div>
              <div className="pb-stat"><small>Date</small><b>{date}</b></div>
            </div>
            <div className="pb-sign">
              <div className="pb-fp-box"><Fingerprint ink={ink} faint={!signed} /></div>
              <small>{signed ? 'My thumbprint' : 'Thumbprint here'}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- CSS-shape confetti ---------- */
const CONF_COLORS = ['#ffc93c', '#ff6b6b', '#3ddc97', '#4cc9f0', '#8b5cf6', '#ff8fcf', '#b8f35a']
const SHAPES = ['rect', 'dot', 'tri', 'star', 'rect', 'dot'] as const
function Confetti({ seed }: { seed: number }) {
  const pieces = useMemo(() => Array.from({ length: 64 }, (_, i) => {
    const r = (k: number) => { const x = Math.sin(seed * 97 + i * 13.7 + k * 7.3) * 10000; return x - Math.floor(x) }
    return {
      left: r(1) * 100, delay: r(2) * 0.7, dur: 2.4 + r(3) * 1.8, size: 10 + r(4) * 12,
      color: CONF_COLORS[Math.floor(r(5) * CONF_COLORS.length)], shape: SHAPES[Math.floor(r(6) * SHAPES.length)],
      spin: (r(7) > .5 ? 1 : -1) * (360 + r(8) * 540), drift: (r(9) - .5) * 220,
    }
  }), [seed])
  return (
    <div className="pl-confetti" aria-hidden>
      {pieces.map((p, i) => (
        <span key={i} className={`pl-c pl-c-${p.shape}`} style={{
          left: `${p.left}%`, width: p.size, height: p.shape === 'rect' ? p.size * .5 : p.size, background: p.color,
          animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, '--spin': `${p.spin}deg`, '--drift': `${p.drift}px`,
        } as CSSProperties} />
      ))}
    </div>
  )
}

function Stamp({ reduce }: { reduce: boolean }) {
  return (
    <motion.span className="pl-stamp" aria-hidden
      initial={reduce ? { opacity: 0, rotate: -14 } : { scale: 2.6, opacity: 0, rotate: -40 }}
      animate={{ scale: 1, opacity: 1, rotate: -14 }}
      transition={reduce ? { duration: .01 } : { type: 'spring', stiffness: 520, damping: 17 }}>
      I promise!
    </motion.span>
  )
}

function Section({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`section ${className}`}><div className="wrap">{children}</div></section>
}

export default function Pledge() {
  const { level } = useBrain()
  const reduce = !!useReducedMotion()
  const shown = useCountUp(level, reduce)

  const [log, setLog] = useState<Record<string, number>>(() => readJSON(BRAIN_KEY, {}))
  useEffect(() => { const t = window.setTimeout(() => setLog(readJSON(BRAIN_KEY, {})), 60); return () => window.clearTimeout(t) }, [level])
  const lv = pointsByLevel(log)
  const done = lv.filter(l => l.done).length

  const [s, setS] = useState<Saved>(() => readJSON(PLEDGE_KEY, EMPTY))
  useEffect(() => { try { localStorage.setItem(PLEDGE_KEY, JSON.stringify(s)) } catch { /* private mode */ } }, [s])

  const [react, setReact] = useState<{ who: Who; mood: Mood; text: string }>({ who: 'brainy', mood: 'think', text: 'Tap a promise to stamp it. I will cheer for every one!' })
  const [burst, setBurst] = useState(0)
  const [showConf, setShowConf] = useState(false)
  const party = () => {
    if (reduce) return
    setBurst(b => b + 1); setShowConf(true)
  }
  useEffect(() => {
    if (!showConf) return
    const t = window.setTimeout(() => setShowConf(false), 4800)
    return () => window.clearTimeout(t)
  }, [showConf, burst])

  const count = s.stamps.length
  const unlocked = count === PROMISES.length

  const stamp = (p: Promise5) => {
    if (s.stamps.includes(p.id)) { setReact({ who: p.who, mood: 'happy', text: 'Already stamped. A promise stays a promise!' }); return }
    const next = [...s.stamps, p.id]
    setS(v => ({ ...v, stamps: next }))
    if (next.length === PROMISES.length) {
      setReact({ who: 'brainy', mood: 'wow', text: 'All five! Your badge is unlocked. Scroll down!' })
      party()
    } else setReact({ who: p.who, mood: p.mood, text: p.react })
  }

  /* name, with a gentle privacy check */
  const raw = s.name
  const words = raw.trim().split(/\s+/).filter(Boolean)
  const first = (words[0] || '').replace(/[^\p{L}'-]/gu, '').slice(0, 16)
  const display = first ? first.charAt(0).toUpperCase() + first.slice(1) : ''
  const nameWarn = /[\d@]/.test(raw)
    ? 'Numbers or emails? Keep those secret! Your badge only needs your first name.'
    : words.length > 1 ? 'Just your first name is plenty. Remember promise 3!' : ''

  /* thumbprint: press and hold to sign */
  const [holding, setHolding] = useState(false)
  const holdT = useRef<number | undefined>(undefined)
  const sign = () => { setHolding(false); setS(v => ({ ...v, signed: true })); party() }
  const startHold = () => {
    if (s.signed) return
    setHolding(true)
    window.clearTimeout(holdT.current)
    holdT.current = window.setTimeout(sign, 950)
  }
  const endHold = () => { window.clearTimeout(holdT.current); setHolding(false) }
  useEffect(() => () => window.clearTimeout(holdT.current), [])

  const ink = INKS.find(i => i.id === s.ink)?.c ?? INKS[0].c
  const date = useMemo(() => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), [])
  const badgeProps: BadgeProps = { name: display, level, done, stars: lv.map(l => l.done), date, signed: s.signed, ink, theme: s.theme, stamps: count }

  const mood: Mood = level >= 60 ? 'wow' : level > 0 ? 'happy' : 'think'
  const status = level >= 60
    ? { title: 'Fully charged thinker!', text: 'Your brain did the work. That is what bosses do.' }
    : level > 0
      ? { title: 'Charging nicely!', text: 'Every brain charges at its own speed. You can make your pledge now and charge up more later.' }
      : { title: 'Fresh battery, ready to go!', text: 'No points yet, and that is fine. Make your pledge, then visit the levels to charge up.' }

  return (
    <div className="pl">
      {/* ---------- HERO: big brain battery ---------- */}
      <header className="section bg-sun pl-hero">
        <div className="wrap pl-hero-grid">
          <div>
            <span className="chip">🏁 The finish line</span>
            <h1 style={{ marginTop: 14 }}>Your <span className="squig">AI Wise</span> badge</h1>
            <p className="lead" style={{ color: 'var(--ink)' }}>Stamp five promises, sign with your thumb, and print a badge that says your brain is the boss.</p>
            <div className="pl-status sticker">
              <Brainy size={72} mood={mood} />
              <div><b>{status.title}</b><span>{status.text}</span></div>
            </div>
          </div>

          <div className="pl-battery sticker" aria-label={`Your brain battery is ${level} percent`}>
            <div className="chip">Brain battery</div>
            <motion.div className="pl-battery-brain" animate={reduce ? {} : { scale: [1, 1.04, 1] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
              <BrainIcon size={190} fill={shown} />
            </motion.div>
            <div className="big-num pl-pct">{shown}%</div>
            <div className="pl-cell" aria-hidden>
              {Array.from({ length: 10 }, (_, i) => <span key={i} className={shown >= (i + 1) * 10 ? 'on' : shown > i * 10 ? 'half' : ''} />)}
              <i className="pl-nub" />
            </div>
            <p className="muted pl-battery-note">Charged by thinking first, checking facts, keeping secrets safe and spotting unfair AI.</p>
          </div>
        </div>
      </header>

      <Section>
        <div className="pl-chat-row">
          <Chat title="At the finish line" lines={[
            { who: 'brainy', text: 'We made it to the finish line!', mood: 'happy' },
            { who: 'bolt', text: 'I helped a bit. Beep boop!', mood: 'happy' },
            { who: 'ollie', text: 'Helping is good. But who did the thinking?', mood: 'think' },
            { who: 'brainy', text: 'Me! The brain is the boss.', mood: 'wow' },
            { who: 'bolt', text: 'And I am the helper. Deal!', mood: 'happy' },
          ]} />
        </div>
      </Section>

      {/* ---------- Charge-up stations (only if under 60%) ---------- */}
      {level < 60 && (
        <Section className="pl-stations-sec">
          <div className="pl-encourage sticker bg-mint">
            <div className="pl-encourage-who"><Bolt size={110} mood="happy" wave /></div>
            <div>
              <h2>Want more brain power?</h2>
              <p style={{ fontWeight: 700 }}>Your battery is at {level}%. That is a real start, and nobody is in a hurry. Visit a charge-up station below. Each level fills it more. Your badge works at any level.</p>
            </div>
          </div>
          <div className="grid g4 pl-stations">
            {lv.map(l => (
              <button key={l.n} className={`sticker tap pl-station ${l.color}`} onClick={() => go(l.to)}>
                <span className="chip">Level {l.n}</span>
                <span className="pl-station-emoji" aria-hidden>{l.emoji}</span>
                <b className="pl-station-name">{l.label}</b>
                <span className="pl-mini" aria-hidden><span style={{ width: `${l.pct}%` }} /></span>
                <span className="pl-station-state">{l.done ? '★ Charged!' : l.pts > 0 ? 'Charging…' : 'Not started yet'}</span>
                <span className="pl-station-go">Go charge →</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {/* ---------- THE PLEDGE ---------- */}
      <Section className="pl-pledge-sec">
        <div className="center">
          <span className="chip">Step 1</span>
          <h2 style={{ marginTop: 12 }}>Stamp your five promises</h2>
          <p className="lead">Read each one. If you mean it, tap to stamp it.</p>
        </div>

        <div className="pl-react" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={react.text} className="pl-react-in" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
              <Cast who={react.who} size={78} mood={react.mood} />
              <div className="bubble pl-react-bubble">{react.text}</div>
            </motion.div>
          </AnimatePresence>
          <div className="pl-slots" aria-label={`${count} of 5 promises stamped`}>
            {PROMISES.map(p => <span key={p.id} className={s.stamps.includes(p.id) ? 'on' : ''}>{s.stamps.includes(p.id) ? '✓' : ''}</span>)}
            <b>{count}/5</b>
          </div>
        </div>

        <ol className="pl-promises">
          {PROMISES.map((p, i) => {
            const on = s.stamps.includes(p.id)
            return (
              <li key={p.id}>
                <button className={`sticker pl-promise ${on ? 'on ' + p.color : ''}`} aria-pressed={on} onClick={() => stamp(p)}>
                  <span className="pl-pnum">{i + 1}</span>
                  <span className="pl-picon" aria-hidden>{p.icon}</span>
                  <span className="pl-ptext">
                    <span className="pl-ptitle">{p.title}</span>
                    <span className="pl-psay">{p.say}</span>
                  </span>
                  {!on && <span className="pl-pcta" aria-hidden>Tap to stamp</span>}
                  <AnimatePresence>{on && <Stamp reduce={reduce} />}</AnimatePresence>
                </button>
              </li>
            )
          })}
        </ol>
      </Section>

      {/* ---------- Make it yours ---------- */}
      <Section className="pl-make-sec">
        <div className="center">
          <span className="chip">Step 2</span>
          <h2 style={{ marginTop: 12 }}>Make the badge yours</h2>
        </div>
        <div className="grid g3 pl-make">
          <div className="sticker bg-sky">
            <label htmlFor="pl-name" className="pl-label">Your first name <span className="muted">(you can skip this)</span></label>
            <input id="pl-name" className="pl-input" value={s.name} maxLength={30} autoComplete="off" placeholder="e.g. Anu"
              onChange={e => setS(v => ({ ...v, name: e.target.value }))} />
            <AnimatePresence>
              {nameWarn && (
                <motion.div className="pl-ollie-warn" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <Ollie size={56} mood="wow" /><span className="bubble">{nameWarn}</span>
                </motion.div>
              )}
            </AnimatePresence>
            <p className="pl-hint">Only your first name. Never your full name, school or address.</p>
          </div>

          <div className="sticker bg-pink">
            <span className="pl-label">Badge colour</span>
            <div className="pl-swatches" role="radiogroup" aria-label="Badge colour">
              {THEMES.map(t => (
                <button key={t} role="radio" aria-checked={s.theme === t} aria-label={t} className={`pl-swatch bg-${t} ${s.theme === t ? 'on' : ''}`} onClick={() => setS(v => ({ ...v, theme: t }))} />
              ))}
            </div>
            <span className="pl-label" style={{ marginTop: 16 }}>Thumbprint ink</span>
            <div className="pl-swatches" role="radiogroup" aria-label="Ink colour">
              {INKS.map(i => (
                <button key={i.id} role="radio" aria-checked={s.ink === i.id} aria-label={`${i.id} ink`} className={`pl-swatch ${s.ink === i.id ? 'on' : ''}`} style={{ background: i.c }} onClick={() => setS(v => ({ ...v, ink: i.id }))} />
              ))}
            </div>
          </div>

          <div className="sticker bg-lime pl-thumb-card">
            <span className="pl-label">Sign with your thumb</span>
            <button className={`pl-thumb ${holding ? 'holding' : ''} ${s.signed ? 'done' : ''}`}
              onPointerDown={startHold} onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold}
              onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !s.signed) { e.preventDefault(); sign() } }}
              onContextMenu={e => e.preventDefault()}
              aria-label={s.signed ? 'Signed with your thumbprint' : 'Press and hold to sign with your thumbprint'}>
              <svg viewBox="0 0 100 100" className="pl-ring" aria-hidden><circle cx="50" cy="50" r="45" /></svg>
              <span className="pl-thumb-fp"><Fingerprint ink={ink} faint={!s.signed && !holding} /></span>
            </button>
            <p className="pl-hint" style={{ textAlign: 'center' }}>{s.signed ? 'Signed! Real explorers sign their promises.' : holding ? 'Keep holding…' : 'Press and hold the pad.'}</p>
          </div>
        </div>
      </Section>

      <Section>
        <Chat title="Before you print" lines={[
          { who: 'ollie', text: 'A promise is only words, until you do it.', mood: 'think' },
          { who: 'brainy', text: 'So I will do it every day. Think first. Check. Keep secrets safe.', mood: 'happy' },
          { who: 'bolt', text: 'And if something online feels wrong?', mood: 'think' },
          { who: 'brainy', text: 'I talk to a real person. A grown-up I trust.', mood: 'happy' },
          { who: 'ollie', text: 'Hoo! That is wise.', mood: 'happy' },
        ]} />
      </Section>

      {/* ---------- THE BADGE ---------- */}
      <Section className="pl-badge-sec">
        <div className="center">
          <span className="chip">Step 3</span>
          <h2 style={{ marginTop: 12 }}>{unlocked ? 'Your badge is ready!' : 'Your badge is waiting'}</h2>
          {!unlocked && <p className="lead">Stamp all five promises to unlock it. {5 - count} to go!</p>}
        </div>
        <div className={`pl-badge-stage ${unlocked ? 'open' : 'locked'}`}>
          <Badge {...badgeProps} />
          {!unlocked && (
            <div className="pl-lock">
              <span className="pl-lock-icon" aria-hidden>🔒</span>
              <b>{count} of 5 promises stamped</b>
              <a href="#" className="btn ghost" onClick={e => { e.preventDefault(); document.querySelector('.pl-pledge-sec')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }) }}>Back to the promises ↑</a>
            </div>
          )}
        </div>
        {unlocked && (
          <div className="pl-actions">
            <button className="btn big bg-mint" onClick={() => window.print()}>🖨️ Print my badge</button>
            <button className="btn ghost" onClick={party}>🎉 Celebrate again</button>
            <a href="#/play" className="btn ghost">Keep playing →</a>
          </div>
        )}
        {unlocked && <p className="center muted pl-print-tip">Tip: it prints on one A4 page, sideways. Ask a grown-up to help with the printer.</p>}
      </Section>

      {showConf && <Confetti key={burst} seed={burst} />}

      {unlocked && <style>{'@media print { @page { size: A4 landscape; margin: 10mm; } }'}</style>}
      {unlocked && createPortal(<div className="pledge-print" aria-hidden><Badge {...badgeProps} /></div>, document.body)}
    </div>
  )
}
