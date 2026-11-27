/* =========================================================
   CLASSROOM WORKSHOP: a 45 minute session a volunteer runs with one laptop and a projector.
   Start screen (plan, timings, what to prepare) + a full-screen "stage" that is part slide deck,
   part game show. Keys: → / Space / PageDown next, ← / PageUp back, F full screen, N notes, Esc exit.
   The current step and the class's votes are kept in localStorage 'thinkfirst.workshop.v1'.
   This page never charges the Brain Battery: it is the facilitator's tool, not a child's game.
   ========================================================= */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Bolt, go } from '../core'
import { Brainy, Ollie } from '../characters'
import { makeSteps, type Step } from '../workshop/steps'
import { StepCtx, type StepApi } from '../workshop/kit'
import './Workshop.css'

const KEY = 'thinkfirst.workshop.v1'
type Saved = { step: number; data: Record<string, unknown>; chime: boolean; notes: boolean }
const FRESH: Saved = { step: 0, data: {}, chime: true, notes: false }

function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!v || typeof v !== 'object') return FRESH
    return {
      step: Number.isInteger(v.step) ? v.step : 0,
      data: v.data && typeof v.data === 'object' ? v.data : {},
      chime: v.chime !== false,
      notes: v.notes === true,
    }
  } catch { return FRESH }
}
function save(s: Saved) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode: still works, just not remembered */ }
}

/* ---------- Fullscreen with vendor fallback (Safari) ---------- */
type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void }
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }
const fsElement = () => document.fullscreenElement ?? (document as FsDoc).webkitFullscreenElement ?? null
const fsSupported = () => typeof document !== 'undefined' && !!(document.fullscreenEnabled || (document.documentElement as FsEl).webkitRequestFullscreen)
async function enterFs(el: HTMLElement | null) {
  if (!el) return
  try {
    if (el.requestFullscreen) await el.requestFullscreen()
    else await (el as FsEl).webkitRequestFullscreen?.()
  } catch { /* not allowed here: the stage already fills the window */ }
}
async function exitFs() {
  try {
    if (!fsElement()) return
    if (document.exitFullscreen) await document.exitFullscreen()
    else await (document as FsDoc).webkitExitFullscreen?.()
  } catch { /* ignore */ }
}

