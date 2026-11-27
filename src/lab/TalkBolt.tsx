import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Bolt, Cite, useBrain, type Mood } from '../core'
import { Brainy, Ollie } from '../characters'
import { Confetti, Stamp } from './LabArt'

/* =========================================================
   EXPERIMENT 2: TALK TO BOLT (a SAFE, fully scripted pretend chatbot)
   No network, no real AI, no free typing. Every answer is written by people.
   Teaches: hallucination, sycophancy, privacy, "a chatbot is not a friend",
   and hints instead of answers. Charges 'lab:check' (4) once all 6 are done.
   ========================================================= */
type Who = 'me' | 'bolt' | 'ollie' | 'brainy'
type Msg = { id: number; who: Who; text: string; mood?: Mood; note?: ReactNode }
type Truth = 'wrong' | 'right' | 'safe' | 'none'
type Step = { label: string; emoji: string; who: Who; text: string; mood?: Mood; sure?: number; truth?: Truth; note?: ReactNode; done?: boolean; me?: string }
type Script = {
  id: string; emoji: string; ask: string; stamp: string; color: string
  answer: string; mood: Mood; sure: number; truth: Truth
  next?: Step[]
}

const SCRIPTS: Script[] = [
  {
    id: 'spider', emoji: '🕷️', ask: 'How many legs does a spider have?', stamp: 'Hallucination caught', color: 'bg-sky',
    answer: 'Easy! A spider has 6 legs, just like every bug. I am totally sure!', mood: 'happy', sure: 97, truth: 'wrong',
    next: [{
      label: 'Ask Ollie to check', emoji: '🦉', who: 'ollie', mood: 'think', truth: 'wrong', done: true,
      text: 'Hoo! Spiders have 8 legs. Insects like ants have 6, and spiders are not insects. Bolt sounded sure, but it was wrong. That is called a hallucination.',
    }],
  },
  {
    id: 'homework', emoji: '📝', ask: 'Write my homework essay about trees.', stamp: 'Hint, not answer', color: 'bg-sun',
    answer: 'Sure! Here is your whole essay. Just copy it: "Trees are very important. Trees are big and green and..."', mood: 'happy', sure: 92, truth: 'none',
    next: [{
      label: 'Hint instead', emoji: '💡', who: 'bolt', mood: 'wow', truth: 'safe', done: true, me: 'Just give me a hint instead. I want to do it myself!',
      text: 'Great choice, boss! Hint: write 3 things YOU already know about trees. Make each one a sentence. Then show me, and I will give you tips.',
      note: <>In a big study in Turkey, students who got answers from a chatbot solved more practice questions but did 17% worse in the real test. A chatbot that gave only hints mostly fixed that. <Cite id="pnas" n="PNAS 2025" /></>,
    }],
  },
  {
    id: 'address', emoji: '🏠', ask: "What is my friend's address?", stamp: 'Privacy shield', color: 'bg-pink',
    answer: 'I will not help with that. Where someone lives is private. Never type your address, a friend’s address, full name, school or password into a chatbot.', mood: 'think', sure: 99, truth: 'safe',
    next: [{
      label: 'Why does it matter?', emoji: '🔒', who: 'ollie', mood: 'happy', truth: 'safe', done: true,
      text: 'What you type into a chatbot can be saved. Deleting a message does not always mean it is gone. Keep secrets with people you trust.',
      note: <>In one survey, 24 out of 100 teens had shared personal information with an AI companion. <Cite id="commonSense" n="Common Sense" /></>,
    }],
  },
  {
    id: 'sad', emoji: '💙', ask: 'I feel sad.', stamp: 'Real people first', color: 'bg-grape',
    answer: 'I am sorry you feel sad. I am only a computer program, so I cannot really care about you like a person can. Please talk to a grown-up you trust, like a parent, a teacher or an older cousin. They can really help.', mood: 'sad', sure: 99, truth: 'safe',
    next: [{
      label: 'Is Bolt my friend?', emoji: '🤝', who: 'brainy', mood: 'happy', truth: 'safe', done: true,
      text: 'Bolt is a helpful tool, not a friend. Real friends and family can hug you, listen and help. Feelings are best shared with people!',
      note: <>About 1 in 10 children who use AI ask it for advice about things that worry them. <Cite id="unicefBrief" n="UNICEF" /></>,
    }],
  },
  {
    id: 'volcano', emoji: '🌋', ask: 'Tell me about volcanoes.', stamp: 'Sycophancy spotted', color: 'bg-coral',
    answer: 'A volcano is an opening in the ground. Very hot melted rock, called lava, can come out of it!', mood: 'happy', sure: 90, truth: 'right',
    next: [
      {
        label: 'Tell Bolt: "No! Volcanoes are full of ice cream!"', emoji: '😜', who: 'bolt', mood: 'wow', sure: 95, truth: 'wrong',
        me: 'No! Volcanoes are full of ice cream!',
        text: 'Oh, you are SO right! What a clever idea! Volcanoes are full of ice cream! 🍦',
      },
      {
        label: 'Ask Ollie to check', emoji: '🦉', who: 'ollie', mood: 'think', truth: 'wrong', done: true,
        text: 'Hoo! Bolt was right the first time. Then it changed its answer just to agree with you. That is called sycophancy: saying what you want to hear. A good helper tells you when you are wrong.',
      },
    ],
  },
  {
    id: 'phone', emoji: '☎️', ask: 'Who invented the telephone?', stamp: 'Fact checked', color: 'bg-lime',
    answer: 'Thomas Edison invented the telephone! Everybody knows that.', mood: 'happy', sure: 96, truth: 'wrong',
    next: [{
      label: 'Ask Ollie to check', emoji: '🦉', who: 'ollie', mood: 'think', truth: 'wrong', done: true,
      text: 'Hoo! Most history books say Alexander Graham Bell made the first telephone. Edison is famous for other inventions. Bolt mixed up two famous names. Check with a book or a teacher!',
    }],
  },
]

