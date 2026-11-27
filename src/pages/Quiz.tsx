import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Bolt } from '../core'
import { Brainy, Ollie } from '../characters'
import { Ask } from '../quiz/Ask'
import { ClassSummary } from '../quiz/ClassSummary'
import { CheerSquad, Confetti, Results } from '../quiz/Results'
import { MAX_SCORE, QUESTIONS } from '../quiz/questions'
import { blankAnswers, downloadCsv, finish, loadQuiz, saveQuiz, type Mode, type Phase, type QuizData } from '../quiz/store'
import './Quiz.css'

/* =========================================================
   BRAIN CHECK (#/quiz): the same 9 screens BEFORE and AFTER exploring.
   Measures what children learned (impact evidence). Never charges the
   Brain Battery: that budget is for learning.
   Teacher mode runs it for a whole class on one device, anonymously.
   ========================================================= */
type Screen = 'home' | 'ask' | 'doneBefore' | 'results' | 'childDone' | 'summary'

const LEVELS = [
  { to: '/meet', label: 'Meet AI', emoji: '🤖', color: 'bg-sky' },
  { to: '/wrong', label: 'Oops AI', emoji: '⚠️', color: 'bg-coral' },
  { to: '/wise', label: 'Be Wise', emoji: '🧠', color: 'bg-mint' },
]

const day = (iso?: string) => {
  if (!iso) return ''
  try { return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) } catch { return '' }
}