function FsIcon({ out }: { out: boolean }) {
  // four corners: pointing out to go full screen, pointing in to leave it
  const d = out
    ? 'M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5'
    : 'M3 8V3h5M21 8V3h-5M3 16v5h5M21 16v5h-5'
  return <svg className="ws-fs-i" viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d={d} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

/* minutes where each step starts, for the plan and the progress bar */
function starts(steps: Step[]) {
  const out: number[] = []
  let t = 0
  for (const s of steps) { out.push(t); t += s.min }
  return { at: out, total: t }
}

export default function Workshop() {
  const [saved, setSaved] = useState<Saved>(load)
  const [stage, setStage] = useState(false)
  useEffect(() => save(saved), [saved])

  const leave = useCallback((to: string) => { setStage(false); void exitFs(); go(to) }, [])
  const steps = useMemo(() => makeSteps(leave), [leave])
  const { at, total } = useMemo(() => starts(steps), [steps])
  const step = Math.max(0, Math.min(steps.length - 1, saved.step))

  const open = (from?: number) => {
    if (from !== undefined) setSaved(s => ({ ...s, step: from }))
    setStage(true)
  }
  const restart = () => { setSaved(s => ({ ...FRESH, chime: s.chime })); setStage(true) }

  return (
    <>
      <StartScreen steps={steps} at={at} total={total} resumeAt={step} onStart={() => open(0)} onResume={() => open()} onRestart={restart} onJump={i => open(i)} />
      {stage && createPortal(
        <Stage steps={steps} at={at} total={total} saved={saved} setSaved={setSaved} onExit={() => { void exitFs(); setStage(false) }} />,
        document.body,
      )}
    </>
  )
}

/* =========================================================
   START SCREEN (for the facilitator)
   ========================================================= */
const PREP = [
  { e: '💻', t: 'Laptop charged, projector tested. Make the browser window full screen.' },
  { e: '📶', t: 'Open this page once while online. After that it works with no internet.' },
  { e: '📄', t: 'Paper and pencils: 1 big sheet per group of 4 or 5.' },
  { e: '🖍️', t: 'Chalk or a marker for the board. Write: "My brain is the boss. AI is the helper."' },
  { e: '🔈', t: 'Speakers low. The timer has its own quiet bell you can switch off.' },
  { e: '👀', t: 'Read the notes for each step below. They tell you what to say.' },
]
const KEYS = [
  { k: '→ / Space', t: 'next' }, { k: '←', t: 'back' }, { k: 'F', t: 'full screen' }, { k: 'N', t: 'notes' }, { k: 'Esc', t: 'exit' },
]

function StartScreen({ steps, at, total, resumeAt, onStart, onResume, onRestart, onJump }: {
  steps: Step[]; at: number[]; total: number; resumeAt: number
  onStart: () => void; onResume: () => void; onRestart: () => void; onJump: (i: number) => void
}) {
  const reduce = useReducedMotion()
  const [ticks, setTicks] = useState<boolean[]>(PREP.map(() => false))
  return (
    <div className="ws-page">
      <header className="section bg-sun ws-hero">
        <div className="wrap ws-hero-grid">
          <div>
            <span className="chip">For volunteers and teachers</span>
            <h1 style={{ marginTop: 14 }}>Classroom <span className="squig">Workshop</span></h1>
            <p className="lead" style={{ color: 'var(--ink)' }}>A {total} minute session for one laptop and a projector. Big screens, hands-up votes, games and a group challenge. It works offline.</p>
            <div className="ws-hero-btns">
              {resumeAt > 0 ? (
                <>
                  <button className="btn big bg-mint" onClick={onResume}>▶ Resume at step {resumeAt + 1}</button>
                  <button className="btn ghost" onClick={onRestart}>↺ Start again from step 1</button>
                </>
              ) : (
                <button className="btn big bg-mint" onClick={onStart}>▶ Start workshop</button>
              )}
            </div>
          </div>
          <div className="ws-hero-cast" aria-hidden>
            <motion.div animate={reduce ? {} : { y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3.2 }}><Bolt size={150} mood="happy" wave decorative /></motion.div>
            <motion.div animate={reduce ? {} : { y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.6, delay: .5 }}><Brainy size={130} mood="happy" decorative /></motion.div>
            <motion.div animate={reduce ? {} : { y: [0, -9, 0] }} transition={{ repeat: Infinity, duration: 3.4, delay: 1 }}><Ollie size={120} mood="happy" decorative /></motion.div>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="wrap">
          <div className="ws-glance">
            <div className="sticker bg-sky"><b className="big-num">{total}</b><span>minutes</span></div>
            <div className="sticker bg-pink"><b className="big-num">{steps.length}</b><span>steps</span></div>
            <div className="sticker bg-lime"><b className="big-num">8 to 14</b><span>years old</span></div>
            <div className="sticker bg-paper"><b className="big-num">0</b><span>internet needed</span></div>
          </div>

          <div className="ws-prep-grid">
            <div className="sticker ws-prep">
              <h2>What to prepare</h2>
              <ul>
                {PREP.map((p, i) => (
                  <li key={i}>
                    <button className={`ws-tick ${ticks[i] ? 'on' : ''}`} aria-pressed={ticks[i]} onClick={() => setTicks(t => t.map((x, j) => (j === i ? !x : x)))}>
                      <span className="ws-tick-box" aria-hidden>{ticks[i] ? '✓' : ''}</span>
                      <span aria-hidden>{p.e}</span> <span>{p.t}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="ws-col">
              <div className="sticker bg-paper ws-keys">
                <h3>Driving the stage</h3>
                <ul>{KEYS.map(k => <li key={k.k}><kbd>{k.k}</kbd> {k.t}</li>)}</ul>
                <p className="muted">Or tap the big buttons at the bottom of the screen. A presenter clicker works too.</p>
              </div>
              <div className="sticker bg-mint ws-care">
                <h3>Look after the class</h3>
                <p>Step 11 has a story for older kids (12+). It stays hidden unless you tap it. Skip it with younger children.</p>
                <p>If a child shares something worrying, listen, thank them, and tell their teacher privately.</p>
              </div>
            </div>
          </div>

          <h2 className="ws-plan-h">The session plan</h2>
          <ol className="ws-plan">
            {steps.map((s, i) => (
              <li key={s.id} className="sticker ws-plan-item" style={{ ['--c' as string]: s.color }}>
                <div className="ws-plan-top">
                  <span className="ws-plan-n">{i + 1}</span>
                  <div className="ws-plan-t">
                    <small>{s.kicker} · minute {at[i]} to {at[i] + s.min}</small>
                    <b>{s.title}</b>
                  </div>
                  <button className="btn ghost ws-plan-go" onClick={() => onJump(i)} aria-label={`Open step ${i + 1}: ${s.title}`}>Open ▶</button>
                </div>
                <details className="ws-plan-notes">
                  <summary>Facilitator notes</summary>
                  <NotesBody s={s} />
                </details>
              </li>
            ))}
          </ol>
          <p className="muted center ws-src">Activities follow the fellows' research on teaching AI ethics to children. <a href="#/sources">Where our facts come from</a> · <a href="#/grownups">Grown-ups corner</a></p>
        </div>
      </section>
    </div>
  )
}

function NotesBody({ s }: { s: Step }) {
  return (
    <div className="ws-notes-body">
      <div><b className="ws-nh">🗣️ Say</b><ul>{s.notes.say.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      <div><b className="ws-nh">👐 Do</b><ul>{s.notes.do.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      <div className="ws-local"><b className="ws-nh">🌏 In your language</b><p>{s.notes.local}</p></div>
    </div>
  )
}

/* =========================================================
   STAGE (projector mode)
   ========================================================= */
function Stage({ steps, at, total, saved, setSaved, onExit }: {
  steps: Step[]; at: number[]; total: number; saved: Saved
  setSaved: (fn: (s: Saved) => Saved) => void; onExit: () => void
}) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const advance = useRef<(() => boolean) | null>(null)
  const [isFs, setIsFs] = useState(false)
  const [dir, setDir] = useState(1)
  const i = Math.max(0, Math.min(steps.length - 1, saved.step))
  const s = steps[i]
  const last = i === steps.length - 1
  const notes = saved.notes

  const goTo = useCallback((n: number) => {
    const to = Math.max(0, Math.min(steps.length - 1, n))
    setDir(to >= i ? 1 : -1)
    setSaved(x => ({ ...x, step: to }))
  }, [i, steps.length, setSaved])
  const next = useCallback(() => {
    if (advance.current?.()) return
    if (last) { onExit(); return }
    goTo(i + 1)
  }, [goTo, i, last, onExit])
  const prev = useCallback(() => goTo(i - 1), [goTo, i])
  const toggleNotes = useCallback(() => setSaved(x => ({ ...x, notes: !x.notes })), [setSaved])
  const toggleFs = useCallback(() => { if (fsElement()) void exitFs(); else void enterFs(ref.current) }, [])

  // lock page scroll under the stage, go full screen on open, tidy up on close
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    void enterFs(ref.current)
    ref.current?.focus()
    return () => { document.body.style.overflow = prevOverflow; void exitFs() }
  }, [])
  useEffect(() => {
    const on = () => setIsFs(!!fsElement())
    document.addEventListener('fullscreenchange', on)
    document.addEventListener('webkitfullscreenchange', on)
    return () => { document.removeEventListener('fullscreenchange', on); document.removeEventListener('webkitfullscreenchange', on) }
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      const tag = t?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) return
      // a keyboard user on a focused button: let the button handle Space / Enter.
      // (After a mouse or finger tap, focus goes back to the stage, so Space still means "next".)
      if ((e.key === ' ' || e.key === 'Enter') && (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY')) return
      switch (e.key) {
        case 'ArrowRight': case 'PageDown': case ' ': e.preventDefault(); next(); break
        case 'ArrowLeft': case 'PageUp': e.preventDefault(); prev(); break
        case 'Home': e.preventDefault(); goTo(0); break
        case 'End': e.preventDefault(); goTo(steps.length - 1); break
        case 'f': case 'F': e.preventDefault(); toggleFs(); break
        case 'n': case 'N': e.preventDefault(); toggleNotes(); break
        case 'Escape': e.preventDefault(); if (fsElement()) void exitFs(); else onExit(); break
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [next, prev, goTo, toggleFs, toggleNotes, onExit, steps.length])

  const api: StepApi = useMemo(() => ({
    stepId: s.id,
    data: saved.data,
    update: (k, fn) => setSaved(x => ({ ...x, data: { ...x.data, [k]: fn(x.data[k]) } })),
    advance,
    chimeOn: saved.chime,
    setChimeOn: on => setSaved(x => ({ ...x, chime: on })),
  }), [s.id, saved.data, saved.chime, setSaved])

  const doneMin = at[i]
  const View = s.View
  return (
    <div ref={ref} className={`ws-stage ${notes ? 'has-notes' : ''}`} role="dialog" aria-modal="true" aria-label="Workshop stage" tabIndex={-1}
      style={{ ['--step' as string]: s.color }}
      onClick={e => {
        // a pointer tap (detail > 0) on a button: hand focus back to the stage so Space / arrows drive the deck,
        // instead of pressing the same counter again
        if (e.detail > 0 && (e.target as HTMLElement).closest('button')) ref.current?.focus({ preventScroll: true })
      }}>
      <header className="ws-top">
        <div className="ws-prog" aria-hidden>
          {steps.map((x, j) => (
            <button key={x.id} tabIndex={-1} className={`ws-seg ${j < i ? 'done' : j === i ? 'now' : ''}`} style={{ flexGrow: x.min, ['--c' as string]: x.color }}
              onClick={() => goTo(j)} title={`${j + 1}. ${x.title}`} />
          ))}
        </div>
        <div className="ws-top-row">
          <span className="chip ws-stepchip">Step {i + 1} of {steps.length}</span>
          <span className="chip ws-kicker" style={{ background: s.color }}>{s.kicker}</span>
          <h2 className="ws-title" aria-live="polite">{s.title}</h2>
          <span className="ws-clock" title="Planned time">⏱ {s.min} min <small>· minute {doneMin} of {total}</small></span>
        </div>
      </header>

      <div className="ws-body">
        <div className="ws-main">
          <motion.div key={s.id} className="ws-view"
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 60 * dir }} animate={{ opacity: 1, x: 0 }}
            transition={reduce ? { duration: .15 } : { type: 'spring', stiffness: 260, damping: 28 }}>
            <StepCtx.Provider value={api}>
              <View />
            </StepCtx.Provider>
          </motion.div>
        </div>
        {notes && (
          <aside className="ws-notes" aria-label="Facilitator notes">
            <div className="ws-notes-head">
              <b>Notes for step {i + 1}</b>
              <button className="ws-x" onClick={toggleNotes} aria-label="Hide notes">✕</button>
            </div>
            <NotesBody s={s} />
            <p className="ws-notes-tip">Tip: press N to hide these before the class looks.</p>
          </aside>
        )}
      </div>

      <footer className="ws-bar">
        <button className="btn ghost ws-b" onClick={prev} disabled={i === 0} aria-label="Back"><span aria-hidden>←</span><span className="ws-bl">Back</span></button>
        <button className="btn ghost ws-b" onClick={onExit} aria-label="Exit the stage"><span aria-hidden>✕</span><span className="ws-bl">Exit</span></button>
        <button className={`btn ws-b ${notes ? 'bg-sun' : 'ghost'}`} onClick={toggleNotes} aria-pressed={notes} aria-label="Facilitator notes"><span aria-hidden>📝</span><span className="ws-bl">Notes</span></button>
        {fsSupported() && (
          <button className="btn ghost ws-b" onClick={toggleFs} aria-pressed={isFs} aria-label={isFs ? 'Leave full screen' : 'Full screen'}>
            <FsIcon out={isFs} /><span className="ws-bl">{isFs ? 'Leave full screen' : 'Full screen'}</span>
          </button>
        )}
        <span className="ws-spacer" />
        <button className="btn big ws-next" onClick={next}>{last ? 'Finish ✓' : <>Next <span aria-hidden>→</span></>}</button>
      </footer>
    </div>
  )
}
