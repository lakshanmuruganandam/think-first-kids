import { useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion'
import { Bolt, Cite, GuessGate, LevelHeader, NextLevel, Reveal, useBrain, type Mood } from '../core'
import { Brainy, Chat, Ollie } from '../characters'
import './Meet.css'

/* =========================================================
   LEVEL 1: MEET THE MACHINE
   Charges (max 22): predict 3, phone 3, gate uses 2..4, gate worries 2..4,
   words 4, scale 2, bridge 2.
   ========================================================= */

const COLORS = ['var(--sun)', 'var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--grape)', 'var(--pink)', 'var(--lime)']

/* ---------- Confetti made of CSS shapes ---------- */
function Confetti({ fire }: { fire: number }) {
  const reduce = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    x: (Math.random() - .5) * 340,
    y: -60 - Math.random() * 160,
    r: (Math.random() - .5) * 540,
    c: COLORS[i % COLORS.length],
    s: ['dot', 'sq', 'tri', 'bar'][i % 4],
  })), [fire])
  if (!fire || reduce) return null
  return (
    <div className="meet-confetti" aria-hidden key={fire}>
      {bits.map((b, i) => (
        <motion.span key={i} className={`meet-bit meet-bit-${b.s}`} style={{ background: b.c }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: .4 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 220], rotate: b.r, opacity: [1, 1, 0], scale: 1 }}
          transition={{ duration: 1.6, ease: 'easeOut' }} />
      ))}
    </div>
  )
}

function Stop({ n, title, children, kicker }: { n: number | string; title: ReactNode; kicker?: string; children?: ReactNode }) {
  return (
    <div className="meet-stophead">
      <span className="meet-stopnum" aria-hidden>{n}</span>
      <div>
        {kicker && <span className="chip">{kicker}</span>}
        <h2 style={{ marginTop: 10 }}>{title}</h2>
        {children && <p className="lead">{children}</p>}
      </div>
    </div>
  )
}

/* =========================================================
   MISSION MAP: six stops that get stamped as you play
   ========================================================= */
const STOPS = [
  { id: 'meet-what', label: 'Guess machine', emoji: '🔮', ids: ['meet:predict'] },
  { id: 'meet-where', label: 'AI hunt', emoji: '📱', ids: ['meet:phone'] },
  { id: 'meet-how', label: 'Kids and AI', emoji: '📊', ids: ['gate:meet-uses', 'gate:meet-worries'] },
  { id: 'meet-words', label: 'Word cards', emoji: '🃏', ids: ['meet:words'] },
  { id: 'meet-scale', label: 'Help or harm', emoji: '⚖️', ids: ['meet:scale'] },
  { id: 'meet-divide', label: 'Bridge', emoji: '🌉', ids: ['meet:bridge'] },
]