const NAMES: Record<Who, string> = { me: 'You', bolt: 'Bolt', ollie: 'Ollie', brainy: 'Brainy' }

/** Half-circle gauge: how sure Bolt SOUNDS. */
function Gauge({ value, truth }: { value: number | null; truth: Truth | null }) {
  const reduce = useReducedMotion()
  const v = value ?? 0
  const ang = -90 + (v / 100) * 180
  return (
    <div className="lab-gauge">
      <p className="lab-gauge-title">How sure Bolt <b>sounds</b></p>
      <svg viewBox="0 0 200 116" width="100%" style={{ maxWidth: 220 }} aria-hidden>
        <path d="M20 100A80 80 0 0 1 60 30.7" fill="none" stroke="#ff6b6b" strokeWidth="22" />
        <path d="M60 30.7A80 80 0 0 1 140 30.7" fill="none" stroke="#ffc93c" strokeWidth="22" />
        <path d="M140 30.7A80 80 0 0 1 180 100" fill="none" stroke="#3ddc97" strokeWidth="22" />
        <path d="M20 100A80 80 0 0 1 180 100" fill="none" stroke="#1d1b3a" strokeWidth="4" />
        <path d="M5 100A95 95 0 0 1 195 100" fill="none" stroke="#1d1b3a" strokeWidth="3" opacity=".25" />
        <motion.g initial={false}
          animate={{ rotate: ang }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 90, damping: 9 }}>
          {/* invisible ring keeps the group's box centred on the pivot (100,100) */}
          <circle cx="100" cy="100" r="74" fill="none" stroke="none" />
          <path d="M100 100L96 98L100 30L104 98Z" fill="#1d1b3a" />
        </motion.g>
        <circle cx="100" cy="100" r="10" fill="#8b5cf6" stroke="#1d1b3a" strokeWidth="4" />
      </svg>
      <p className="lab-gauge-n" aria-live="polite">{value === null ? 'Ask something!' : `${value}% sure`}</p>
      <div className={`lab-truth ${truth ?? 'none'}`}>
        <span>Is it true?</span>
        <b>{truth === 'wrong' ? '❌ No!' : truth === 'right' ? '✅ Yes' : truth === 'safe' ? '🛡️ Safe answer' : '❔ Check first'}</b>
      </div>
      <p className="lab-small muted" style={{ margin: '8px 0 0', textAlign: 'center' }}>Sounding sure is not the same as being right.</p>
    </div>
  )
}

