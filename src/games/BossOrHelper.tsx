import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'framer-motion'
import { Bolt, Cite } from '../core'
import { Brainy } from '../characters'
import { playSfx } from '../sfx'
import { EndScreen, Intro, shuffle, useModalTop, type GameProps } from './kit'
import './BossOrHelper.css'

/* GAME 8: BOSS OR HELPER?
   Jobs ride a conveyor belt. Flick each one UP to "Brain job" (you, or a real person)
   or DOWN to "AI can help" (then you check it). Too slow and Bolt grabs it!
   Based on the fellows' traffic light idea: skills you are building stay with your brain;
   ideas, feedback, explanations and practice questions are OK with a helper. 12 jobs. */

type Dir = 'brain' | 'ai'
type Job = { icon: string; text: string; who: Dir; why: string }

const BRAIN: Job[] = [
  { icon: '✍️', text: 'Practise my handwriting', who: 'brain', why: 'Your own hand has to learn it.' },
  { icon: '🧮', text: 'Times tables in my head', who: 'brain', why: 'Mental maths makes your brain strong.' },
  { icon: '📝', text: 'The first draft of my story', who: 'brain', why: 'Think first! Write it, then get feedback.' },
  { icon: '📋', text: 'Answers in a class test', who: 'brain', why: 'A test checks what YOU know.' },
  { icon: '💭', text: 'Something that worries me', who: 'brain', why: 'Talk to a real person you trust. A chatbot is not a friend.' },
  { icon: '⚖️', text: 'Deciding what is fair', who: 'brain', why: 'People, not machines, are responsible for big choices.' },
  { icon: '🤔', text: 'Trying a hard sum first', who: 'brain', why: 'Try first, then ask for a hint.' },
]
const HELP: Job[] = [
  { icon: '💡', text: 'Ideas for my science project', who: 'ai', why: 'AI can help you brainstorm. You choose.' },
  { icon: '🔁', text: 'Feedback on the draft I wrote', who: 'ai', why: 'You wrote it first, so AI can coach you.' },
  { icon: '📐', text: 'Explain fractions another way', who: 'ai', why: 'AI can explain. Then check with your book.' },
  { icon: '❓', text: 'Practice questions for my quiz', who: 'ai', why: 'Practice questions help you learn.' },
  { icon: '🌍', text: 'Translate one word', who: 'ai', why: 'AI can help. Check with someone who speaks it.' },
  { icon: '🔤', text: 'Spot spelling slips in my story', who: 'ai', why: 'AI can spot slips. You fix them yourself.' },
]

const N = 12
const speed = (i: number) => Math.max(4.6, 7.2 - i * 0.24) // seconds to cross the belt

type Tick = { ok: boolean; missed: boolean; job: Job; k: number }