function MissionMap() {
  const { earned } = useBrain()
  const done = STOPS.filter(s => s.ids.every(earned)).length
  return (
    <div className="wrap meet-map-wrap">
      <div className="sticker meet-map">
        <div className="meet-map-top">
          <strong className="meet-map-title">Your mission map</strong>
          <span className="chip">{done} / 6 stamped</span>
        </div>
        <ol className="meet-map-row">
          {STOPS.map((s, i) => {
            const ok = s.ids.every(earned)
            return (
              <li key={s.id}>
                <button className={`meet-mapstop ${ok ? 'is-done' : ''}`}
                  onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                  <span className="meet-mapdot" aria-hidden>{ok ? '✓' : s.emoji}</span>
                  <span className="meet-maplabel"><small>Stop {i + 1}</small>{s.label}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

/* =========================================================
   1. BOLT'S GUESS MACHINE: a next-word predictor toy
   ========================================================= */
type Round = { start: string; opts: [string, number][]; trick?: boolean; truth?: string }
const ROUNDS: Round[] = [
  { start: 'Twinkle, twinkle, little', opts: [['star', 88], ['car', 6], ['cat', 4], ['mango', 2]] },
  { start: 'The sky is', opts: [['blue', 72], ['big', 14], ['falling', 9], ['green', 5]] },
  { start: 'At midnight, the sky is', opts: [['blue', 61], ['dark', 30], ['sunny', 6], ['pink', 3]], trick: true, truth: 'dark' },
]

function GuessMachine() {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [r, setR] = useState(0)
  const [mine, setMine] = useState<string | null>(null)
  const [phase, setPhase] = useState<'pick' | 'think' | 'done' | 'caught' | 'fooled'>('pick')
  const [boom, setBoom] = useState(0)
  const round = ROUNDS[r]
  const top = round.opts[0][0]
  const showBars = phase !== 'pick'
  const filled = phase === 'done' || phase === 'caught' || phase === 'fooled'

  const pick = (w: string) => {
    if (phase !== 'pick') return
    setMine(w)
    setPhase('think')
    window.setTimeout(() => setPhase('done'), reduce ? 200 : 1500)
  }
  const next = () => { setR(x => x + 1); setMine(null); setPhase('pick') }
  const judge = (right: boolean) => {
    if (right) {
      setPhase('caught'); setBoom(b => b + 1)
      charge('meet:predict', 3, 'you caught Bolt guessing!')
    } else setPhase('fooled')
  }

  let mood: Mood = 'happy'
  let say = 'Pick the word YOU think I will choose. Then watch me guess!'
  if (phase === 'think') { mood = 'think'; say = 'Hmm... which word did I see most often after this?' }
  if (phase === 'done' && !round.trick) { mood = 'wow'; say = mine === top ? `"${top}"! You guessed like me!` : `I picked "${top}", because I saw it most often.` }
  if (phase === 'done' && round.trick) { mood = 'happy'; say = `"${top}"! I am very sure. Sky is always followed by blue!` }
  if (phase === 'caught') { mood = 'oops'; say = 'Oops! I never looked at the sky. I only know word patterns.' }
  if (phase === 'fooled') { mood = 'oops'; say = 'Are you sure? Think about when you go to sleep...' }

  return (
    <div className="sticker meet-gm">
      <Confetti fire={boom} />
      <div className="meet-gm-top">
        <div className="meet-gm-bot">
          <motion.div key={phase + r} initial={reduce ? false : { rotate: -4, scale: .92 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
            <Bolt size={108} mood={mood} />
          </motion.div>
        </div>
        <div className="bubble meet-gm-say" aria-live="polite">{say}</div>
      </div>

      <div className="meet-gm-steps" aria-label="Round">
        {ROUNDS.map((_, i) => <span key={i} className={`meet-gm-pip ${i < r ? 'past' : i === r ? 'now' : ''}`}>{i === 2 ? '?!' : i + 1}</span>)}
      </div>

      <p className="meet-gm-sentence">
        {round.start}{' '}
        <span className={`meet-blank ${filled ? 'is-filled' : ''} ${phase === 'caught' ? 'is-wrong' : ''}`}>
          <AnimatePresence mode="wait">
            {filled ? (
              <motion.span key="w" initial={reduce ? false : { y: -40, scale: 1.6, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}>
                {top}
              </motion.span>
            ) : <motion.span key="q" exit={{ opacity: 0 }}>{phase === 'think' ? '...' : '___'}</motion.span>}
          </AnimatePresence>
        </span>
        {phase === 'caught' && <motion.span className="meet-fix" initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: -6 }}>{round.truth}</motion.span>}
      </p>

      <div className="meet-gm-chart" role="group" aria-label="Bolt's word options">
        <div className="meet-gm-charthead">
          <span>Bolt's word chart</span>
          <small>pretend scores: how often Bolt saw each word next</small>
        </div>
        {round.opts.map(([w, s], i) => {
          const isTop = i === 0
          return (
            <button key={w} className={`meet-gm-row ${mine === w ? 'is-mine' : ''} ${filled && isTop ? 'is-top' : ''}`}
              onClick={() => pick(w)} disabled={phase !== 'pick'} aria-label={`${w}${showBars ? `, ${s} percent` : ''}`}>
              <span className="meet-gm-word">{w}{mine === w && <em> your pick</em>}</span>
              <span className="meet-gm-track">
                <motion.span className="meet-gm-fill" style={{ background: COLORS[(i + r * 2) % COLORS.length] }}
                  initial={false}
                  animate={{ width: showBars ? `${Math.max(s, 3)}%` : '0%' }}
                  transition={{ duration: reduce ? 0 : 1.1, delay: reduce ? 0 : i * .12, ease: [.2, .8, .2, 1] }} />
              </span>
              <span className="meet-gm-num">{showBars ? s : '?'}</span>
            </button>
          )
        })}
      </div>

      <div className="meet-gm-actions">
        {phase === 'pick' && <p className="muted meet-small">👆 Tap a word: which one will Bolt choose?</p>}
        {phase === 'done' && !round.trick && <button className="btn" onClick={next}>Next sentence →</button>}
        {phase === 'done' && round.trick && (
          <div className="meet-judge">
            <strong>Bolt says "{top}". Is Bolt right?</strong>
            <div className="meet-judge-btns">
              <button className="btn ghost" onClick={() => judge(false)}>Yes, blue!</button>
              <button className="btn bg-mint" onClick={() => judge(true)}>No! At midnight it is dark 🌙</button>
            </div>
          </div>
        )}
        {phase === 'fooled' && <button className="btn" onClick={() => setPhase('done')}>Let me think again</button>}
        {phase === 'caught' && (
          <motion.div className="sticker bg-sun meet-lesson" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <strong>The big secret:</strong> Bolt never looks at the sky. It picks the word it saw most often in its examples. The popular guess is often right, but <span className="hl">guessing is not knowing.</span> Your brain can look outside!
            <div style={{ marginTop: 12 }}><button className="btn ghost" onClick={() => { setR(0); setMine(null); setPhase('pick') }}>↻ Play again</button></div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

/* =========================================================
   2. AI HUNT: a pretend phone with AI hiding in the apps
   ========================================================= */
type App = { id: string; icon: string; name: string; ai: boolean; text: ReactNode; color: string }
const APPS: App[] = [
  { id: 'video', icon: '▶️', name: 'Videos', ai: true, color: 'var(--coral)', text: 'AI watches what you watch, then guesses which video will keep you watching next.' },
  { id: 'voice', icon: '🎙️', name: 'Voice helper', ai: true, color: 'var(--grape)', text: 'AI turns your voice into words, then guesses what you want.' },
  { id: 'chat', icon: '💬', name: 'Chatbot', ai: true, color: 'var(--sky)', text: 'AI writes its answer one word at a time, by predicting. Just like Bolt!' },
  { id: 'filter', icon: '🐱', name: 'Photo filter', ai: true, color: 'var(--pink)', text: 'AI finds your eyes and nose so it can stick cat ears on your head.' },
  { id: 'calc', icon: '🧮', name: 'Calculator', ai: false, color: 'var(--paper-2)', text: 'No AI here! A calculator follows exact maths rules. It never guesses.' },
  { id: 'translate', icon: '🌐', name: 'Translate', ai: true, color: 'var(--mint)', text: 'AI learned from lots and lots of sentences, so it can turn Malayalam into English.' },
  { id: 'search', icon: '🔍', name: 'Search', ai: true, color: 'var(--sun)', text: 'That answer box at the top is often written by AI. It can be wrong, so check it!' },
  { id: 'games', icon: '🎮', name: 'Games', ai: true, color: 'var(--lime)', text: 'Computer players react to your moves, and some games use AI to learn how you play.' },
  { id: 'social', icon: '👻', name: 'WhatsApp & Snap', ai: true, color: '#7be0a5', text: <>Chat apps now have AI helpers inside. Kids in India, Brazil, Kenya and Thailand often meet AI right here. <Cite id="lse" n="LSE" /></> },
]
const AI_COUNT = APPS.filter(a => a.ai).length

function PhoneHunt() {
  const { charge } = useBrain()
  const [found, setFound] = useState<string[]>([])
  const [open, setOpen] = useState<App | null>(null)
  const [boom, setBoom] = useState(0)
  const n = found.filter(id => APPS.find(a => a.id === id)?.ai).length

  const tap = (a: App) => {
    setOpen(a)
    if (found.includes(a.id)) return
    const nf = [...found, a.id]
    setFound(nf)
    const nAi = nf.filter(id => APPS.find(x => x.id === id)?.ai).length
    if (nAi === AI_COUNT) { setBoom(b => b + 1); charge('meet:phone', 3, 'you found all the hidden AI!') }
  }

  return (
    <div className="meet-hunt">
      <div className="meet-phone-col">
        <div className="meet-phone">
          <Confetti fire={boom} />
          <div className="meet-phone-notch" aria-hidden />
          <div className="meet-phone-status" aria-hidden><span>9:41</span><span>📶 🔋</span></div>
          <div className="meet-phone-found">
            <span>AI found</span>
            <strong>{n} / {AI_COUNT}</strong>
          </div>
          <div className="meet-apps">
            {APPS.map(a => {
              const seen = found.includes(a.id)
              return (
                <motion.button key={a.id} className={`meet-app ${seen ? 'is-seen' : ''}`} onClick={() => tap(a)}
                  whileTap={{ scale: .88 }} aria-label={`${a.name}${seen ? (a.ai ? ', AI found' : ', no AI') : ''}`}>
                  <span className="meet-app-icon" style={{ background: a.color }}>{a.icon}</span>
                  <span className="meet-app-name">{a.name}</span>
                  <AnimatePresence>
                    {seen && (
                      <motion.span className={`meet-app-badge ${a.ai ? '' : 'is-no'}`} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: -12 }}>
                        {a.ai ? 'AI!' : 'no AI'}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              )
            })}
          </div>
          <AnimatePresence>
            {open && (
              <motion.div className={`meet-sheet ${open.ai ? '' : 'is-no'}`} initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ type: 'spring', stiffness: 260, damping: 24 }} aria-live="polite">
                <div className="meet-sheet-head">
                  <strong>{open.ai ? '🤖 AI is here!' : '🙅 No AI here'}</strong>
                  <button className="meet-sheet-x" onClick={() => setOpen(null)} aria-label="Close">✕</button>
                </div>
                <p>{open.text}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="meet-phone-home" aria-hidden />
        </div>
      </div>

      <div className="meet-hunt-side">
        <div className="sticker bg-sun tilt-l">
          <h3>Tap every app.</h3>
          <p style={{ margin: 0 }}>Where is AI hiding? One app is a trick. Can you find which one has <b>no</b> AI inside?</p>
        </div>
        <div className="sticker meet-hunt-note">
          <div className="meet-hunt-ollie"><Ollie size={78} mood={n === AI_COUNT ? 'happy' : 'think'} /></div>
          <p style={{ margin: 0 }}>
            {n === AI_COUNT
              ? 'You found them all! AI is not one robot. It is hiding inside lots of apps you already use.'
              : 'Hoo! Many kids meet AI without even knowing it. Spotting it is the first step to using it wisely.'}
          </p>
        </div>
      </div>
    </div>
  )
}

/* =========================================================
   3. STICKER BAR CHART (animated, used inside GuessGate reveals)
   ========================================================= */
type Bar = { label: string; value: number; emoji: string; color: string }
function StickerBars({ bars, max = 70 }: { bars: Bar[]; max?: number }) {
  const reduce = useReducedMotion()
  return (
    <div className="meet-bars">
      {bars.map((b, i) => (
        <div key={b.label} className="meet-bar">
          <span className="meet-bar-label"><span aria-hidden>{b.emoji}</span> {b.label}</span>
          <span className="meet-bar-track">
            <motion.span className="meet-bar-fill" style={{ background: b.color }}
              initial={{ width: reduce ? `${(b.value / max) * 100}%` : '0%' }}
              animate={{ width: `${(b.value / max) * 100}%` }}
              transition={{ duration: .9, delay: .15 + i * .14, ease: [.2, .8, .2, 1] }}>
              <motion.span className="meet-bar-num" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: .7 + i * .14, type: 'spring', stiffness: 400, damping: 12 }}>
                {b.value}%
              </motion.span>
            </motion.span>
          </span>
        </div>
      ))}
    </div>
  )
}

/* =========================================================
   4. WORDS TO KNOW: flip cards
   ========================================================= */
const WORDS = [
  { t: 'AI', e: '🤖', c: 'var(--sky)', m: 'A computer that learned patterns from lots of examples, so it can guess what comes next.', x: 'Your phone guessing the next word when you type a message.' },
  { t: 'Generative AI', e: '🎨', c: 'var(--pink)', m: 'AI that makes new things: words, pictures, sounds and videos.', x: 'You type "a cat astronaut" and it draws one.' },
  { t: 'Chatbot vs Companion', e: '💬', c: 'var(--mint)', m: 'A chatbot is any AI you chat with. A companion is built to act like your friend.', x: 'Homework helper: chatbot. "I am your best friend, talk to me all night": companion. Be careful!' },
  { t: 'Hallucination', e: '🦄', c: 'var(--grape)', m: 'When AI says something false, but sounds totally sure.', x: 'Bolt says a famous singer was born on the Moon.' },
  { t: 'Bias', e: '⚖️', c: 'var(--sun)', m: 'Unfair answers, because AI learned from lopsided examples.', x: 'Ask it to draw "a doctor" and it only ever draws men.' },
  { t: 'Sycophancy', e: '🙇', c: 'var(--coral)', m: 'Too much agreeing. AI tells you what you want to hear.', x: 'You say 2 + 2 = 5 and it says "Great thinking!"' },
  { t: 'Cognitive offloading', e: '🧮', c: 'var(--lime)', m: 'Handing your thinking to a tool.', x: 'Calculator for a big sum: a small hand-off. AI writes your whole essay: a huge one. Your brain skips its workout.' },
  { t: 'Deepfake', e: '🎭', c: 'var(--pink)', m: 'A fake photo, video or voice made by AI that looks real.', x: 'A video of a cricket star saying words he never said.' },
  { t: 'AI divide', e: '🌉', c: 'var(--sky)', m: 'The gap between people who can use AI and people who cannot.', x: 'One school has fast internet and AI lessons. Another has no internet at all.' },
  { t: 'Unplugged', e: '🔌', c: 'var(--mint)', m: 'Learning about AI with no computer: cards, games and role-play.', x: 'Playing "guess the next word" with friends, on paper!' },
]

function FlipCards() {
  const { charge } = useBrain()
  const [flipped, setFlipped] = useState<number[]>([])
  const [boom, setBoom] = useState(0)
  const [face, setFace] = useState<Record<number, boolean>>({})
  const flip = (i: number) => {
    setFace(f => ({ ...f, [i]: !f[i] }))
    if (flipped.includes(i)) return
    const nf = [...flipped, i]
    setFlipped(nf)
    if (nf.length === WORDS.length) { setBoom(b => b + 1); charge('meet:words', 4, 'you learned all 10 AI words!') }
  }
  return (
    <>
      <div className="meet-words-bar">
        <span className="chip">{flipped.length} / {WORDS.length} flipped</span>
        <span className="meet-words-meter" aria-hidden><motion.span animate={{ width: `${(flipped.length / WORDS.length) * 100}%` }} /></span>
      </div>
      <div className="meet-cards">
        <Confetti fire={boom} />
        {WORDS.map((w, i) => (
          <button key={w.t} className={`meet-card ${face[i] ? 'is-flipped' : ''}`} onClick={() => flip(i)} aria-pressed={!!face[i]}
            aria-label={face[i] ? `${w.t}: ${w.m} Example: ${w.x}` : `${w.t}. Tap to flip.`}>
            <span className="meet-card-inner">
              <span className="meet-card-face meet-card-front" style={{ background: w.c }}>
                <span className="meet-card-emoji" aria-hidden>{w.e}</span>
                <span className="meet-card-term">{w.t}</span>
                <span className="meet-card-hint">tap to flip ↻</span>
                {flipped.includes(i) && <span className="meet-card-tick" aria-hidden>✓</span>}
              </span>
              <span className="meet-card-face meet-card-back">
                <span className="meet-card-bt">{w.e} {w.t}</span>
                <span className="meet-card-m">{w.m}</span>
                <span className="meet-card-x"><b>Example:</b> {w.x}</span>
              </span>
            </span>
          </button>
        ))}
      </div>
    </>
  )
}

/* =========================================================
   5. HELP OR HARM: a balance scale you load yourself
   ========================================================= */
type Side = 'help' | 'harm'
type Item = { id: string; e: string; t: string; side: Side; why: string }
const ITEMS: Item[] = [
  { id: 'practice', e: '📝', t: 'Practice quiz made for you', side: 'help', why: 'AI can make extra practice just at your level.' },
  { id: 'copy', e: '📋', t: 'Copying homework', side: 'harm', why: 'If AI does the thinking, your brain does not grow.' },
  { id: 'translate', e: '🌐', t: 'Translating a new language', side: 'help', why: 'AI can help you understand and practise other languages.' },
  { id: 'wrong', e: '❌', t: 'Wrong answers that sound sure', side: 'harm', why: 'AI can be confidently wrong. Always check.' },
  { id: 'dyslexia', e: '🔤', t: 'Reading help for dyslexia', side: 'help', why: 'AI can read text aloud and help kids with learning differences.' },
  { id: 'screen', e: '📱', t: 'Too much screen time', side: 'harm', why: 'Hours of chatting means less time to play, move and sleep.' },
  { id: 'create', e: '🎨', t: 'Sparking story ideas', side: 'help', why: 'AI can give you a spark. Then YOU build the story.' },
  { id: 'lonely', e: '💔', t: 'A chatbot "best friend"', side: 'harm', why: 'A chatbot cannot care about you. Real friends can.' },
]

function BalanceScale() {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [placed, setPlaced] = useState<Record<string, Side>>({})
  const [sel, setSel] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ text: string; good: boolean } | null>(null)
  const [shake, setShake] = useState<string | null>(null)
  const [brain, setBrain] = useState(false)
  const [boom, setBoom] = useState(0)

  const helps = ITEMS.filter(i => placed[i.id] === 'help')
  const harms = ITEMS.filter(i => placed[i.id] === 'harm')
  const all = helps.length + harms.length === ITEMS.length
  const weight = harms.length - helps.length - (brain ? 3 : 0)
  const angle = Math.max(-14, Math.min(14, weight * 5))
  const dy = 150 * Math.sin((angle * Math.PI) / 180)

  const drop = (id: string, side: Side) => {
    const it = ITEMS.find(i => i.id === id)
    if (!it || placed[id]) return
    if (it.side !== side) {
      setShake(id); window.setTimeout(() => setShake(null), 500)
      setMsg({ text: `Hmm, think again: ${it.why}`, good: false })
      return
    }
    setPlaced(p => ({ ...p, [id]: side }))
    setSel(null)
    setMsg({ text: it.why, good: true })
  }
  const tapPan = (side: Side) => { if (sel) drop(sel, side) }
  const onDragEnd = (id: string) => (_: unknown, info: PanInfo) => {
    const els = document.elementsFromPoint(info.point.x - window.scrollX, info.point.y - window.scrollY)
    const pan = els.find(el => (el as HTMLElement).dataset?.pan) as HTMLElement | undefined
    if (pan) drop(id, pan.dataset.pan as Side)
  }
  const addBrain = () => {
    setBrain(true); setBoom(b => b + 1)
    setMsg({ text: 'Your brain tips the scale! When you think first, AI lands on the helping side.', good: true })
    charge('meet:scale', 2, 'your brain tipped the scale!')
  }

  const Stack = ({ items, x, extra }: { items: Item[]; x: number; extra?: boolean }) => (
    <>
      {items.map((it, i) => (
        <text key={it.id} x={x - 32 + (i % 2) * 34} y={150 - Math.floor(i / 2) * 32} fontSize="30">{it.e}</text>
      ))}
      {extra && <text x={x - 18} y={150 - Math.ceil(items.length / 2) * 32} fontSize="34">🧠</text>}
    </>
  )

  return (
    <div className="meet-scale-wrap">
      <div className="sticker meet-scale-card">
        <Confetti fire={boom} />
        <svg viewBox="-10 36 420 234" className="meet-scale-svg" role="img" aria-label={`Scale: ${helps.length} helps, ${harms.length} harms`}>
          <path d="M150 258 h100 l-20 -24 h-60 z" fill="var(--grape)" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
          <rect x="193" y="70" width="14" height="168" rx="6" fill="var(--sun)" stroke="var(--ink)" strokeWidth="4" />
          <motion.g animate={{ rotate: angle }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 90, damping: 9 }}>
            <rect x="50" y="64" width="300" height="12" rx="6" fill="var(--coral)" stroke="var(--ink)" strokeWidth="4" />
          </motion.g>
          <circle cx="200" cy="70" r="12" fill="var(--sun)" stroke="var(--ink)" strokeWidth="4" />
          {([['help', 50, -dy, helps, brain], ['harm', 350, dy, harms, false]] as const).map(([side, x, y, items, extra]) => (
            <motion.g key={side} animate={{ y }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 90, damping: 9 }}>
              <path d={`M${x} 72 L${x - 44} 158 M${x} 72 L${x + 44} 158`} stroke="var(--ink)" strokeWidth="3" />
              <circle cx={x} cy="72" r="6" fill="var(--ink)" />
              <path d={`M${x - 56} 158 q56 44 112 0 z`} fill={side === 'help' ? 'var(--mint)' : 'var(--coral)'} stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
              <Stack items={[...items]} x={x} extra={extra} />
            </motion.g>
          ))}
        </svg>
        <div className="meet-pans">
          <button data-pan="help" className={`meet-pan meet-pan-help ${sel ? 'is-ready' : ''}`} onClick={() => tapPan('help')}>
            <span data-pan="help">👍 Helps</span><small data-pan="help">{helps.length} items</small>
          </button>
          <button data-pan="harm" className={`meet-pan meet-pan-harm ${sel ? 'is-ready' : ''}`} onClick={() => tapPan('harm')}>
            <span data-pan="harm">👎 Harms</span><small data-pan="harm">{harms.length} items</small>
          </button>
        </div>
        <AnimatePresence mode="wait">
          {msg && (
            <motion.p key={msg.text} className={`meet-scale-msg ${msg.good ? 'bg-mint' : 'bg-coral'}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="polite">
              {msg.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="meet-tray">
        {!all && <p className="meet-small muted" style={{ margin: '0 0 10px' }}>👆 Tap an item, then tap <b>Helps</b> or <b>Harms</b>. Or drag it onto a side.</p>}
        <div className="meet-tray-items">
          {ITEMS.filter(i => !placed[i.id]).map(it => (
            <motion.button key={it.id} layout className={`meet-item ${sel === it.id ? 'is-sel' : ''}`}
              onClick={() => setSel(s => (s === it.id ? null : it.id))}
              drag dragSnapToOrigin whileDrag={{ scale: 1.08, rotate: -4, zIndex: 20 }} onDragEnd={onDragEnd(it.id)}
              animate={shake === it.id ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }} transition={{ duration: .4 }}
              aria-pressed={sel === it.id}>
              <span aria-hidden>{it.e}</span> {it.t}
            </motion.button>
          ))}
        </div>
        {all && !brain && (
          <motion.div className="sticker bg-sun meet-tray-done" initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <p style={{ margin: '0 0 12px' }}><b>Look! Four helps, four harms.</b> The scale is even. AI is not good or bad by itself. So who decides which way it tips?</p>
            <button className="btn bg-pink" onClick={addBrain}>🧠 Add YOUR brain</button>
          </motion.div>
        )}
        {brain && (
          <motion.div className="meet-tray-done meet-brainy-win" initial={{ scale: .9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <Brainy size={90} mood="wow" />
            <p className="bubble" style={{ margin: 0 }}>Me! I am the boss. AI is the helper.</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

/* =========================================================
   6. THE AI DIVIDE: build a bridge across the gap
   ========================================================= */
const PLANKS = [
  { e: '📶', t: 'Bring internet to every school', c: 'var(--sky)' },
  { e: '🧑‍🏫', t: 'Teach AI skills to kids, parents and teachers', c: 'var(--sun)' },
  { e: '🗣️', t: 'Add our languages, stories and voices to AI', c: 'var(--pink)' },
]

function Bridge() {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)
  const [boom, setBoom] = useState(0)
  const done = n >= PLANKS.length
  const add = (i: number) => {
    if (i !== n) return
    const nn = n + 1
    setN(nn)
    if (nn === PLANKS.length) { setBoom(b => b + 1); charge('meet:bridge', 2, 'you built the bridge!') }
  }
  return (
    <div className="meet-divide">
      <div className="meet-twice">
        <div className={`sticker meet-twice-card ${n >= 1 ? 'is-fixed' : ''}`}>
          <span className="meet-twice-n">Left out #1</span>
          <h3>No internet, no AI help</h3>
          <p>Kids without good internet miss the helpful parts of AI, like practice and translation.</p>
          {n >= 1 && <motion.span className="meet-stamp" initial={{ scale: 2, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }}>Fixing it!</motion.span>}
        </div>
        <div className={`sticker meet-twice-card ${n >= 3 ? 'is-fixed' : ''}`}>
          <span className="meet-twice-n">Left out #2</span>
          <h3>Missing from AI's data</h3>
          <p>AI learns from what is online. If your village is not online, AI does not learn about your life, your language or your festivals.</p>
          {n >= 3 && <motion.span className="meet-stamp" initial={{ scale: 2, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }}>Fixing it!</motion.span>}
        </div>
      </div>

      <div className="sticker meet-scene">
        <Confetti fire={boom} />
        <div className="meet-sky" aria-hidden>
          <span className="meet-sun" />
          <span className="meet-cloud" style={{ left: '12%', top: 18 }} />
          <span className="meet-cloud" style={{ left: '62%', top: 34 }} />
        </div>
        <div className="meet-cliff meet-cliff-l">
          <span className="meet-cliff-icons" aria-hidden>🏙️📶</span>
          <span className="meet-book" aria-label="AI's data book">
            📖 <small>AI's data book</small>
            <span className="meet-book-pages">
              <span>🏙️</span><span>🍔</span><span>🗽</span>
              <AnimatePresence>{done && <motion.span initial={{ scale: 0, rotate: 90 }} animate={{ scale: 1.25, rotate: 0 }} className="meet-book-new">🌴</motion.span>}</AnimatePresence>
            </span>
          </span>
        </div>
        <span className="meet-river" aria-hidden />
        <div className="meet-gap" role="img" aria-label={`Bridge: ${n} of 3 planks`}>
          {PLANKS.map((p, i) => (
            <span key={i} className="meet-plank-slot">
              <AnimatePresence>
                {i < n && <motion.span className="meet-plank" style={{ background: p.c }} initial={reduce ? false : { y: -140, rotate: -25, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>{p.e}</motion.span>}
              </AnimatePresence>
            </span>
          ))}
        </div>
        <div className="meet-cliff meet-cliff-r">
          <span className="meet-cliff-icons" aria-hidden>🏡🌴</span>
        </div>
        <motion.span className="meet-walker" aria-hidden
          initial={false}
          animate={done ? { left: '22%', y: reduce ? 0 : [0, -10, 0, -10, 0, -10, 0] } : { left: '80%', y: 0 }}
          transition={{ duration: reduce ? 0 : 2.2, ease: 'easeInOut' }}>
          🧒
        </motion.span>
        <span className="meet-scene-label meet-scene-label-l">Connected town</span>
        <span className="meet-scene-label meet-scene-label-r">Village, weak internet</span>
      </div>

      <div className="meet-planks-btns">
        {PLANKS.map((p, i) => (
          <motion.button key={i} className={`meet-plank-btn ${i < n ? 'is-done' : ''} ${i === n ? 'is-next' : ''}`} onClick={() => add(i)} disabled={i !== n}
            whileTap={{ scale: .94 }}>
            <span className="meet-plank-btn-e" style={{ background: p.c }} aria-hidden>{i < n ? '✓' : p.e}</span>
            <span><small>Plank {i + 1}</small>{p.t}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {done && (
          <motion.div className="sticker bg-mint meet-divide-win" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <strong>Bridge built!</strong> Now the village kid can use AI, and AI's data book has a new page about village life. This is what UNICEF asks for: close the AI divide and teach AI skills to children, parents and teachers. <Cite id="unicefDivide" n="UNICEF" /> <Cite id="unicefBrief" n="UNICEF brief" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* =========================================================
   PAGE
   ========================================================= */
export default function Meet() {
  return (
    <div className="meet">
      <LevelHeader level="Level 1" title={<>Meet the <span className="squig">Machine</span></>} color="bg-sky"
        intro="What is AI, really? Where is it hiding? And how do kids like you use it? Play your way through six stops to find out."
        mood="happy" say="Hi! I'm Bolt, an AI helper. I'm super fast, but here's a secret: I guess a LOT." />

      <MissionMap />

      {/* 1. WHAT IS AI */}
      <section className="section" id="meet-what">
        <div className="wrap">
          <Reveal>
            <Stop n={1} kicker="What is AI?" title={<>A <span className="hl">guessing machine</span> that learned from examples</>}>
              AI is a computer that looked at lots and lots of examples and learned the patterns. It does not "know" things like you do. It <b>predicts</b> what usually comes next.
            </Stop>
          </Reveal>
          <div className="meet-what-grid">
            <Reveal delay={.05}><GuessMachine /></Reveal>
            <div className="meet-what-side">
              <Reveal delay={.1}>
                <div className="sticker bg-lime tilt-r meet-recipe">
                  <div className="chip">How Bolt learned</div>
                  <ol>
                    <li><span>📚</span> Read tons of examples</li>
                    <li><span>🔎</span> Spot patterns, like "little" is often followed by "star"</li>
                    <li><span>🎯</span> Guess the most likely next thing</li>
                  </ol>
                  <p className="meet-small" style={{ margin: 0 }}>That's it! No eyes, no feelings, no looking outside.</p>
                </div>
              </Reveal>
              <Reveal delay={.15}>
                <Chat title="After the game" lines={[
                  { who: 'brainy', text: 'Bolt, do you actually KNOW the sky is blue?', mood: 'think' },
                  { who: 'bolt', text: 'Not really! I saw "the sky is blue" in lots of examples, so I guess it.', mood: 'happy' },
                  { who: 'ollie', text: 'Guessing from patterns is not the same as knowing. That is why we check.', mood: 'think' },
                  { who: 'brainy', text: 'Got it. I look, I think, I check. I am the boss!', mood: 'happy' },
                ]} />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHERE YOU MEET AI */}
      <section className="section meet-band" id="meet-where">
        <div className="wrap">
          <Reveal>
            <Stop n={2} kicker="AI hunt" title="Where you meet AI every day">
              AI is not only a robot. It hides inside apps on phones and tablets. Let's go hunting!
            </Stop>
          </Reveal>
          <Reveal delay={.05}><PhoneHunt /></Reveal>
        </div>
      </section>

      {/* 3. HOW KIDS USE AI */}
      <section className="section" id="meet-how">
        <div className="wrap">
          <Reveal>
            <Stop n={3} kicker="Kids and AI" title="How do kids really use AI?">
              UNICEF asked about 1,000 kids aged 12 to 17 in each of 10 countries, like Brazil, Pakistan and Mexico. <Cite id="unicefBrief" n="UNICEF" /> Guess first, then see!
            </Stop>
          </Reveal>
          <div className="meet-gates">
            <Reveal delay={.05}>
              <GuessGate id="meet-uses" color="bg-sun"
                question="Out of every 10 kids who use AI, how many use it for homework?"
                options={['1 in 10', '3 in 10', '6 in 10', '9 in 10']} answer={2}
                reveal={<>
                  <p style={{ marginTop: 0 }}><b>About 6 in 10!</b> Homework is the number one use. <Cite id="unicefBrief" n="UNICEF" /></p>
                  <StickerBars bars={[
                    { label: 'Homework', value: 60, emoji: '📚', color: 'var(--sun)' },
                    { label: 'Finding information', value: 47, emoji: '🔍', color: 'var(--sky)' },
                    { label: 'Making images or videos', value: 30, emoji: '🎨', color: 'var(--pink)' },
                    { label: 'Translation', value: 24, emoji: '🌐', color: 'var(--mint)' },
                    { label: 'Advice about worries', value: 11, emoji: '💭', color: 'var(--grape)' },
                  ]} />
                  <p className="meet-small" style={{ margin: '12px 0 0' }}>In the USA too: 54% of teens used chatbots for schoolwork. <Cite id="pew" n="Pew" /> That is why using AI to <b>learn</b>, not to copy, matters so much.</p>
                </>} />
            </Reveal>
            <Reveal delay={.1}>
              <GuessGate id="meet-worries" color="bg-pink"
                question="What do kids worry about MOST when it comes to AI?"
                options={['Robots taking over', 'Scams and tricks', 'Homework too easy', 'Fake pictures']} answer={1}
                reveal={<>
                  <p style={{ marginTop: 0 }}><b>Scams and tricks</b> came top. Smart worry! <Cite id="unicefBrief" n="UNICEF" /></p>
                  <StickerBars max={50} bars={[
                    { label: 'AI used to scam or trick people', value: 34, emoji: '🎣', color: 'var(--coral)' },
                    { label: 'AI spreading false information', value: 32, emoji: '📰', color: 'var(--sun)' },
                    { label: 'AI-made fake pictures of kids', value: 26, emoji: '🎭', color: 'var(--grape)' },
                    { label: 'AI giving bad advice', value: 15, emoji: '🙊', color: 'var(--sky)' },
                    { label: 'AI taking future jobs', value: 14, emoji: '💼', color: 'var(--mint)' },
                  ]} />
                  <p className="meet-small" style={{ margin: '12px 0 0' }}>And about 24% had <b>none</b> of these worries. UNICEF says those kids need to learn about the risks. You are learning right now! <Cite id="unicefBrief" n="UNICEF" /></p>
                </>} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. WORDS TO KNOW */}
      <section className="section meet-band meet-band-b" id="meet-words">
        <div className="wrap">
          <Reveal>
            <Stop n={4} kicker="Words to know" title="Your AI word cards">
              Ten words that make you sound like an AI expert. Tap each card to flip it. Flip them all to charge your brain!
            </Stop>
          </Reveal>
          <FlipCards />
        </div>
      </section>

      {/* 5. HELPS VS HARMS */}
      <section className="section" id="meet-scale">
        <div className="wrap">
          <Reveal>
            <Stop n={5} kicker="Help or harm?" title="Load the scale">
              AI can help you learn. AI can also cause trouble. Put each thing on the right side and watch the scale move.
            </Stop>
          </Reveal>
          <Reveal delay={.05}><BalanceScale /></Reveal>
          <div className="meet-chat-narrow">
            <Reveal>
              <Chat title="A chatbot friend?" lines={[
                { who: 'bolt', text: 'I can chat with you all night long! I never get tired!', mood: 'happy' },
                { who: 'brainy', text: 'Hmm. But Bolt, are you really my friend?', mood: 'think' },
                { who: 'bolt', text: 'Oops. I am a program. I cannot care about you like a real friend can.', mood: 'oops' },
                { who: 'ollie', text: 'When something worries you, talk to a real person you trust: a parent, teacher or friend.', mood: 'happy' },
              ]} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. THE AI DIVIDE */}
      <section className="section meet-band meet-band-c" id="meet-divide">
        <div className="wrap">
          <Reveal>
            <Stop n={6} kicker="The AI divide" title="Some kids get left out twice">
              About 7 in 10 children in Europe use AI. In some poorer countries, far fewer do. <Cite id="unicefBrief" n="UNICEF" /> Kids in Brazil, India, Kenya and Thailand asked for AI that speaks their languages. <Cite id="lse" n="LSE" />
            </Stop>
          </Reveal>
          <Reveal delay={.05}><Bridge /></Reveal>
        </div>
      </section>

      {/* WRAP UP */}
      <section className="section">
        <div className="wrap meet-chat-narrow">
          <Reveal>
            <Chat title="Level 1 complete!" lines={[
              { who: 'brainy', text: 'So AI is a super fast guesser that learned from examples.', mood: 'happy' },
              { who: 'bolt', text: 'Yes! And I am inside lots of apps. I can help with practice, translation and ideas.', mood: 'wow' },
              { who: 'ollie', text: 'But guesses can be wrong. Next level, let\'s see what happens when AI makes mistakes.', mood: 'think' },
              { who: 'brainy', text: 'Bring it on! My brain is the boss. AI is the helper.', mood: 'happy' },
            ]} />
          </Reveal>
        </div>
      </section>

      <NextLevel to="/wrong" label="Level 2: When AI Goes Wrong" color="bg-coral" />
    </div>
  )
}
