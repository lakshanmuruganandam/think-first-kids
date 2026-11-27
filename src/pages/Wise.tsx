import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Bolt, Cite, LevelHeader, NextLevel, Reveal, useBrain, type Mood } from '../core'
import { Brainy, Chat, Ollie } from '../characters'
import './Wise.css'

/* =========================================================
   LEVEL 3: BE AI WISE
   Brainy is the hero. Main source: the "Using AI Wisely" strategies report
   (Ask, Check, Compare; think first, then ask; privacy rules; bias
   investigation; disclosure note; traffic-light tasks; six principles).
   Brain battery budget on this page: 26
     road 4 · machine 3 · mistake 4 · traffic 5 · wheel 2 · vault 4 · note 2 · bias 2
   ========================================================= */

const COLORS = ['var(--sun)', 'var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--grape)', 'var(--pink)', 'var(--lime)']
const SHAPES = ['sq', 'ci', 'tri', 'strip']

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  return b
}

/* Find which [data-drop] zone sits under the pointer when a drag ends. */
function dropAt(e: MouseEvent | TouchEvent | PointerEvent): string | null {
  let x: number, y: number
  if ('changedTouches' in e) {
    if (!e.changedTouches.length) return null
    x = e.changedTouches[0].clientX; y = e.changedTouches[0].clientY
  } else { x = e.clientX; y = e.clientY }
  for (const el of document.elementsFromPoint(x, y)) {
    const d = (el as HTMLElement).closest?.('[data-drop]')
    if (d) return d.getAttribute('data-drop')
  }
  return null
}

/* ---------- Confetti made of CSS shapes ---------- */
function Confetti({ fire }: { fire: number }) {
  const reduce = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: 30 }, (_, i) => ({
    x: (Math.random() - 0.5) * 560,
    y: -(Math.random() * 220 + 90),
    r: Math.random() * 720 - 360,
    c: COLORS[i % COLORS.length],
    s: SHAPES[i % SHAPES.length],
    d: Math.random() * 0.18,
  })), [fire])
  if (!fire || reduce) return null
  return (
    <div className="wise-confetti" aria-hidden key={fire}>
      {bits.map((b, i) => (
        <motion.span key={i} className={`wise-bit ${b.s}`} style={{ background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.3 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 420], opacity: [1, 1, 0], rotate: b.r, scale: 1 }}
          transition={{ duration: 1.7, delay: b.d, ease: 'easeOut' }} />
      ))}
    </div>
  )
}