export default function BossOrHelper({ onResult, onReplay, onExit, skipIntro, charge }: GameProps) {
  const [phase, setPhase] = useState<'intro' | 'ready' | 'play' | 'end'>(skipIntro ? 'ready' : 'intro')
  const jobs = useMemo(() => shuffle([...shuffle(BRAIN).slice(0, 6), ...HELP]), [])
  const [i, setI] = useState(0)
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(N).fill(null))
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [tick, setTick] = useState<Tick | null>(null)
  const [count, setCount] = useState(3)
  const [busy, setBusy] = useState(false)
  const [fling, setFling] = useState<Dir | 'miss' | null>(null)
  const still = useReducedMotion()
  const score = results.filter(Boolean).length
  const job = jobs[i]

  // 3, 2, 1, GO!
  useEffect(() => {
    if (phase !== 'ready') return
    if (count <= 0) { const t = window.setTimeout(() => setPhase('play'), still ? 100 : 450); return () => window.clearTimeout(t) }
    const t = window.setTimeout(() => setCount(c => c - 1), still ? 250 : 650)
    return () => window.clearTimeout(t)
  }, [phase, count, still])

  const decide = (d: Dir | 'miss') => {
    if (busy || phase !== 'play') return
    setBusy(true); setFling(d)
    const ok = d === job.who
    setResults(r => r.map((v, k) => (k === i ? ok : v)))
    const c = ok ? combo + 1 : 0
    setCombo(c); setBestCombo(b => Math.max(b, c))
    setTick({ ok, missed: d === 'miss', job, k: i })
    if (ok) playSfx(c >= 3 ? 'ding' : 'pop')
    window.setTimeout(() => {
      if (i + 1 >= N) { setPhase('end'); return }
      setI(i + 1); setFling(null); setBusy(false)
    }, still ? 700 : 1000)
  }

  useEffect(() => {
    if (phase !== 'play') return
    const on = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); decide('brain') }
      if (e.key === 'ArrowDown') { e.preventDefault(); decide('ai') }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  const top = useModalTop<HTMLDivElement>(phase === 'intro' || phase === 'end' ? 'x' : 'game')
  const firstBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (phase === 'play') firstBtn.current?.focus({ preventScroll: true }) }, [phase])

  if (phase === 'intro') return (
    <Intro who="brainy" mood="happy" onStart={() => setPhase('ready')}
      say="Time for Brain Gym! Jobs are coming down the belt. Some jobs train MY muscles. Some are fine for a helper. You sort them, fast!"
      goal="Sort every job before it falls off the belt."
      steps={[
        { icon: '⬆️', text: 'Flick UP (or tap) if it is a Brain job: you, or a real person.' },
        { icon: '⬇️', text: 'Flick DOWN if AI can help. Then you check it.' },
        { icon: '🔥', text: 'Get them right in a row for a combo!' },
      ]} startLabel="Start the belt" />
  )

  if (phase === 'end') return (
    <EndScreen score={score} max={N} who="brainy" charge={charge}
      onResult={onResult} onReplay={onReplay} onExit={onExit}
      reactions={[
        'Phew, that belt was fast! Remember: jobs that build your skills are brain jobs. Try again?',
        'Strong sorting! Your brain knows when to work and when a helper is OK.',
        'Brain Boss! You sorted like a champion. My muscles feel huge!',
      ]}
      lesson={<>
        <p><b>Your brain does the jobs that build your skills:</b> handwriting, mental maths, your first draft, tests, and big choices. Worries go to a real person you trust.</p>
        <p><b>AI can help with ideas, feedback, explanations and practice.</b> Then you check it, and tell your teacher how it helped. In one big maths study, the chatbot’s step by step answers were wrong 42 times out of 100.<Cite id="pnas" n="PNAS" /></p>
        {bestCombo >= 3 && <p className="play-kind">🔥 Your best combo: {bestCombo} in a row!</p>}
      </>} />
  )

  return (
    <div className="play-game gym" ref={top}>
      <div className="play-hud-row">
        <div className="gym-dots" role="img" aria-label={`Job ${Math.min(i + 1, N)} of ${N}`}>
          {results.map((r, k) => <span key={k} className={`gym-dot ${r === true ? 'ok' : r === false ? 'no' : k === i ? 'now' : ''}`} />)}
        </div>
        <Combo combo={combo} />
      </div>

      <div className="gym-floor">
        <Bin dir="brain" flash={tick} fling={fling} />

        <div className="gym-belt-wrap">
          <div className="gym-belt" aria-live="polite">
            <span className="gym-rollers" aria-hidden />
            {phase === 'ready' ? (
              <motion.span key={count} className="gym-count"
                initial={still ? { opacity: 0 } : { scale: 2.4, opacity: 0, rotate: -12 }} animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 16 }}>
                {count > 0 ? count : 'GO!'}
              </motion.span>
            ) : (
              <Runner key={i} job={job} dur={speed(i)} fling={fling} still={!!still} onDecide={decide} />
            )}
          </div>
          <div className="gym-side-cast" aria-hidden>
            <span className="gym-brainy"><Brainy size={64} mood={combo >= 3 ? 'wow' : tick && !tick.ok ? 'think' : 'happy'} /></span>
            <span className="gym-bolt"><Bolt size={60} mood={tick?.missed ? 'oops' : 'happy'} /></span>
          </div>
        </div>

        <Bin dir="ai" flash={tick} fling={fling} />
      </div>

      <div className="gym-btns">
        <button ref={firstBtn} className="btn big bg-pink gym-btn" onClick={() => decide('brain')} disabled={phase !== 'play' || busy}>⬆️ 🧠 Brain job</button>
        <button className="btn big bg-sky gym-btn" onClick={() => decide('ai')} disabled={phase !== 'play' || busy}>⬇️ 🤖 AI can help</button>
      </div>

      <div className="gym-ticker" aria-live="polite">
        {tick ? (
            <motion.div key={tick.k} className={`gym-tick ${tick.ok ? 'ok' : 'no'}`}
              initial={still ? { opacity: 0 } : { opacity: 0, y: 10, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
              <b>{tick.ok ? '✓ ' : tick.missed ? '⏰ Too slow! Bolt grabbed it. ' : '✗ '}{tick.job.who === 'brain' ? 'Brain job:' : 'AI can help:'}</b> {tick.job.why}
            </motion.div>
          ) : (
            <motion.div key="hint" className="gym-tick" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <b>Tip:</b> flick the job card up or down, or tap a button. Keyboard: arrow keys.
            </motion.div>
          )}
      </div>
    </div>
  )
}

