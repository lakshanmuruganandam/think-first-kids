import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Bolt, useBrain } from '../core'
import { Chat, type Line } from '../characters'
import { celebrate } from '../celebrate'
import BotArt from '../make/BotArt'
import BodyShop from '../make/BodyShop'
import TrainingBox from '../make/TrainingBox'
import RuleBook from '../make/RuleBook'
import TestDrive from '../make/TestDrive'
import BotCard from '../make/BotCard'
import { DEFAULT_DESIGN, NAME_MAX, cleanName, loadBot, randomDesign, randomName, saveBot, type Design, type MyBot } from '../make/parts'
import { BOX_MIN, TESTS, balanced, hasBad, runTest, safetyScore, RULES_GOAL } from '../make/logic'
import './Make.css'

/* =========================================================
   MAKE (#/make): BUILD YOUR OWN HELPER BOT
   1 Body shop  2 Training box  3 Rule book  4 Test drive  5 Bot ID card
   The child designs an AI helper and, most importantly, decides its rules.
   Brain battery on this page: make:balanced 4 · make:rules 4 · make:test 4
   Saved on this device in localStorage 'thinkfirst.mybot.v1'.
   ========================================================= */
const STEPS = [
  { n: 1, icon: '🔧', label: 'Body shop', color: 'bg-sky' },
  { n: 2, icon: '📦', label: 'Training box', color: 'bg-mint' },
  { n: 3, icon: '📖', label: 'Rule book', color: 'bg-sun' },
  { n: 4, icon: '🏁', label: 'Test drive', color: 'bg-pink' },
  { n: 5, icon: '🪪', label: 'Bot ID card', color: 'bg-grape' },
]

const TITLES: Record<number, { h: string; p: string }> = {
  1: { h: 'Body shop', p: 'Pick a head, eyes, arms and colours. Then give your bot a name.' },
  2: { h: 'Training box', p: 'A bot learns from examples. Choose the photos it learns from.' },
  3: { h: 'Rule book', p: 'The most important part! Choose the rules your bot must follow.' },
  4: { h: 'Test drive', p: 'Ask your bot five tricky things. Does it follow your rules?' },
  5: { h: 'Bot ID card', p: 'Your bot is ready! Print its card or save it on this device.' },
}

function chatFor(step: number, name: string): Line[] {
  const b = name || 'your bot'
  switch (step) {
    case 1: return [
      { who: 'bolt', text: 'Welcome to the bot workshop! Today YOU build a helper bot.', mood: 'happy' },
      { who: 'brainy', text: 'Cool! I get to choose how it looks?', mood: 'wow' },
      { who: 'ollie', text: 'Yes. And later comes the most important part: its rules.', mood: 'think' },
    ]
    case 2: return [
      { who: 'ollie', text: 'A bot learns from examples. It only knows what it is shown.', mood: 'think' },
      { who: 'bolt', text: 'Lots of photos online show big city schools. Fewer show village schools.', mood: 'oops' },
      { who: 'brainy', text: 'So if we only show city schools, it might think village schools do not count?', mood: 'think' },
      { who: 'ollie', text: 'Exactly. Pick a fair mix, then test it.', mood: 'happy' },
    ]
    case 3: return [
      { who: 'bolt', text: 'Now the big one: rules. Rules tell a bot how to behave.', mood: 'happy' },
      { who: 'brainy', text: 'My brain is the boss, so I choose the rules!', mood: 'wow' },
      { who: 'ollie', text: 'Careful. Some rules sound fun but are not safe. I will hoot if you pick one.', mood: 'think' },
    ]
    case 4: return [
      { who: 'bolt', text: `Test drive time! We ask ${b} some tricky questions.`, mood: 'happy' },
      { who: 'ollie', text: 'Every answer comes from the rules you picked. Watch closely.', mood: 'think' },
      { who: 'brainy', text: 'And if it fails, I can go back and fix the rules!', mood: 'happy' },
    ]
    default: return [
      { who: 'bolt', text: `${b} is ready! You built it, trained it and gave it rules.`, mood: 'wow' },
      { who: 'ollie', text: 'Real AI is made by people too. People choose its examples and its rules.', mood: 'think' },
      { who: 'brainy', text: 'And my brain is still the boss. AI is the helper!', mood: 'wow' },
    ]
  }
}