/* ---------- Brainy, the hero, with crown, lightbulb and battery ---------- */
function Bulb({ on }: { on: boolean }) {
  return (
    <svg className={`wise-bulb ${on ? 'on' : ''}`} viewBox="-10 -10 80 90" width="52" height="58" role="img" aria-label={on ? 'Lightbulb is on' : 'Lightbulb is off'}>
      {on && (
        <g stroke="#1d1b3a" strokeWidth="4" strokeLinecap="round" className="wise-rays">
          <path d="M30 2v-8M10 12l-6-6M50 12l6-6M2 30h-8M58 30h8" />
        </g>
      )}
      <circle cx="30" cy="30" r="20" fill={on ? '#ffc93c' : '#ebe7f5'} stroke="#1d1b3a" strokeWidth="4" />
      <rect x="21" y="44" width="18" height="10" fill={on ? '#ffc93c' : '#ebe7f5'} stroke="#1d1b3a" strokeWidth="4" />
      <rect x="19" y="54" width="22" height="12" rx="4" fill="#9a97b8" stroke="#1d1b3a" strokeWidth="4" />
      <path d="M24 32q6 -8 12 0" fill="none" stroke="#1d1b3a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function Crown() {
  return (
    <svg className="wise-crown" viewBox="0 0 80 46" width="64" height="37" aria-hidden>
      <path d="M6 40 L10 10 L26 26 L40 4 L54 26 L70 10 L74 40 Z" fill="#ffc93c" stroke="#1d1b3a" strokeWidth="4" strokeLinejoin="round" />
      <circle cx="40" cy="30" r="5" fill="#ff6b6b" stroke="#1d1b3a" strokeWidth="3" />
    </svg>
  )
}

function Battery({ level }: { level: number }) {
  const col = level < 30 ? 'var(--coral)' : level < 70 ? 'var(--sun)' : 'var(--mint)'
  return (
    <div className="wise-batt" role="img" aria-label={`Brainy's battery ${level} percent`}>
      <span className="wise-batt-body">
        <motion.span className="wise-batt-fill" style={{ background: col }} animate={{ width: `${level}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} />
        <span className="wise-batt-txt">{level}%</span>
      </span>
      <span className="wise-batt-tip" />
    </div>
  )
}

function BrainyBoss({ size = 150, mood = 'happy', lit = false, battery, crown = true }: {
  size?: number; mood?: Mood; lit?: boolean; battery?: number; crown?: boolean
}) {
  const reduce = useReducedMotion()
  return (
    <div className="wise-boss" style={{ width: size }}>
      <div className="wise-boss-top">
        {crown && <Crown />}
        <Bulb on={lit} />
      </div>
      <motion.div animate={lit && !reduce ? { y: [0, -10, 0], rotate: [0, -3, 3, 0] } : { y: 0 }} transition={{ duration: 0.8 }}>
        <Brainy size={size} mood={mood} />
      </motion.div>
      {battery !== undefined && <Battery level={battery} />}
    </div>
  )
}

/* ---------- Section heading ---------- */
function Head({ n, title, intro, color, kicker }: { n: number; title: ReactNode; intro: ReactNode; color: string; kicker: string }) {
  return (
    <div className="wise-head">
      <span className={`wise-num ${color}`} aria-hidden>{n}</span>
      <div>
        <span className="chip">{kicker}</span>
        <h2 style={{ marginTop: 10 }}>{title}</h2>
        <p className="lead" style={{ marginBottom: 0 }}>{intro}</p>
      </div>
    </div>
  )
}

const ReportPill = () => <a className="cite" href="#/sources" title="Using AI Wisely: Strategies for Teaching Ethics and the Ethical Use of AI to Children (2026)">report</a>

/* =========================================================
   HABIT MAP (hero strip)
   ========================================================= */
const STOPS = [
  { id: 'wise-road', label: 'Think first', emoji: '💡', key: 'wise:road' },
  { id: 'wise-check', label: 'Ask, check, compare', emoji: '🔎', key: 'wise:mistake' },
  { id: 'wise-sort', label: 'Traffic light', emoji: '🚦', key: 'wise:traffic' },
  { id: 'wise-wheel', label: 'Six questions', emoji: '🎡', key: 'wise:wheel' },
  { id: 'wise-vault', label: 'Never share', emoji: '🔐', key: 'wise:vault' },
  { id: 'wise-note', label: 'Say how', emoji: '📝', key: 'wise:note' },
  { id: 'wise-bias', label: 'Bias detective', emoji: '🕵️', key: 'wise:bias' },
  { id: 'wise-grownup', label: 'Trusted grown-up', emoji: '🤝', key: '' },
]
const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function HabitMap() {
  const { earned } = useBrain()
  return (
    <section className="section wise-hero">
      <div className="wrap wise-hero-grid wise-hero-solo">
        <div>
          <h2>Brainy's <span className="hl">habit map</span></h2>
          <p className="lead">Tap a stop to jump there. Each habit you finish lights up.</p>
          <ol className="wise-map">
            {STOPS.map((s, i) => {
              const done = s.key ? earned(s.key) : false
              return (
                <li key={s.id}>
                  <button className={`wise-stop tap ${done ? 'done' : ''}`} onClick={() => jump(s.id)}>
                    <span className="wise-stop-n">{done ? '✓' : i + 1}</span>
                    <span aria-hidden className="wise-stop-e">{s.emoji}</span>
                    <span>{s.label}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p className="muted wise-small">Hands-on activities like these, even with no computer, help kids understand AI and think about what is fair. <Cite id="unplugged" n="study" /> <Cite id="middleSchool" n="curriculum" /></p>
        </div>
      </div>
      <div className="wrap" style={{ marginTop: 34 }}>
        <Chat title="Before we start" lines={[
          { who: 'bolt', text: 'Hi! I can do your whole homework super fast. Want me to?', mood: 'happy' },
          { who: 'brainy', text: 'Thanks Bolt, but if you do it, I don\'t grow. I\'ll try first.', mood: 'think' },
          { who: 'ollie', text: 'And when Bolt does help, we check. How do you know it\'s true?', mood: 'think' },
          { who: 'brainy', text: 'Deal. My brain is the boss. AI is the helper!', mood: 'happy' },
        ]} />
      </div>
    </section>
  )
}

/* =========================================================
   1. THINK FIRST, THEN ASK: two roads
   ========================================================= */
const MY_LINES = ['The rain comes and the paddy fields fill up.', 'Everything turns green and the rivers get full.', 'We hear thunder and the roads get puddles.']
const HINT_LINES = [
  { t: 'The wind brings wet clouds from the sea.', ok: true },
  { t: 'The clouds are made inside the paddy fields.', ok: false },
]

function TwoRoads() {
  const { charge } = useBrain()
  const [road, setRoad] = useState<null | 'a' | 'b'>(null)
  const [step, setStep] = useState(0)
  const [l1, setL1] = useState<string | null>(null)
  const [nudge, setNudge] = useState('')
  const [fire, setFire] = useState(0)

  const lit = road === 'b' && step >= 3
  const battery = road === 'a' ? 15 : road === 'b' ? (lit ? 100 : step >= 1 ? 78 : 60) : 60
  const mood: Mood = road === 'a' ? 'sad' : lit ? 'wow' : road === 'b' ? 'think' : 'happy'

  const pick = (r: 'a' | 'b') => { setRoad(r); setStep(0); setL1(null); setNudge('') }
  const pickL2 = (ok: boolean) => {
    if (!ok) { setNudge('Ollie: Hmm, how do you know? Look at Bolt\'s hint again. Where does the wind come from?'); return }
    setNudge(''); setStep(3); setFire(f => f + 1)
    charge('wise:road', 4, 'you thought first, then asked!')
  }

  const lines: string[] = road === 'a'
    ? ['The monsoon is a season of very heavy rain.', 'Winds carry wet air from the sea onto the land.']
    : road === 'b' ? [l1 ?? '', step >= 3 ? HINT_LINES[0].t : ''].filter(Boolean) : []

  return (
    <section className="section" id="wise-road">
      <div className="wrap">
        <Head n={1} color="bg-sun" kicker="Habit 1" title={<>Think first, <span className="squig">then</span> ask</>}
          intro={<>Two roads. Same homework. Which one makes Brainy light up? <ReportPill /></>} />

        <Reveal>
          <div className="sticker wise-road-card">
            <div className="wise-hw">
              <span className="chip bg-sky">Homework</span>
              <p className="wise-hw-q">🌧️ Write 2 lines about the monsoon.</p>
            </div>

            <svg className="wise-fork" viewBox="0 0 600 150" aria-hidden preserveAspectRatio="xMidYMid meet">
              <path d="M300 150 C300 90 120 100 90 18" className={`wise-fork-road ${road === 'a' ? 'on-a' : ''}`} />
              <path d="M300 150 C300 90 480 100 510 18" className={`wise-fork-road ${road === 'b' ? 'on-b' : ''}`} />
              <path d="M300 150 C300 90 120 100 90 18" className="wise-fork-dash" />
              <path d="M300 150 C300 90 480 100 510 18" className="wise-fork-dash" />
              <circle cx="300" cy="138" r="12" fill="#ff8fcf" stroke="#1d1b3a" strokeWidth="4" />
            </svg>

            <div className="wise-roads">
              <button className={`wise-roadbtn tap road-a ${road === 'a' ? 'chosen' : ''}`} onClick={() => pick('a')} aria-pressed={road === 'a'}>
                <span className="wise-sign">Road A</span>
                <b>Ask AI straight away</b>
                <span className="muted">Fast! Bolt writes it all.</span>
              </button>
              <button className={`wise-roadbtn tap road-b ${road === 'b' ? 'chosen' : ''}`} onClick={() => pick('b')} aria-pressed={road === 'b'}>
                <span className="wise-sign">Road B</span>
                <b>Try first, then ask for a hint</b>
                <span className="muted">A bit slower. Brainy does the thinking.</span>
              </button>
            </div>

            <div className="wise-stage">
              <Confetti fire={fire} />
              <div className="wise-stage-cast">
                <BrainyBoss size={130} mood={mood} lit={lit} battery={battery} crown={false} />
                <div className="wise-stage-bolt"><Bolt size={92} mood={road === 'a' ? 'happy' : step >= 2 ? 'wow' : 'think'} /></div>
              </div>

              <div className="wise-notebook" aria-live="polite">
                <div className="wise-nb-title">My homework</div>
                {lines.length === 0 && <p className="wise-nb-empty">Choose a road to start writing...</p>}
                {lines.map((t, i) => (
                  <motion.p key={road + t} className="wise-nb-line" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: road === 'a' ? i * 0.15 : 0 }}>
                    {t} {road === 'a' && <span className="wise-tag bg-sky">Bolt</span>}{road === 'b' && <span className="wise-tag bg-pink">Me</span>}
                  </motion.p>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {road === 'a' && (
                <motion.div key="a" className="wise-road-out" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div className="sticker bg-paper wise-nextday">
                    <span className="chip">Next day in class</span>
                    <p><b>Teacher:</b> Brainy, why does the monsoon bring so much rain?</p>
                    <p><b>Brainy:</b> Ummm... I don't know. Bolt wrote it. 😳</p>
                  </div>
                  <p className="wise-say">Fast, but Brainy's battery drained and the lightbulb stayed off. The thinking was done <i>for</i> Brainy, not <i>by</i> Brainy.</p>
                  <button className="btn bg-mint" onClick={() => pick('b')}>Try Road B instead →</button>
                </motion.div>
              )}
              {road === 'b' && (
                <motion.div key="b" className="wise-road-out" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  {step === 0 && (
                    <>
                      <p className="wise-say"><b>Step 1:</b> Brainy tries first. Pick YOUR first line. What do you see in the monsoon?</p>
                      <div className="wise-opts">
                        {MY_LINES.map(t => <button key={t} className="btn ghost wise-opt" onClick={() => { setL1(t); setStep(1) }}>{t}</button>)}
                      </div>
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <p className="wise-say"><b>Step 2:</b> Stuck on line 2? Ask Bolt for a <span className="hl">hint</span>, not the answer.</p>
                      <button className="btn bg-sky" onClick={() => setStep(2)}>🤖 Bolt, give me a hint</button>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <div className="bubble wise-hint"><b>Bolt:</b> Hint! Where does all that rain come from? Think about the <b>sea</b> and the <b>wind</b>.</div>
                      <p className="wise-say"><b>Step 3:</b> Now Brainy writes line 2. Which one fits the hint?</p>
                      <div className="wise-opts">
                        {HINT_LINES.map(h => <button key={h.t} className="btn ghost wise-opt" onClick={() => pickL2(h.ok)}>{h.t}</button>)}
                      </div>
                      {nudge && <motion.p className="wise-nudge" initial={{ x: -6 }} animate={{ x: [0, -6, 6, -4, 0] }}>{nudge}</motion.p>}
                    </>
                  )}
                  {step >= 3 && (
                    <>
                      <div className="sticker bg-paper wise-nextday">
                        <span className="chip">Next day in class</span>
                        <p><b>Teacher:</b> Brainy, why does the monsoon bring so much rain?</p>
                        <p><b>Brainy:</b> The wind brings wet clouds from the sea! 🌊</p>
                        <p><b>Teacher:</b> Brilliant! ⭐</p>
                      </div>
                      <p className="wise-say">Brainy lit up! Bolt was a <b>coach</b>, not a ghost-writer. You can explain it with no help.</p>
                      <button className="btn ghost" onClick={() => setRoad(null)}>↻ Start again</button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* =========================================================
   2. ASK, CHECK, COMPARE: the fact machine + find the AI mistake
   ========================================================= */
const STATIONS = [
  { emoji: '💬', name: 'Ask', lever: 'Ask Bolt for sources', out: <><b>Bolt:</b> "I learned it from lots of science pages. But please check me!"</> },
  { emoji: '📖', name: 'Check', lever: 'Check a book or teacher', out: <><b>Science book:</b> The Earth spins. The side facing the Sun has day. The other side has night.</> },
  { emoji: '⚖️', name: 'Compare', lever: 'Compare 2 sources', out: <><b>Book ✓ and teacher ✓</b> say the same thing. Two sources agree!</> },
]

function FactMachine() {
  const { charge } = useBrain()
  const [step, setStep] = useState(0)
  const reduce = useReducedMotion()
  const pull = () => {
    const n = step + 1
    setStep(n)
    if (n === 3) charge('wise:machine', 3, 'you checked the facts!')
  }
  const crateLeft = ['16.66%', '50%', '83.33%', '83.33%'][step]
  return (
    <div className="sticker wise-machine">
      <div className="wise-claim"><Bolt size={54} mood="happy" /><div className="bubble wise-claim-b"><b>Bolt says:</b> We get day and night because the Earth spins.</div></div>

      <div className="wise-belt-zone">
        <div className="wise-stations">
          {STATIONS.map((s, i) => (
            <div key={s.name} className={`wise-station ${i < step ? 'done' : i === step ? 'now' : ''}`}>
              <span className="wise-st-e" aria-hidden>{s.emoji}</span>
              <span className="wise-st-n">{i + 1}. {s.name}</span>
              <span className="wise-st-led" aria-hidden />
            </div>
          ))}
        </div>
        <div className="wise-belt-track">
          <motion.div className="wise-crate" animate={{ left: crateLeft, rotate: step === 3 ? -6 : 0 }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 14 }}>
            <span aria-hidden>📦</span>
            <span className="wise-crate-t">{step === 3 ? 'fact' : 'claim'}</span>
            <AnimatePresence>
              {step === 3 && (
                <motion.span className="wise-stamp" initial={{ scale: 3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -14 }}>CHECKED ✓</motion.span>
              )}
            </AnimatePresence>
          </motion.div>
          <div className={`wise-belt ${reduce ? '' : 'moving'}`} aria-hidden />
        </div>
      </div>

      <div className="wise-machine-panel" aria-live="polite">
        {step > 0 && <motion.p key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="wise-out">{STATIONS[step - 1].out}</motion.p>}
        {step < 3
          ? <button className="btn bg-sun wise-lever" onClick={pull}><span aria-hidden>🕹️</span> Pull lever: {STATIONS[step].lever}</button>
          : <div className="wise-done-row"><Ollie size={70} mood="happy" /><p style={{ margin: 0 }}><b>Ollie:</b> Ask, Check, Compare. Now you really know it! <button className="btn ghost wise-mini" onClick={() => setStep(0)}>↻ Run again</button></p></div>}
      </div>
    </div>
  )
}

const FACTS = [
  { t: 'A spider has 6 legs.', right: false, fix: 'Wrong! A spider has 8 legs. Insects have 6.' },
  { t: 'Water boils at 100 degrees Celsius at sea level.', right: true, fix: 'Right! That one is true.' },
  { t: 'The Moon makes its own light.', right: false, fix: 'Wrong! The Moon reflects light from the Sun.' },
]

function MistakeHunt() {
  const { charge } = useBrain()
  const [flags, setFlags] = useState<(boolean | null)[]>([null, null, null])
  const [checked, setChecked] = useState(false)
  const [fire, setFire] = useState(0)
  const all = flags.every(f => f !== null)
  const correct = flags.filter((f, i) => f === FACTS[i].right).length
  const win = checked && correct === FACTS.length

  const set = (i: number, v: boolean) => { if (checked) return; setFlags(f => f.map((x, j) => (j === i ? v : x))) }
  const check = () => {
    setChecked(true)
    if (flags.every((f, i) => f === FACTS[i].right)) { setFire(n => n + 1); charge('wise:mistake', 4, 'you caught Bolt\'s mistakes!') }
  }
  const retry = () => { setChecked(false); setFlags(f => f.map((x, i) => (x === FACTS[i].right ? x : null))) }

  return (
    <div className="sticker bg-paper wise-hunt">
      <Confetti fire={fire} />
      <div className="wise-hunt-top">
        <Bolt size={80} mood={checked ? 'oops' : 'happy'} />
        <div>
          <span className="chip bg-coral">Find the AI mistake</span>
          <h3 style={{ margin: '8px 0 4px' }}>Bolt sounds very sure. Is Bolt right?</h3>
          <p className="muted" style={{ margin: 0 }}>Flag each fact. You know these ones!</p>
        </div>
      </div>
      <div className="wise-facts">
        {FACTS.map((f, i) => {
          const ok = checked && flags[i] === f.right
          const bad = checked && flags[i] !== f.right
          return (
            <motion.div key={f.t} className={`wise-fact ${ok ? 'ok' : ''} ${bad ? 'bad' : ''}`} animate={bad ? { x: [0, -8, 8, -5, 0] } : {}}>
              <p className="wise-fact-t">🤖 "{f.t}"</p>
              <div className="wise-fact-btns">
                <button className={`wise-flag yes ${flags[i] === true ? 'on' : ''}`} onClick={() => set(i, true)} aria-pressed={flags[i] === true}>✓ Right</button>
                <button className={`wise-flag no ${flags[i] === false ? 'on' : ''}`} onClick={() => set(i, false)} aria-pressed={flags[i] === false}>🚩 Wrong</button>
              </div>
              {checked && <p className="wise-fact-fix">{ok ? '🎉 ' : '🤔 '}{f.fix}</p>}
            </motion.div>
          )
        })}
      </div>
      {!checked && <button className="btn bg-lime" disabled={!all} style={{ opacity: all ? 1 : 0.5 }} onClick={check}>🦉 Check with Ollie</button>}
      {checked && (
        <div className="wise-done-row">
          <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1, rotate: win ? [0, -8, 8, 0] : 0 }}><Ollie size={84} mood={win ? 'wow' : 'think'} /></motion.div>
          <div>
            <p style={{ margin: '0 0 8px' }}><b>Ollie:</b> {win ? 'Hoo-ray! You caught both mistakes. AI can sound sure and still be wrong.' : `You got ${correct} of 3. Have another look. How do you know?`}</p>
            {!win && <button className="btn ghost wise-mini" onClick={retry}>Try again</button>}
          </div>
        </div>
      )}
    </div>
  )
}

function AskCheckCompare() {
  return (
    <section className="section bg-paper wise-band" id="wise-check">
      <div className="wrap">
        <Head n={2} color="bg-sky" kicker="Habit 2" title={<>Ask, Check, <span className="squig">Compare</span></>}
          intro={<>AI can say things that sound right but are false. Send every claim through the fact machine. <ReportPill /></>} />
        <div className="wise-acc-grid">
          <Reveal><FactMachine /></Reveal>
          <Reveal delay={0.1}><MistakeHunt /></Reveal>
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   3. TRAFFIC LIGHT SORT
   ========================================================= */
type Light = 'red' | 'amber' | 'green'
type Task = { t: string; e: string; l: Light }
const TASKS: Task[] = [
  { t: 'Mental maths test', e: '🧮', l: 'red' },
  { t: 'Handwriting practice', e: '✍️', l: 'red' },
  { t: 'The first draft of your story', e: '📝', l: 'red' },
  { t: 'A test in class', e: '🏫', l: 'red' },
  { t: 'Brainstorming ideas for a project', e: '💡', l: 'amber' },
  { t: 'Feedback on your draft', e: '🗒️', l: 'amber' },
  { t: 'Explaining a hard idea, like fractions', e: '🍕', l: 'amber' },
  { t: 'Making practice questions', e: '🎯', l: 'amber' },
  { t: 'A project about how AI works', e: '🤖', l: 'green' },
  { t: 'Testing if an AI tool is fair', e: '⚖️', l: 'green' },
  { t: 'An art project where using AI is the goal', e: '🎨', l: 'green' },
  { t: 'Hunting for mistakes an AI makes', e: '🐞', l: 'green' },
]
const LIGHTS: { l: Light; name: string; rule: string; why: string }[] = [
  { l: 'red', name: 'Red', rule: 'No AI', why: 'This builds or tests YOUR own skill.' },
  { l: 'amber', name: 'Amber', rule: 'AI with limits', why: 'AI can help a bit. Say how you used it, and explain the work in your own words.' },
  { l: 'green', name: 'Green', rule: 'AI encouraged', why: 'Here, AI is part of what you are learning about.' },
]

function TrafficLight() {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [deck, setDeck] = useState<Task[]>(() => shuffle(TASKS))
  const [i, setI] = useState(0)
  const [sorted, setSorted] = useState<Record<Light, Task[]>>({ red: [], amber: [], green: [] })
  const [score, setScore] = useState(0)
  const [fb, setFb] = useState<{ ok: boolean; task: Task } | null>(null)
  const [flash, setFlash] = useState<Light | null>(null)
  const [fire, setFire] = useState(0)
  const cur = deck[i]
  const done = i >= deck.length

  const place = (l: Light) => {
    if (!cur) return
    const ok = cur.l === l
    setSorted(s => ({ ...s, [cur.l]: [...s[cur.l], cur] }))
    setFb({ ok, task: cur })
    setFlash(cur.l)
    window.setTimeout(() => setFlash(null), 500)
    const newScore = score + (ok ? 1 : 0)
    setScore(newScore)
    setI(i + 1)
    if (i + 1 >= deck.length) {
      setFire(f => f + 1)
      charge('wise:traffic', 5, 'traffic light expert!')
    }
  }
  const again = () => { setDeck(shuffle(TASKS)); setI(0); setSorted({ red: [], amber: [], green: [] }); setScore(0); setFb(null) }
  const fbLight = fb ? LIGHTS.find(x => x.l === fb.task.l)! : null

  return (
    <section className="section" id="wise-sort">
      <div className="wrap">
        <Head n={3} color="bg-coral" kicker="Habit 3 · game" title={<>Traffic light <span className="squig">sort</span></>}
          intro={<>Some tasks need your brain only. Some can use a little AI. Some are all about AI. Drag or tap each task to its light. <ReportPill /></>} />

        <div className="sticker wise-tl">
          <Confetti fire={fire} />
          <div className="wise-tl-top">
            <div className="wise-tl-score" aria-live="polite"><span className="big-num">{score}</span><span>/ {deck.length}<br /><small>sorted right</small></span></div>
            <div className="wise-tl-progress" aria-hidden><motion.span animate={{ width: `${(i / deck.length) * 100}%` }} /></div>
          </div>

          <div className="wise-chute">
            <AnimatePresence mode="wait">
              {!done && cur && (
                <motion.div key={cur.t} className="wise-task" drag={!reduce} dragSnapToOrigin dragElastic={0.6} whileDrag={{ scale: 1.06, rotate: -3, zIndex: 5 }}
                  onDragEnd={(e) => { const d = dropAt(e as PointerEvent); if (d === 'red' || d === 'amber' || d === 'green') place(d) }}
                  initial={reduce ? { opacity: 0 } : { y: -90, opacity: 0, rotate: -8 }} animate={{ y: 0, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.5, opacity: 0, y: 60 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
                  <span className="wise-task-e" aria-hidden>{cur.e}</span>
                  <span className="wise-task-t">{cur.t}</span>
                  <span className="wise-task-grip" aria-hidden>drag me or tap a light</span>
                </motion.div>
              )}
              {done && (
                <motion.div key="end" className="wise-tl-end" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <BrainyBoss size={100} mood="wow" lit crown />
                  <div>
                    <h3>{score === deck.length ? 'Perfect sort! 🏆' : score >= 9 ? 'Great sorting! 🌟' : 'Nice try! 👏'}</h3>
                    <p style={{ margin: '0 0 10px' }}>You got <b>{score} of {deck.length}</b>. Remember: we sort the <b>task</b>, not the tool. Tools change fast, but these rules stay.</p>
                    <button className="btn ghost wise-mini" onClick={again}>↻ Play again</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="wise-fb" aria-live="polite">
            {fb && fbLight && (
              <motion.p key={fb.task.t} className={`wise-fb-p ${fb.ok ? 'ok' : 'no'}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                {fb.ok ? '✅ Yes! ' : `🤔 Not quite. "${fb.task.t}" is ${fbLight.name}. `}{fbLight.why}
              </motion.p>
            )}
          </div>

          <div className="wise-lights">
            {LIGHTS.map(L => (
              <div key={L.l} className="wise-light-col">
                <button data-drop={L.l} className={`wise-lamp ${L.l} ${flash === L.l ? 'flash' : ''}`} onClick={() => place(L.l)} disabled={done} aria-label={`${L.name}: ${L.rule}`}>
                  <span className="wise-lamp-glass" />
                  <span className="wise-lamp-name">{L.name}</span>
                  <span className="wise-lamp-rule">{L.rule}</span>
                </button>
                <div className={`wise-jar ${L.l}`} role="group" aria-label={`${sorted[L.l].length} tasks in ${L.name}`}>
                  <AnimatePresence>
                    {sorted[L.l].map(s => (
                      <motion.span key={s.t} title={s.t} className="wise-jar-item" initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }}>{s.e}</motion.span>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid g3 wise-rules">
          {LIGHTS.map(L => (
            <div key={L.l} className={`sticker wise-rule ${L.l}`}>
              <span className={`wise-dot ${L.l}`} aria-hidden />
              <h3 style={{ margin: 0 }}>{L.name}: {L.rule}</h3>
              <p style={{ margin: '6px 0 0' }}>{L.why}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   4. SIX QUESTIONS WHEEL
   ========================================================= */
const SIX = [
  { name: 'Honesty', wheel: 'Honesty', e: '🙋', c: '#ffc93c', means: 'Be open when AI helped. Never pass off AI work as your own.', q: 'Would I be comfortable telling my teacher exactly how I used this?' },
  { name: 'Fairness', wheel: 'Fairness', e: '⚖️', c: '#4cc9f0', means: 'Notice who is left out or treated unfairly.', q: 'Who might this get wrong, and why?' },
  { name: 'Privacy', wheel: 'Privacy', e: '🔐', c: '#8b5cf6', means: 'Protect your own information and other people\'s.', q: 'What am I giving away, and who else can see it?' },
  { name: 'Accountability', wheel: 'Responsible', e: '🧑‍⚖️', c: '#ff6b6b', means: 'People, not machines, are responsible for what happens.', q: 'If this goes wrong, who is responsible?' },
  { name: 'Human agency', wheel: 'Brain boss', e: '🧠', c: '#ff8fcf', means: 'AI helps your thinking. It does not replace it.', q: 'Did I think first, or did I let the tool think for me?' },
  { name: 'Wellbeing', wheel: 'Wellbeing', e: '💚', c: '#3ddc97', means: 'Tech should not hurt your mind, your friends or your safety.', q: 'Does using this make me feel better or worse, and who can I talk to?' },
]

function wedge(i: number) {
  const a0 = ((i * 60 - 90) * Math.PI) / 180
  const a1 = (((i + 1) * 60 - 90) * Math.PI) / 180
  const r = 140
  return `M150 150 L${150 + r * Math.cos(a0)} ${150 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${150 + r * Math.cos(a1)} ${150 + r * Math.sin(a1)} Z`
}

function SixWheel() {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [rot, setRot] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [target, setTarget] = useState<number | null>(null)
  const [shown, setShown] = useState<number | null>(null)
  const [seen, setSeen] = useState<number[]>([])

  useEffect(() => {
    if (seen.length === 6) charge('wise:wheel', 2, 'all six wise questions collected!')
  }, [seen.length, charge])

  const spinTo = (idx: number, turns = 4) => {
    if (spinning) return
    const mid = idx * 60 + 30
    const want = (360 - mid) % 360
    const curMod = ((rot % 360) + 360) % 360
    const next = rot + turns * 360 + ((want - curMod + 360) % 360)
    setTarget(idx); setShown(null); setSpinning(true); setRot(next)
  }
  const spin = () => {
    const unseen = SIX.map((_, i) => i).filter(i => !seen.includes(i))
    const pool = unseen.length ? unseen : SIX.map((_, i) => i)
    spinTo(pool[Math.floor(Math.random() * pool.length)])
  }
  const landed = () => {
    setSpinning(false)
    if (target === null) return
    setShown(target)
    setSeen(s => (s.includes(target) ? s : [...s, target]))
  }
  const card = shown !== null ? SIX[shown] : null

  return (
    <section className="section bg-paper wise-band" id="wise-wheel">
      <div className="wrap">
        <Head n={4} color="bg-grape" kicker="Habit 4" title={<>Six questions to ask <span className="squig">any</span> AI</>}
          intro={<>Spin the Wise Wheel. Each question is a superpower you can use with any app, any day. <ReportPill /></>} />

        <div className="wise-wheel-grid">
          <div className="wise-wheel-box">
            <div className="wise-pointer" aria-hidden>▼</div>
            <div className="wise-wheel-shell">
            <motion.div className="wise-wheel" animate={{ rotate: rot }} transition={reduce ? { duration: 0 } : { duration: 2.4, ease: [0.15, 0.75, 0.2, 1] }} onAnimationComplete={landed}>
              <svg viewBox="0 0 300 300" role="img" aria-label="The Wise Wheel with six questions">
                {SIX.map((s, i) => {
                  const mid = ((i * 60 + 30 - 90) * Math.PI) / 180
                  const tx = 150 + 98 * Math.cos(mid), ty = 150 + 98 * Math.sin(mid)
                  const ex = 150 + 62 * Math.cos(mid), ey = 150 + 62 * Math.sin(mid)
                  return (
                    <g key={s.name} className="wise-wedge" onClick={() => spinTo(i, 1)}>
                      <path d={wedge(i)} fill={s.c} stroke="#1d1b3a" strokeWidth="4" />
                      <text x={ex} y={ey + 8} textAnchor="middle" fontSize="24">{s.e}</text>
                      <text x={tx} y={ty + 5} textAnchor="middle" fontSize="14" fontFamily="Fredoka" fontWeight="700" fill={i === 2 ? '#fff' : '#1d1b3a'}
                        transform={`rotate(${i * 60 + 30} ${tx} ${ty})`}>{s.wheel}</text>
                    </g>
                  )
                })}
                <circle cx="150" cy="150" r="140" fill="none" stroke="#1d1b3a" strokeWidth="6" />
                <circle cx="150" cy="150" r="26" fill="#fff8ec" stroke="#1d1b3a" strokeWidth="5" />
              </svg>
            </motion.div>
            </div>
            <button className="btn big bg-sun wise-spin" onClick={spin} disabled={spinning}>{spinning ? 'Spinning...' : '🎡 Spin!'}</button>
          </div>

          <div>
            <AnimatePresence mode="wait">
              {card ? (
                <motion.div key={card.name} className="sticker wise-qcard" style={{ background: card.c, color: shown === 2 ? '#fff' : undefined }}
                  initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: -90, opacity: 0 }} transition={{ duration: 0.35 }}>
                  <span className="chip" style={{ color: 'var(--ink)' }}>{card.e} {card.name}</span>
                  <p className="wise-qcard-q">"{card.q}"</p>
                  <p style={{ margin: 0, fontWeight: 700 }}>{card.means}</p>
                </motion.div>
              ) : (
                <motion.div key="empty" className="sticker wise-qcard wise-qcard-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Brainy size={90} mood="think" />
                  <p style={{ margin: 0, fontWeight: 800 }}>Spin the wheel, or tap a slice, to get a wise question.</p>
                </motion.div>
              )}
            </AnimatePresence>
            <p className="wise-collect-h">Questions collected: <b>{seen.length} / 6</b></p>
            <div className="wise-collect">
              {SIX.map((s, i) => (
                <button key={s.name} className={`wise-badge ${seen.includes(i) ? 'got' : ''}`} onClick={() => spinTo(i, 1)} disabled={spinning}
                  style={{ background: seen.includes(i) ? s.c : undefined }} aria-label={`${s.name}${seen.includes(i) ? ', collected' : ''}`}>
                  <span aria-hidden>{seen.includes(i) ? s.e : '?'}</span>
                  <small>{s.name}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   5. NEVER SHARE: the secret vault
   ========================================================= */
type Zone = 'vault' | 'share'
const ITEMS = [
  { id: 'name', t: 'Your full name', e: '🪪', keep: true },
  { id: 'addr', t: 'Your home address', e: '🏠', keep: true },
  { id: 'school', t: 'Your school name', e: '🏫', keep: true },
  { id: 'pw', t: 'Passwords', e: '🔑', keep: true },
  { id: 'face', t: 'A photo of your face', e: '🤳', keep: true },
  { id: 'fam', t: 'Family secrets', e: '🤫', keep: true },
  { id: 'col', t: 'Your favourite colour', e: '🎨', keep: false },
  { id: 'volc', t: 'A question about volcanoes', e: '🌋', keep: false },
  { id: 'story', t: 'A made-up story idea', e: '🐉', keep: false },
]

function SecretVault() {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [items] = useState(() => shuffle(ITEMS))
  const [placed, setPlaced] = useState<Record<string, Zone>>({})
  const [picked, setPicked] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ t: string; good: boolean } | null>(null)
  const [fire, setFire] = useState(0)
  const dragged = useRef(false)
  const left = items.filter(it => !placed[it.id])
  const closed = left.length === 0

  const drop = (id: string, z: Zone) => {
    const it = ITEMS.find(x => x.id === id)!
    const right = (z === 'vault') === it.keep
    setPicked(null)
    if (!right) {
      setMsg(it.keep
        ? { t: `Whoa! ${it.t} is private. AI tools might store it. Lock it in the vault.`, good: false }
        : { t: `${it.t} is fine to share. It does not tell anyone who or where you are.`, good: false })
      return
    }
    const next = { ...placed, [id]: z }
    setPlaced(next)
    setMsg({ t: it.keep ? `Locked! ${it.t} stays with you.` : `Yes! ${it.t} is OK to share.`, good: true })
    if (Object.keys(next).length === ITEMS.length) {
      setFire(f => f + 1)
      charge('wise:vault', 4, 'your secrets are safe!')
    }
  }
  const tapZone = (z: Zone) => { if (picked) drop(picked, z) }

  return (
    <section className="section" id="wise-vault">
      <div className="wrap">
        <Head n={5} color="bg-grape" kicker="Habit 5" title={<>Never share: the <span className="squig">secret</span> vault</>}
          intro={<>Some things are yours to keep. Tap a sticker, then tap where it goes. Or drag it! <ReportPill /></>} />

        <div className="sticker wise-vault-card">
          <Confetti fire={fire} />
          <div className="wise-desk" aria-label="Things to sort">
            {left.length === 0 && <p className="wise-desk-empty">All sorted! 🎉</p>}
            {left.map(it => (
              <motion.button key={it.id} layout className={`wise-item ${picked === it.id ? 'picked' : ''}`}
                drag={!reduce} dragSnapToOrigin dragElastic={0.7} whileDrag={{ scale: 1.1, zIndex: 10 }}
                onDragStart={() => { dragged.current = true }}
                onDragEnd={(e) => { const d = dropAt(e as PointerEvent); window.setTimeout(() => { dragged.current = false }, 60); if (d === 'vault' || d === 'share') drop(it.id, d) }}
                onClick={() => { if (dragged.current) return; setPicked(p => (p === it.id ? null : it.id)); setMsg(null) }}
                aria-pressed={picked === it.id}>
                <span aria-hidden className="wise-item-e">{it.e}</span>{it.t}
              </motion.button>
            ))}
          </div>

          <p className="wise-vault-msg" aria-live="polite">
            {msg ? <span className={msg.good ? 'good' : 'bad'}>{msg.t}</span> : picked ? <span>Now tap the <b>vault</b> or the <b>share tray</b>.</span> : <span className="muted">Pick a sticker first.</span>}
          </p>

          <div className="wise-zones">
            <button data-drop="vault" className={`wise-zone vault ${picked ? 'ready' : ''}`} onClick={() => tapZone('vault')} aria-label="Keep safe vault">
              <div className="wise-safe">
                <motion.div className="wise-safe-door" animate={{ rotateY: closed ? 0 : -58 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}>
                  <motion.span className="wise-dial" animate={{ rotate: closed ? 720 : 0 }} transition={{ duration: 1.2 }} />
                </motion.div>
                <div className="wise-safe-in">
                  {ITEMS.filter(x => placed[x.id] === 'vault').map(x => <motion.span key={x.id} initial={{ scale: 0 }} animate={{ scale: 1 }}>{x.e}</motion.span>)}
                </div>
              </div>
              <span className="wise-zone-name">🔒 Keep safe</span>
            </button>
            <button data-drop="share" className={`wise-zone share ${picked ? 'ready' : ''}`} onClick={() => tapZone('share')} aria-label="OK to share tray">
              <div className="wise-tray">
                {ITEMS.filter(x => placed[x.id] === 'share').map(x => <motion.span key={x.id} initial={{ scale: 0 }} animate={{ scale: 1 }}>{x.e}</motion.span>)}
              </div>
              <span className="wise-zone-name">👍 OK to share</span>
            </button>
          </div>
        </div>

        <Reveal><DeleteTrick /></Reveal>
      </div>
    </section>
  )
}

function DeleteTrick() {
  const [deleted, setDeleted] = useState(false)
  return (
    <div className="wise-del">
      <div className="sticker wise-del-phone">
        <span className="chip">Try it: tap delete</span>
        <div className="wise-del-screen">
          <AnimatePresence>
            {!deleted && (
              <motion.div className="bubble wise-del-msg" exit={{ scale: 0.2, opacity: 0, rotate: 20 }}>
                Hi AI! My name is Riya and my school is...
              </motion.div>
            )}
          </AnimatePresence>
          {deleted && <p className="muted" style={{ margin: 0, fontWeight: 800 }}>Message deleted. Gone... right?</p>}
        </div>
        {!deleted
          ? <button className="btn bg-coral" onClick={() => setDeleted(true)}>🗑️ Delete</button>
          : <button className="btn ghost wise-mini" onClick={() => setDeleted(false)}>↻ Reset</button>}
      </div>
      <div className={`sticker wise-del-server ${deleted ? 'show' : ''}`}>
        <span className="chip bg-ink">🖥️ A computer far away</span>
        <AnimatePresence>
          {deleted && (
            <motion.div className="wise-del-copy" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              📦 Saved copy: "Hi AI! My name is Riya and my school is..."
            </motion.div>
          )}
        </AnimatePresence>
        <div className="wise-del-ollie">
          <Ollie size={70} mood={deleted ? 'wow' : 'think'} />
          <p style={{ margin: 0 }}><b>Ollie:</b> {deleted
            ? 'Surprise! What you type into an AI tool may be stored and used to improve it. Deleting a message does not always mean it is gone.'
            : 'Tap delete on the left. Then watch this box.'}</p>
        </div>
      </div>
    </div>
  )
}

/* =========================================================
   6. SAY HOW YOU USED IT: honesty note builder
   ========================================================= */
const USED = ['suggest an outline', 'give me practice questions', 'explain fractions more simply', 'give feedback on my draft', 'brainstorm ideas']
const MINE = ['wrote all the sentences', 'solved every sum', 'picked the best ideas', 'checked the facts in a book']

function HonestyNote() {
  const { charge } = useBrain()
  const [a, setA] = useState<string | null>(null)
  const [b, setB] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const ready = !!a && !!b
  useEffect(() => { if (ready) charge('wise:note', 2, 'honest and proud!') }, [ready, charge])
  const text = `I used an AI tool to ${a ?? '____'}; I ${b ?? '____'} myself.`
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1600) } catch { /* no clipboard */ }
  }
  return (
    <section className="section bg-paper wise-band" id="wise-note">
      <div className="wrap">
        <Head n={6} color="bg-lime" kicker="Habit 6" title={<>Say how you <span className="squig">used</span> it</>}
          intro={<>Using AI with limits is OK. Hiding it is not. Build a one-line honesty note to add to your work. <ReportPill /></>} />

        <div className="wise-note-grid">
          <div className="sticker">
            <h3>1. I used an AI tool to...</h3>
            <div className="wise-opts">
              {USED.map(o => <button key={o} className={`wise-pick ${a === o ? 'on' : ''}`} onClick={() => setA(o)} aria-pressed={a === o}>{o}</button>)}
            </div>
            <h3 style={{ marginTop: 18 }}>2. ...and I did this myself:</h3>
            <div className="wise-opts">
              {MINE.map(o => <button key={o} className={`wise-pick mine ${b === o ? 'on' : ''}`} onClick={() => setB(o)} aria-pressed={b === o}>{o}</button>)}
            </div>
          </div>

          <div className="wise-paper-wrap">
            <div className="wise-paper">
              <span className="wise-tape" aria-hidden />
              <p className="wise-paper-h">My honesty note</p>
              <p className="wise-paper-t">
                I used an AI tool to <span className={`wise-blank ${a ? 'fill' : ''}`}>{a ?? '______'}</span>; I <span className={`wise-blank ${b ? 'fill' : ''}`}>{b ?? '______'}</span> myself.
              </p>
              <AnimatePresence>
                {ready && <motion.span className="wise-honest-stamp" initial={{ scale: 3, opacity: 0, rotate: 10 }} animate={{ scale: 1, opacity: 1, rotate: -12 }}>HONEST ✓</motion.span>}
              </AnimatePresence>
            </div>
            <div className="wise-note-foot">
              <Brainy size={64} mood={ready ? 'wow' : 'think'} />
              <p style={{ margin: 0 }}><b>Ask yourself:</b> "Would I be comfortable telling my teacher exactly how I used this?"</p>
            </div>
            {ready && <button className="btn ghost wise-mini" onClick={copy}>{copied ? '✓ Copied!' : '📋 Copy my note'}</button>}
          </div>
        </div>

        <div style={{ marginTop: 32 }}>
          <Chat title="Brainy has a question" lines={[
            { who: 'brainy', text: 'Bolt helped me plan my project. Should I hide that?', mood: 'think' },
            { who: 'ollie', text: 'No need to hide it! Just say how you used it. That is honest.', mood: 'happy' },
            { who: 'bolt', text: 'And then your teacher knows the sentences are all yours!', mood: 'happy' },
            { who: 'brainy', text: 'Easy. One line, and I can still explain every word myself.', mood: 'happy' },
          ]} />
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   7. BIAS DETECTIVE: an illustrated mini story
   ========================================================= */
function Sci({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 40 48" aria-hidden>
      <circle cx="20" cy="14" r="9" fill="#e8d6c4" stroke="#1d1b3a" strokeWidth="3" />
      <rect x="12" y="10" width="16" height="5" rx="2" fill="#4cc9f0" stroke="#1d1b3a" strokeWidth="2" />
      <path d="M6 46 q2 -20 14 -20 q12 0 14 20 z" fill="#fff" stroke="#1d1b3a" strokeWidth="3" />
      <path d="M20 28 v16" stroke="#1d1b3a" strokeWidth="2" />
      <text x="34" y="10" fontSize="8" fontFamily="Fredoka" fill="#1d1b3a">{i + 1}</text>
    </svg>
  )
}

const BIAS_OPTS = [
  { t: 'From the pictures it learned from', ok: true, r: 'Yes! AI copies patterns from the pictures it learned from. If most of those show one kind of person, the tool will too.' },
  { t: 'The tool is being mean on purpose', ok: false, r: 'Not quite. AI has no feelings. It copies patterns from its data.' },
  { t: 'Only one kind of person can be a scientist', ok: false, r: 'No way! Anyone can be a scientist. Maybe you!' },
]

function BiasDetective() {
  const { charge } = useBrain()
  const [dev, setDev] = useState(false)
  const [ans, setAns] = useState<number | null>(null)
  const [tally, setTally] = useState([0, 0, 0])
  const answer = (i: number) => {
    setAns(i)
    if (BIAS_OPTS[i].ok) charge('wise:bias', 2, 'bias detective!')
  }
  const bump = (i: number, d: number) => setTally(t => t.map((v, j) => (j === i ? Math.max(0, Math.min(10, v + d)) : v)))
  const TALLY = ['Looks like a man', 'Looks like a woman', 'Can\'t tell']

  return (
    <section className="section" id="wise-bias">
      <div className="wrap">
        <Head n={7} color="bg-pink" kicker="Habit 7 · story" title={<>Bias <span className="squig">detective</span></>}
          intro={<>A mini mystery. Read the panels and help Brainy crack the case. <ReportPill /></>} />

        <div className="wise-comic">
          <div className="sticker wise-panel tilt-l">
            <span className="wise-pn">1</span>
            <Brainy size={86} mood="think" />
            <div className="bubble wise-pb">Image tool, draw "a scientist". Now do it again. <b>Ten times!</b></div>
            <div className="wise-prompt" aria-hidden>🖼️ <b>a scientist</b><span>Make picture × 10</span></div>
          </div>

          <div className="sticker wise-panel">
            <span className="wise-pn">2</span>
            <div className="wise-frames">
              {Array.from({ length: 10 }, (_, i) => (
                <motion.div key={i} className={`wise-frame ${dev ? 'dev' : ''}`} animate={dev ? { rotateY: [90, 0] } : {}} transition={{ delay: i * 0.08 }}>
                  {dev ? <Sci i={i} /> : <span>?</span>}
                </motion.div>
              ))}
            </div>
            {!dev
              ? <button className="btn bg-sky wise-mini" onClick={() => setDev(true)}>📸 Show the pictures</button>
              : <p className="wise-cap">In our story, all 10 look very alike. Hmm! 🤔</p>}
          </div>

          <div className="sticker wise-panel tilt-r">
            <span className="wise-pn">3</span>
            <div className="wise-panel-row"><Ollie size={70} mood="think" /><p className="wise-cap" style={{ margin: 0 }}><b>Ollie:</b> Detective, where did this pattern come from?</p></div>
            <div className="wise-opts col">
              {BIAS_OPTS.map((o, i) => (
                <button key={o.t} className={`wise-pick ${ans === i ? (o.ok ? 'on' : 'wrong') : ''}`} onClick={() => answer(i)} disabled={!dev}>{o.t}</button>
              ))}
            </div>
            {!dev && <p className="muted wise-small" style={{ margin: '8px 0 0' }}>Open panel 2 first.</p>}
            {ans !== null && <motion.p className="wise-cap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{BIAS_OPTS[ans].r}</motion.p>}
          </div>

          <div className="sticker wise-panel bg-sun">
            <span className="wise-pn">4</span>
            <div className="wise-panel-row"><span className="wise-mag" aria-hidden>🔍</span><p className="wise-cap" style={{ margin: 0 }}><b>Case questions:</b> Who is left out? Who is affected? What could the builders and users do about it?</p></div>
            <p className="wise-small" style={{ margin: '8px 0 6px', fontWeight: 800 }}>Try it for real with a grown-up. Ask for "a scientist" or "a nurse" 10 times and count:</p>
            <div className="wise-tally">
              {TALLY.map((t, i) => (
                <div key={t} className="wise-tally-row">
                  <span>{t}</span>
                  <button className="wise-tb" onClick={() => bump(i, -1)} aria-label={`Less: ${t}`}>−</button>
                  <b>{tally[i]}</b>
                  <button className="wise-tb" onClick={() => bump(i, 1)} aria-label={`More: ${t}`}>+</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 32 }}>
          <Chat title="Bolt finds out" lines={[
            { who: 'bolt', text: 'Wait. I drew the same kind of scientist again?!', mood: 'oops' },
            { who: 'brainy', text: 'You copy patterns from the pictures you learned from, Bolt.', mood: 'think' },
            { who: 'ollie', text: 'So we always ask: who might this get wrong, and why?', mood: 'think' },
          ]} />
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   8. TRUSTED GROWN-UP card
   ========================================================= */
const GKEY = 'thinkfirst.wise.grownup'
function GrownUpCard() {
  const [name, setName] = useState(() => { try { return localStorage.getItem(GKEY) || '' } catch { return '' } })
  useEffect(() => { try { localStorage.setItem(GKEY, name) } catch { /* private mode */ } }, [name])
  const WHEN = [
    { e: '😟', t: 'An AI says something scary, mean or strange.' },
    { e: '🤐', t: 'A chatbot asks for secrets, photos or where you live.' },
    { e: '💭', t: 'Using an app makes you feel worse, not better.' },
    { e: '🖼️', t: 'Someone makes a fake picture of you or a friend. It is never your fault.' },
  ]
  return (
    <section className="section bg-mint wise-band" id="wise-grownup">
      <div className="wrap wise-gu-grid">
        <Reveal>
          <div className="sticker wise-gu-card tilt-l">
            <span className="wise-gu-hole" aria-hidden />
            <span className="chip bg-sun">My trusted grown-up</span>
            <div className="wise-gu-row">
              <BrainyBoss size={96} mood="happy" crown />
              <label className="wise-gu-label">
                <span>I can talk to:</span>
                <input className="wise-gu-input" value={name} maxLength={40} onChange={e => setName(e.target.value)} placeholder="Amma, Appa, teacher..." />
              </label>
            </div>
            <p className="muted wise-small" style={{ margin: '10px 0 0' }}>This name stays only on this device.</p>
          </div>
        </Reveal>
        <div>
          <span className="chip">Habit 8</span>
          <h2 style={{ marginTop: 10 }}>Talk to a <span className="squig">real</span> person</h2>
          <p className="lead" style={{ color: 'var(--ink)' }}>A chatbot is not a friend. It is software. Tell your grown-up if:</p>
          <ul className="wise-when">
            {WHEN.map(w => <li key={w.t}><span aria-hidden>{w.e}</span>{w.t}</li>)}
          </ul>
          <p style={{ fontWeight: 800 }}>You will never be in trouble for asking for help. <ReportPill /></p>
        </div>
      </div>
    </section>
  )
}

/* =========================================================
   Recap: which habits did you light up?
   ========================================================= */
function Recap() {
  const { earned } = useBrain()
  const got = STOPS.filter(s => s.key && earned(s.key)).length
  const total = STOPS.filter(s => s.key).length
  return (
    <section className="section">
      <div className="wrap center">
        <h2>Your Level 3 habits</h2>
        <p className="lead">{got === total ? 'Every habit lit up. Brainy is officially AI Wise!' : `${got} of ${total} habits lit up. Scroll back up to light the rest!`}</p>
        <div className="wise-recap">
          {STOPS.filter(s => s.key).map(s => (
            <button key={s.id} className={`wise-rstamp ${earned(s.key) ? 'on' : ''}`} onClick={() => jump(s.id)}>
              <span aria-hidden>{s.emoji}</span><small>{s.label}</small>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Wise() {
  return (
    <div className="wise">
      <LevelHeader level="Level 3" color="bg-mint" mood="happy"
        title={<>Be AI <span className="squig">Wise</span></>}
        intro="Eight smart habits that keep your brain in charge. Tap, sort, spin and play your way through."
        say="On this level, I'm the boss! Bolt is just the helper."
        hero={<Brainy size={190} mood="happy" crown />} />
      <HabitMap />
      <TwoRoads />
      <AskCheckCompare />
      <TrafficLight />
      <SixWheel />
      <SecretVault />
      <HonestyNote />
      <BiasDetective />
      <GrownUpCard />
      <Recap />
      <NextLevel to="/play" label="Level 4: Play the games" color="bg-mint" />
    </div>
  )
}