function Combo({ combo }: { combo: number }) {
  const still = useReducedMotion()
  const lvl = Math.min(combo, 5)
  return (
    <div className="gym-combo" aria-live="polite" aria-label={`Combo ${combo}`}>
      <span className="gym-combo-meter" aria-hidden>{[1, 2, 3, 4, 5].map(k => <i key={k} className={k <= lvl ? 'on' : ''} />)}</span>
      <motion.b key={combo} className={`gym-combo-n ${combo >= 3 ? 'hot' : ''}`}
        initial={still ? { opacity: 0 } : { scale: 1.8, rotate: -10, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 16 }}>
        {combo >= 3 ? '🔥' : '⚡'} x{combo}
      </motion.b>
    </div>
  )
}

function Bin({ dir, flash, fling }: { dir: Dir; flash: Tick | null; fling: Dir | 'miss' | null }) {
  const brain = dir === 'brain'
  const got = flash && fling === dir
  return (
    <div className={`gym-bin ${brain ? 'brain' : 'ai'} ${got ? (flash!.ok ? 'hit-ok' : 'hit-no') : ''}`}>
      <span className="gym-bin-ico" aria-hidden>{brain ? '🧠' : '🤖'}</span>
      <span className="gym-bin-t"><b>{brain ? 'BRAIN JOB' : 'AI CAN HELP'}</b><small>{brain ? 'me, or a real person' : 'then I check it'}</small></span>
      <span className="gym-bin-arrow" aria-hidden>{brain ? '⬆' : '⬇'}</span>
      <AnimatePresence>
        {got && (
          <motion.span key={flash!.k} className={`gym-bin-stamp ${flash!.ok ? 'ok' : 'no'}`}
            initial={{ scale: 2, opacity: 0, rotate: -15 }} animate={{ scale: 1, opacity: 1, rotate: -6 }} exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 16 }} aria-hidden>
            {flash!.ok ? 'YES!' : 'NOPE'}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}

function Runner({ job, dur, fling, still, onDecide }: { job: Job; dur: number; fling: Dir | 'miss' | null; still: boolean; onDecide: (d: Dir | 'miss') => void }) {
  const card = useRef<HTMLDivElement>(null)
  const p = useMotionValue(0) // 0 = just arrived on the right, 1 = falls off the left
  const y = useMotionValue(0)
  const w = useRef({ belt: 600, card: 220 })
  const x = useTransform(p, v => {
    const { belt, card: cw } = w.current
    return still ? (belt - cw) / 2 : belt + 8 - v * (belt + cw + 16)
  })
  const timer = useTransform(p, v => `${Math.max(0, 1 - v) * 100}%`)
  const rot = useTransform(y, [-120, 0, 120], [-10, 0, 10])
  const decided = useRef(false)

  useEffect(() => {
    const belt = card.current?.parentElement
    if (belt && card.current) { w.current = { belt: belt.clientWidth, card: card.current.offsetWidth }; p.set(0.0001) }
    const c = animate(p, 1, { duration: dur, ease: 'linear' })
    c.then(() => { if (!decided.current) { decided.current = true; onDecide('miss') } })
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!fling) return
    decided.current = true
    p.stop()
    if (fling === 'miss') return
    animate(y, fling === 'brain' ? -260 : 260, { duration: still ? 0.01 : 0.3, ease: 'easeIn' })
  }, [fling, p, y, still])

  const end = (_: unknown, info: PanInfo) => {
    if (info.offset.y < -50 || info.velocity.y < -450) onDecide('brain')
    else if (info.offset.y > 50 || info.velocity.y > 450) onDecide('ai')
  }

  return (
    <motion.div ref={card} className={`gym-card ${fling === 'miss' ? 'missed' : ''}`} style={{ x, y, rotate: rot }}
      drag={fling ? false : 'y'} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.9} onDragEnd={end}
      whileDrag={{ scale: 1.06, cursor: 'grabbing' }}
      animate={fling === 'miss' && !still ? { scale: 0.2, opacity: 0, rotate: -40 } : {}} transition={{ duration: .35 }}
      role="group" aria-label={`Job: ${job.text}`}>
      <span className="gym-card-ico" aria-hidden>{job.icon}</span>
      <span className="gym-card-t">{job.text}</span>
      <span className="gym-card-timer" aria-hidden><motion.i style={{ width: timer }} /></span>
    </motion.div>
  )
}