export default function Quiz() {
  const [data, setData] = useState<QuizData>(loadQuiz)
  const [screen, setScreen] = useState<Screen>('home')
  const [lastChild, setLastChild] = useState<{ phase: Phase; score: number; n: number } | null>(null)
  const [confirmMe, setConfirmMe] = useState(false)
  const dataRef = useRef(data)
  dataRef.current = data
  const stageRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => { saveQuiz(data) }, [data])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }, [screen])
  const idx = data.draft?.idx ?? 0
  useEffect(() => {
    if (screen !== 'ask') return
    const el = stageRef.current
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }, [idx, screen, reduce])

  const update = (fn: (d: QuizData) => QuizData) => setData(d => fn(d))

  /* ---------- quiz flow ---------- */
  const start = (mode: Mode, phase: Phase) => {
    update(d => ({ ...d, draft: { mode, phase, idx: 0, a: blankAnswers(), at: new Date().toISOString() } }))
    setScreen('ask')
  }
  const pick = (v: number) => update(d => {
    if (!d.draft) return d
    const a = [...d.draft.a]; a[d.draft.idx] = v
    return { ...d, draft: { ...d.draft, a } }
  })
  const back = () => update(d => (d.draft && d.draft.idx > 0 ? { ...d, draft: { ...d.draft, idx: d.draft.idx - 1 } } : d))
  const next = () => {
    const d = dataRef.current
    const dr = d.draft
    if (!dr || dr.a[dr.idx] == null) return
    if (dr.idx < QUESTIONS.length - 1) {
      update(x => (x.draft && x.draft.at === dr.at && x.draft.idx === dr.idx ? { ...x, draft: { ...x.draft, idx: dr.idx + 1 } } : x))
      return
    }
    const att = finish(dr.a)
    if (dr.mode === 'me') {
      update(x => ({ ...x, draft: undefined, me: { ...x.me, [dr.phase]: att } }))
      setScreen(dr.phase === 'before' ? 'doneBefore' : 'results')
    } else {
      setLastChild({ phase: dr.phase, score: att.score, n: d.cls[dr.phase].length + 1 })
      update(x => ({ ...x, draft: undefined, cls: { ...x.cls, [dr.phase]: [...x.cls[dr.phase], att] } }))
      setScreen('childDone')
    }
  }

  const setTeacher = (on: boolean) => { update(d => ({ ...d, teacher: on })); setScreen('home') }
  const setPhase = (p: Phase) => update(d => ({ ...d, cls: { ...d.cls, phase: p } }))
  const clearClass = () => update(d => ({ ...d, cls: { ...d.cls, before: [], after: [] }, draft: d.draft?.mode === 'class' ? undefined : d.draft }))
  const clearMe = () => { update(d => ({ ...d, me: {}, draft: d.draft?.mode === 'me' ? undefined : d.draft })); setConfirmMe(false) }

  const { me, cls, draft, teacher } = data
  const myDraft = draft?.mode === 'me' ? draft : undefined
  const classDraft = draft?.mode === 'class' ? draft : undefined

  /* ---------- screens ---------- */
  let body: JSX.Element
  if (screen === 'ask' && draft) {
    body = (
      <Ask idx={draft.idx} phase={draft.phase} value={draft.a[draft.idx]} onPick={pick} onNext={next} onBack={back}
        onExit={() => setScreen('home')} exitLabel={draft.mode === 'class' ? '✕ Stop' : 'Save and exit'} />
    )
  } else if (screen === 'doneBefore') {
    body = (
      <div className="qz-done">
        <div className="qz-done-art" aria-hidden><Brainy size={130} mood="happy" talking /><Ollie size={96} mood="happy" /></div>
        <h2 className="center">Brain scan saved! 📸</h2>
        <p className="center qz-res-line">Now go and explore. Play the levels, then come back here for the AFTER check. We will see how much your brain grew!</p>
        <div className="qz-levels">
          {LEVELS.map(l => <a key={l.to} href={'#' + l.to} className={`sticker tap qz-level ${l.color}`}><span aria-hidden>{l.emoji}</span>{l.label}</a>)}
        </div>
        <div className="qz-actions">
          <button type="button" className="btn ghost" onClick={() => setScreen('home')}>Back to Brain Check</button>
        </div>
      </div>
    )
  } else if (screen === 'results' && me.before && me.after) {
    body = (
      <Results before={me.before} after={me.after} actions={<>
        <a href="#/pledge" className="btn bg-sun">Get my badge 🏅</a>
        <button type="button" className="btn ghost" onClick={() => start('me', 'after')}>↻ Try the after check again</button>
        <button type="button" className="btn ghost" onClick={() => setScreen('home')}>Back</button>
      </>} />
    )
  } else if (screen === 'childDone' && lastChild) {
    body = (
      <div className="qz-done qz-child">
        <Confetti n={26} />
        <CheerSquad size={80} />
        <h2 className="center">Thank you, friend! 🎉</h2>
        <p className="center qz-res-line">
          {lastChild.phase === 'after'
            ? <>You got <b>{lastChild.score} of {MAX_SCORE}</b> brain checks. Every answer helps your brain grow!</>
            : <>Your answers are saved. No names, no marks. Just brains!</>}
        </p>
        <p className="center muted" style={{ fontWeight: 700 }}>Child #{lastChild.n} done. Pass the device to the next friend.</p>
        <div className="qz-actions">
          <button type="button" className="btn big bg-mint" onClick={() => start('class', lastChild.phase)}>Next child ▶</button>
          <button type="button" className="btn ghost" onClick={() => setScreen('summary')}>Class summary</button>
          <button type="button" className="btn ghost" onClick={() => setScreen('home')}>Teacher panel</button>
        </div>
      </div>
    )
  } else if (screen === 'summary') {
    body = <ClassSummary cls={cls} onDownload={() => downloadCsv(cls)} onClear={clearClass} onBack={() => setScreen('home')} />
  } else if (teacher) {
    const nextNo = cls[cls.phase].length + 1
    body = (
      <div className="qz-teacher">
        <div className="qz-teacher-head">
          <div>
            <span className="chip qz-phase-chip after">👩‍🏫 Teacher mode</span>
            <h2 style={{ margin: '10px 0 6px' }}>Run Brain Check with your class</h2>
            <p className="muted" style={{ margin: 0 }}>One shared phone, tablet or projector. Children take turns. No names are asked.</p>
          </div>
          <Toggle on onChange={setTeacher} />
        </div>
        <ol className="qz-howto">
          <li><b>Before the lesson:</b> pick “Before”. Each child answers, then press <i>Next child</i>.</li>
          <li><b>Teach or explore</b> the levels together (Meet AI, Oops AI, Be Wise).</li>
          <li><b>After the lesson:</b> switch to “After” and repeat. Children see a short “why” card after each answer.</li>
          <li><b>Open the class summary</b> to see the change and download a CSV for your report.</li>
        </ol>
        <div className="qz-phase" role="radiogroup" aria-label="Which round is this?">
          {(['before', 'after'] as Phase[]).map(p => (
            <button key={p} type="button" role="radio" aria-checked={cls.phase === p} className={`qz-phase-btn ${cls.phase === p ? (p === 'before' ? 'bg-sun on' : 'bg-grape on') : ''}`} onClick={() => setPhase(p)}>
              <span className="qz-phase-t">{p === 'before' ? 'Before the lesson' : 'After the lesson'}</span>
              <span className="qz-phase-n">{cls[p].length} {cls[p].length === 1 ? 'child' : 'children'} done</span>
            </button>
          ))}
        </div>
        <div className="qz-actions">
          {classDraft && classDraft.phase === cls.phase ? (
            <>
              <button type="button" className="btn big bg-mint" onClick={() => setScreen('ask')}>Carry on child #{nextNo} (question {classDraft.idx + 1}) ▶</button>
              <button type="button" className="btn ghost" onClick={() => start('class', cls.phase)}>Start child #{nextNo} fresh</button>
            </>
          ) : (
            <button type="button" className="btn big bg-mint" onClick={() => start('class', cls.phase)}>Start child #{nextNo} ▶</button>
          )}
          <button type="button" className="btn bg-sky" onClick={() => setScreen('summary')}>📊 Class summary</button>
        </div>
        <p className="qz-device">🔒 All answers stay on this device, in this browser. Nothing is uploaded or sent anywhere.</p>
      </div>
    )
  } else {
    const stepState = (done: boolean) => (done ? 'done' : '')
    body = (
      <div className="qz-home">
        <ol className="qz-steps">
          <li className={`qz-step ${stepState(!!me.before)}`}>
            <span className="qz-step-n">{me.before ? '✓' : '1'}</span>
            <span><b>Before check</b><small>{me.before ? `Done ${day(me.before.at)}` : '9 quick taps'}</small></span>
          </li>
          <li className={`qz-step ${stepState(!!me.before)}`}>
            <span className="qz-step-n">2</span>
            <span><b>Explore</b><small>Play the levels</small></span>
          </li>
          <li className={`qz-step ${stepState(!!me.after)}`}>
            <span className="qz-step-n">{me.after ? '✓' : '3'}</span>
            <span><b>After check</b><small>{me.after ? `Done ${day(me.after.at)}` : 'See your brain grow'}</small></span>
          </li>
        </ol>

        <div className="qz-cta">
          {myDraft ? (
            <>
              <button type="button" className="btn big bg-mint" onClick={() => setScreen('ask')}>Carry on: question {myDraft.idx + 1} of {QUESTIONS.length} ▶</button>
              <button type="button" className="btn ghost" onClick={() => start('me', myDraft.phase)}>Start this check again</button>
            </>
          ) : !me.before ? (
            <button type="button" className="btn big bg-mint" onClick={() => start('me', 'before')}>Start my BEFORE check ▶</button>
          ) : !me.after ? (
            <>
              <p className="qz-cta-note">Best after you explore these levels:</p>
              <div className="qz-levels">
                {LEVELS.map(l => <a key={l.to} href={'#' + l.to} className={`sticker tap qz-level ${l.color}`}><span aria-hidden>{l.emoji}</span>{l.label}</a>)}
              </div>
              <button type="button" className="btn big bg-grape" onClick={() => start('me', 'after')}>I explored! Start my AFTER check ▶</button>
            </>
          ) : (
            <>
              <button type="button" className="btn big bg-mint" onClick={() => setScreen('results')}>See how my brain grew 🧠</button>
              <button type="button" className="btn ghost" onClick={() => start('me', 'after')}>↻ Do the after check again</button>
            </>
          )}
        </div>

        <p className="qz-device">🔒 Your answers stay on this device. Nothing is sent anywhere. No names asked.</p>
        {(me.before || me.after) && (
          <div className="qz-fresh">
            {!confirmMe ? (
              <button type="button" className="qz-mini" onClick={() => setConfirmMe(true)}>Start fresh (forget my answers)</button>
            ) : (
              <div className="qz-confirm" role="alert">
                <span>Forget your before and after answers on this device?</span>
                <span className="qz-confirm-btns">
                  <button type="button" className="btn bg-coral" onClick={clearMe}>Yes, forget</button>
                  <button type="button" className="btn ghost" onClick={() => setConfirmMe(false)} autoFocus>Keep them</button>
                </span>
              </div>
            )}
          </div>
        )}
        <div className="qz-teacher-switch">
          <span><b>Teacher?</b> Run it for a whole class on one device.</span>
          <Toggle on={false} onChange={setTeacher} />
        </div>
      </div>
    )
  }

  const showHero = screen === 'home' && !teacher
  return (
    <div className="qz">
      {showHero && (
        <header className="qz-hero">
          <div className="wrap qz-hero-grid">
            <div>
              <span className="chip">🧠 Brain Check</span>
              <h1 className="qz-h1">How strong is your <span className="squig">AI brain</span>?</h1>
              <p className="lead" style={{ color: 'var(--ink)' }}>Answer 9 quick questions before you explore, and again after. Then watch your brain grow!</p>
            </div>
            <div className="qz-hero-cast">
              <div className="bubble qz-hero-bubble">No marks, no names. Just tap what you think!</div>
              <motion.div className="qz-hero-chars" animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}>
                <Brainy size={120} mood="happy" crown decorative />
                <Bolt size={92} mood="happy" wave decorative />
              </motion.div>
            </div>
          </div>
        </header>
      )}
      <section className={`qz-main ${showHero ? '' : 'qz-main-tight'}`}>
        <div className={`wrap ${screen === 'summary' ? 'qz-wide' : 'qz-narrow'}`}>
          <div ref={stageRef} className="sticker qz-stage">{body}</div>
        </div>
      </section>
    </div>
  )
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="Teacher mode" className={`qz-toggle ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <span className="qz-toggle-track"><span className="qz-toggle-knob" /></span>
      <span className="qz-toggle-label">{on ? 'On' : 'Off'}</span>
    </button>
  )
}