function freshBot(): MyBot {
  return { v: 1, design: DEFAULT_DESIGN, name: randomName(), training: [], rules: [], creator: '' }
}

export default function Make() {
  const reduce = !!useReducedMotion()
  const { earned } = useBrain()
  const [saved] = useState(loadBot)
  const [bot, setBot] = useState<MyBot>(() => saved ?? freshBot())
  const [step, setStep] = useState(1)
  const [bw, setBw] = useState(false)
  const [saveMsg, setSaveMsg] = useState<'' | 'ok' | 'fail'>('')
  const [confirmNew, setConfirmNew] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)
  const firstStep = useRef(true)

  const set = <K extends keyof MyBot>(k: K, v: MyBot[K]) => { setBot(b => ({ ...b, [k]: v })); setSaveMsg('') }
  const setDesign = (d: Design) => set('design', d)

  const goStep = (n: number) => { setStep(n); setConfirmNew(false) }
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return }
    topRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    if (step === 5) window.setTimeout(() => celebrate(), reduce ? 0 : 450)
  }, [step, reduce])

  const done: Record<number, boolean> = {
    1: !!bot.name.trim(),
    2: earned('make:balanced') || balanced(bot.training),
    3: safetyScore(bot.rules) >= RULES_GOAL && !hasBad(bot.rules),
    4: TESTS.every(t => runTest(t, bot.rules).pass),
    5: !!bot.savedAt,
  }

  const save = () => {
    const ok = saveBot(bot)
    setSaveMsg(ok ? 'ok' : 'fail')
    if (ok) { setBot(b => ({ ...b, savedAt: Date.now() })); celebrate({ count: 30 }) }
  }
  const startNew = () => {
    setBot({ v: 1, design: randomDesign(), name: randomName(), training: [], rules: [], creator: '' })
    setConfirmNew(false); setSaveMsg(''); goStep(1)
  }

  const nextBlock = step === 2 && bot.training.length < BOX_MIN ? `Put at least ${BOX_MIN} photos in the box first.` : step === 1 && !bot.name.trim() ? 'Give your bot a name first.' : ''

  return (
    <div className="mk">
      <header className="mk-hero">
        <div className="wrap mk-hero-grid">
          <div>
            <span className="chip">🛠️ Robot workshop</span>
            <h1>Build your own <span className="mk-h1-pop">helper bot</span></h1>
            <p className="lead">Design it. Teach it. Give it rules. Then test it! You are the boss of your bot.</p>
            {saved && <p className="mk-welcome">👋 Welcome back! <b>{saved.name}</b> is loaded from this device.</p>}
          </div>
          <div className="mk-hero-scene" aria-hidden>
            <div className="bubble mk-hero-say">I am an AI helper. Now YOU get to build one!</div>
            <div className="mk-hero-cast">
              <Bolt size={120} mood="happy" wave decorative />
              <div className="mk-hero-blue"><BotArt design={bot.design} size={110} /></div>
            </div>
          </div>
        </div>
      </header>

      <div ref={topRef} className="mk-track-wrap">
        <nav className="wrap mk-track" aria-label="Bot building steps">
          {STEPS.map(s => (
            <button key={s.n} type="button" className={`mk-step ${step === s.n ? `on ${s.color}` : ''} ${done[s.n] ? 'done' : ''}`}
              aria-current={step === s.n ? 'step' : undefined} onClick={() => goStep(s.n)}>
              <span className="mk-step-n" aria-hidden>{done[s.n] && step !== s.n ? '✓' : s.n}</span>
              <span className="mk-step-l"><span aria-hidden>{s.icon}</span> {s.label}</span>
              <span className="mk-sr">{done[s.n] ? ' (done)' : ''}</span>
            </button>
          ))}
        </nav>
      </div>

      <section className="section mk-sec">
        <div className="wrap">
          {/* no exit animation: AnimatePresence mode="wait" can freeze after layout elements unmount */}
          <motion.div key={step} initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reduce ? .1 : .28, ease: [.2, .8, .2, 1] }}>
              <div className="mk-step-head">
                <span className="chip">Step {step} of 5</span>
                <h2>{TITLES[step].h}</h2>
                <p className="lead">{TITLES[step].p}</p>
              </div>

              {step === 1 && <BodyShop design={bot.design} setDesign={setDesign} name={bot.name} setName={n => set('name', n)} />}
              {step === 2 && <TrainingBox design={bot.design} name={bot.name.trim()} training={bot.training} setTraining={t => set('training', t)} />}
              {step === 3 && <RuleBook design={bot.design} name={bot.name.trim()} rules={bot.rules} setRules={r => set('rules', r)} />}
              {step === 4 && <TestDrive design={bot.design} name={bot.name.trim()} rules={bot.rules} training={bot.training} goStep={goStep} />}
              {step === 5 && (
                <div className="mk-final">
                  <div className="mk-card-stage"><BotCard bot={bot} mono={bw} /></div>
                  <div className="mk-final-side">
                    <div className="sticker mk-final-box">
                      <label htmlFor="mk-creator" className="mk-label">Your first name (optional)</label>
                      <input id="mk-creator" className="mk-input" value={bot.creator} maxLength={NAME_MAX} autoComplete="off" spellCheck={false}
                        placeholder="Only your first name" onChange={e => set('creator', cleanName(e.target.value))} />
                      <small className="mk-help">Just a first name. Never your full name or address!</small>

                      <span className="mk-label" id="mk-print-l">Print in</span>
                      <div className="mk-seg" role="radiogroup" aria-labelledby="mk-print-l">
                        <button type="button" role="radio" aria-checked={!bw} className={!bw ? 'on' : ''} onClick={() => setBw(false)}>🎨 Colour</button>
                        <button type="button" role="radio" aria-checked={bw} className={bw ? 'on' : ''} onClick={() => setBw(true)}>✏️ Black and white</button>
                      </div>
                      {bw && <small className="mk-help">Black and white saves ink. Colour it in yourself after printing!</small>}

                      <div className="mk-final-btns">
                        <button type="button" className="btn big bg-mint" onClick={() => window.print()}><span aria-hidden>🖨️</span> Print card</button>
                        <button type="button" className="btn bg-sun" onClick={save}><span aria-hidden>💾</span> Save to this device</button>
                      </div>
                      <p className="mk-save-msg" role="status">
                        {saveMsg === 'ok' && <>✅ Saved! {bot.name.trim() || 'Your bot'} will be here next time you visit.</>}
                        {saveMsg === 'fail' && <>This browser would not let us save. You can still print the card!</>}
                      </p>
                      <p className="mk-help">It prints on one A4 page. Ask a grown-up to help with the printer.</p>
                    </div>
                    <div className="mk-new">
                      {!confirmNew
                        ? <button type="button" className="btn ghost mk-btn-s" onClick={() => setConfirmNew(true)}><span aria-hidden>✨</span> Build a new bot</button>
                        : (
                          <div className="mk-confirm" role="group" aria-label="Start a new bot?">
                            <span>Start again with a new bot?{bot.savedAt ? ' Your saved bot stays saved until you save the new one.' : ''}</span>
                            <button type="button" className="btn ghost mk-btn-s" onClick={() => setConfirmNew(false)}>No, keep this one</button>
                            <button type="button" className="btn bg-coral mk-btn-s" onClick={startNew}>Yes, new bot</button>
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              )}

              <div className="mk-chat"><Chat key={step} title="Team talk" lines={chatFor(step, bot.name.trim())} /></div>

              <div className="mk-nav">
                {step > 1 ? <button type="button" className="btn ghost" onClick={() => goStep(step - 1)}>← Back</button> : <span />}
                {step < 5 && (
                  <div className="mk-nav-next">
                    {nextBlock && <small className="mk-help">{nextBlock}</small>}
                    <button type="button" className={`btn big ${STEPS[step].color}`} disabled={!!nextBlock} onClick={() => goStep(step + 1)}>
                      Next: {STEPS[step].label} →
                    </button>
                  </div>
                )}
              </div>
          </motion.div>
        </div>
      </section>

      {step === 5 && <style>{'@media print { @page { size: A4 portrait; margin: 12mm; } }'}</style>}
      {step === 5 && createPortal(<div className="mk-print" aria-hidden><BotCard bot={bot} mono={bw} print /></div>, document.body)}
    </div>
  )
}