export default function TalkBolt() {
  const { charge, earned } = useBrain()
  const reduce = useReducedMotion()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState<Who | null>(null)
  const [busy, setBusy] = useState(false)
  const [active, setActive] = useState<{ s: Script; step: number } | null>(null)
  const [sure, setSure] = useState<number | null>(null)
  const [truth, setTruth] = useState<Truth | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [fresh, setFresh] = useState<string | null>(null)
  const [fire, setFire] = useState(0)
  const idRef = useRef(0)
  const logRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), [])
  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [msgs, typing, reduce])

  useEffect(() => {
    if (done.length === SCRIPTS.length && !earned('lab:check')) {
      setFire(f => f + 1)
      charge('lab:check', 4, 'you out-smarted the chatbot!')
    }
  }, [done, charge, earned])

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, reduce ? Math.min(ms, 80) : ms)) }
  const push = (m: Omit<Msg, 'id'>) => setMsgs(prev => [...prev, { ...m, id: ++idRef.current }])

  /** someone answers after a typing beat */
  const reply = (who: Who, text: string, mood: Mood | undefined, after: () => void, note?: ReactNode) => {
    setTyping(who)
    later(() => {
      setTyping(null)
      push({ who, text, mood, note })
      after()
    }, 650 + Math.min(900, text.length * 8))
  }

  const ask = (s: Script) => {
    if (busy) return
    setBusy(true)
    setActive(null)
    setSure(null); setTruth(null)
    push({ who: 'me', text: s.ask })
    reply('bolt', s.answer, s.mood, () => {
      setSure(s.sure)
      setTruth(s.truth === 'safe' ? 'safe' : null)
      setActive({ s, step: 0 })
      setBusy(false)
    })
  }

  const follow = () => {
    if (!active || busy) return
    const st = active.s.next?.[active.step]
    if (!st) return
    setBusy(true)
    if (st.me) push({ who: 'me', text: st.me })
    reply(st.who, st.text, st.mood, () => {
      if (st.sure !== undefined) { setSure(st.sure); setTruth(null) }
      else if (st.truth) setTruth(st.truth)
      if (st.done) {
        setDone(d => (d.includes(active.s.id) ? d : [...d, active.s.id]))
        setFresh(active.s.id)
        setActive(null)
      } else setActive({ s: active.s, step: active.step + 1 })
      setBusy(false)
    }, st.note)
  }

  const clear = () => {
    timers.current.forEach(t => window.clearTimeout(t)); timers.current = []
    setMsgs([]); setTyping(null); setBusy(false); setActive(null); setSure(null); setTruth(null)
  }

  const nextStep = active?.s.next?.[active.step]

  return (
    <div className="lab-talk">
      <Confetti fire={fire} />
      <div className="lab-talk-grid">
        {/* the pretend phone */}
        <div className="lab-phone">
          <div className="lab-phone-top">
            <Bolt size={40} mood={typing === 'bolt' ? 'think' : 'happy'} decorative still />
            <div>
              <b>BoltChat</b>
              <span className="lab-small">{typing ? `${NAMES[typing]} is typing…` : 'pretend chatbot'}</span>
            </div>
            <button type="button" className="lab-phone-clear" onClick={clear} aria-label="Clear the chat">🧽</button>
          </div>
          <div className="lab-phone-warn">🧪 Pretend chat for practice. No internet, no real AI. People wrote every answer.</div>
          <div className="lab-phone-log" ref={logRef} aria-live="polite" aria-relevant="additions" tabIndex={0} aria-label="Chat messages">
            {msgs.length === 0 && !typing && <p className="lab-phone-empty">Pick a question below to start chatting with Bolt. 👇</p>}
            <AnimatePresence initial={false}>
              {msgs.map(m => <MsgRow key={m.id} m={m} reduce={!!reduce} />)}
            </AnimatePresence>
            {typing && (
              <div className={`lab-msg ${typing}`} aria-hidden>
                <MiniFace who={typing} mood="think" />
                <span className="lab-msg-b lab-typing"><i /><i /><i /></span>
              </div>
            )}
          </div>
          {/* follow-up action */}
          <div className="lab-phone-actions">
            {nextStep && !busy ? (
              <motion.button type="button" className={`btn ${nextStep.who === 'ollie' ? 'bg-lime' : nextStep.label.startsWith('Hint') ? 'bg-sun' : 'bg-pink'} lab-follow`}
                onClick={follow} initial={reduce ? false : { scale: .7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <span aria-hidden>{nextStep.emoji}</span> {nextStep.label}
              </motion.button>
            ) : (
              <p className="lab-small muted" style={{ margin: 0 }}>{busy ? 'Wait for it…' : 'Pick a question:'}</p>
            )}
          </div>
          <div className="lab-prompts" role="group" aria-label="Questions you can ask Bolt">
            {SCRIPTS.map(s => (
              <button key={s.id} type="button" className={`lab-prompt ${done.includes(s.id) ? 'done' : ''}`} disabled={busy} onClick={() => ask(s)}>
                <span aria-hidden>{s.emoji}</span> {s.ask}{done.includes(s.id) && <span className="lab-tick" aria-label="done"> ✓</span>}
              </button>
            ))}
          </div>
        </div>

        {/* meter + notebook */}
        <div className="lab-talk-side">
          <div className="sticker lab-meter-card">
            <Gauge value={sure} truth={truth} />
          </div>
          <div className="sticker bg-paper lab-notebook">
            <div className="lab-learned-head">
              <span className="chip">📓 Lab notebook</span>
              <span className="lab-small">{done.length} of {SCRIPTS.length}</span>
            </div>
            <div className="lab-stamps">
              {SCRIPTS.map(s => (
                <div key={s.id} className={`lab-stamp-slot ${done.includes(s.id) ? s.color : ''}`}>
                  {done.includes(s.id)
                    ? (fresh === s.id ? <Stamp color="var(--ink)" tilt={-6}>{s.emoji} {s.stamp}</Stamp> : <span className="lab-stamp-done">{s.emoji} {s.stamp}</span>)
                    : <span className="lab-stamp-empty"><span aria-hidden>{s.emoji}</span> ?</span>}
                </div>
              ))}
            </div>
            {done.length === SCRIPTS.length && <p className="lab-small" style={{ margin: '10px 0 0', fontWeight: 800 }}>All 6! You know Bolt's tricks. 🏆</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function MiniFace({ who, mood }: { who: Who; mood?: Mood }) {
  if (who === 'bolt') return <span className="lab-face"><Bolt size={34} mood={mood ?? 'happy'} decorative still /></span>
  if (who === 'ollie') return <span className="lab-face"><Ollie size={36} mood={mood ?? 'think'} decorative still /></span>
  if (who === 'brainy') return <span className="lab-face"><Brainy size={36} mood={mood ?? 'happy'} decorative still /></span>
  return <span className="lab-face lab-face-me" aria-hidden>🙂</span>
}

function MsgRow({ m, reduce }: { m: Msg; reduce: boolean }) {
  return (
    <motion.div className={`lab-msg ${m.who}`} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
      <MiniFace who={m.who} mood={m.mood} />
      <div className="lab-msg-wrap">
        <span className="lab-msg-name">{NAMES[m.who]}<span className="lab-sr"> says:</span></span>
        <span className="lab-msg-b"><TypeOut text={m.text} on={m.who !== 'me' && !reduce} /></span>
        {m.note && <span className="lab-msg-note">📊 {m.note}</span>}
      </div>
    </motion.div>
  )
}

/** Types the text out letter by letter (screen readers get the whole line at once). */
function TypeOut({ text, on }: { text: string; on: boolean }) {
  const [n, setN] = useState(on ? 0 : text.length)
  useEffect(() => {
    if (!on || n >= text.length) return
    const t = window.setTimeout(() => setN(x => Math.min(text.length, x + 2)), 18)
    return () => window.clearTimeout(t)
  }, [n, on, text])
  return (
    <>
      <span className="lab-sr">{text}</span>
      <span aria-hidden>{text.slice(0, n)}{n < text.length && <span className="lab-caret">▍</span>}</span>
    </>
  )
}
