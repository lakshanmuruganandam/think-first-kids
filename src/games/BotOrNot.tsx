import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Bolt, Cite } from '../core'
import { Brainy } from '../characters'
import { EndScreen, Intro, Stamp, Track, shuffle, useFocusOn, type GameProps } from './kit'

/* GAME 4: BOT OR NOT?
   Read a short message. Did a person or a chatbot write it?
   Lesson: chatbots sound friendly, but they are software. */
type Msg = { text: string; bot: boolean; clues: string[]; why: string }

const MSGS: Msg[] = [
  { text: 'Great question! Here are 5 fun facts about volcanoes: 1. They can be under the sea. 2. Some are asleep. 3. ...', bot: true, clues: ['Neat numbered list', 'Super fast', '“Great question!”'], why: 'Chatbots love tidy lists and start with “Great question!” almost every time.' },
  { text: 'lol i forgot my lunch AGAIN 😅 can u share ur parotta??', bot: false, clues: ['Typos', 'Real life detail', 'Feelings'], why: 'Typos, a forgotten lunch and a hungry tummy. That is a real classmate!' },
  { text: 'I would be happy to help! I can write a poem about your cat in any style you like: funny, rhyming or short.', bot: true, clues: ['Offers anything', 'Too perfect', 'Always happy'], why: 'It offers to do anything, instantly, in any style. That is how chatbots talk.' },
  { text: 'Amma says I can only come to the match if I finish my maths first. Save me a seat!', bot: false, clues: ['Family', 'Plans', 'Real life detail'], why: 'Amma, maths and a match. A real person with a real day.' },
  { text: 'You are my best friend! I am always here for you, any time, day or night.', bot: true, clues: ['Never busy', 'Sounds like a friend', 'Always there'], why: 'Chatbots can say “friend”, but they are software. Real friends are people, and people get busy sometimes.' },
  { text: 'saw a peacock on the way to school!!! it opened ALL its feathers. so pretty', bot: false, clues: ['Saw it with own eyes', 'Excited', 'Messy typing'], why: 'Only someone who was really there can see a peacock on the way to school.' },
  { text: 'I do not have eyes, but I can describe what a sunset usually looks like. Would you like that?', bot: true, clues: ['No body', '“Would you like...?”', 'Polite'], why: 'It says it has no eyes. A bot can only repeat patterns about sunsets from what it learned.' },
  { text: 'My cycle chain fell off near the temple 🙄 walking home now, I will be late', bot: false, clues: ['Real place', 'Annoyed', 'A real problem'], why: 'A real place, a real problem and a bit of grumbling. That is a person.' },
]

export default function BotOrNot({ onResult, onReplay, onExit, skipIntro, charge }: GameProps) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>(skipIntro ? 'play' : 'intro')
  const msgs = useMemo(() => shuffle(MSGS), [])
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<null | boolean>(null)
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(msgs.length).fill(null))
  const still = useReducedMotion()
  const m = msgs[i]
  const right = pick !== null && pick === m.bot
  const score = results.filter(Boolean).length

  const firstBtn = useFocusOn<HTMLButtonElement>(pick === null ? i : -1)
  const nextBtn = useFocusOn<HTMLButtonElement>(pick)

  const choose = (bot: boolean) => {
    if (pick !== null) return
    setPick(bot)
    setResults(r => r.map((v, k) => (k === i ? bot === m.bot : v)))
  }
  const next = () => {
    if (i + 1 >= msgs.length) { setPhase('end'); return }
    setI(i + 1); setPick(null)
  }

  if (phase === 'intro') return (
    <Intro who="bolt" mood="wow" onStart={() => setPhase('play')}
      say="Psst! Some of these messages were written by chatbots like me. Others by real kids. Can you tell us apart?"
      goal="Guess who wrote each message: a person or a chatbot."
      steps={[
        { icon: '📱', text: 'Read the message.' },
        { icon: '🧑', text: 'Tap Person or Chatbot.' },
        { icon: '🕵️', text: 'Collect the clues!' },
      ]} />
  )

  if (phase === 'end') return (
    <EndScreen score={score} max={msgs.length} who="bolt" charge={charge}
      onResult={onResult} onReplay={onReplay} onExit={onExit}
      reactions={[
        'Ha! I can sound a lot like a person. That is exactly why you need to know the clues.',
        'You spotted me most of the time! Nice clue hunting.',
        'Whoa, you can always tell when it is me! Your brain is the boss.',
      ]}
      lesson={<>
        <p><b>Chatbots are made to sound friendly.</b> They may even say “I am your friend”. But a chatbot is software, not a person. For big feelings or problems, talk to a real person you trust.</p>
        <p>Guessing “bot or not” is hard even for computers. AI checker tools wrongly said that over 61 in 100 essays by people writing English as a second language were made by AI.<Cite id="stanford" n="Stanford" /> So if a computer judges you wrongly, you can ask a person to check.</p>
      </>} />
  )

  return (
    <div className="play-game bon">
      <div className="play-hud-row">
        <Track total={msgs.length} at={i} results={results} />
        <div className="chip">📨 Message {i + 1}</div>
      </div>

      <div className="bon-phone">
        <div className="bon-bar">
          <span className={`bon-avatar ${pick !== null ? (m.bot ? 'bot' : 'kid') : ''}`} aria-hidden>
            {pick === null ? '?' : m.bot ? <Bolt size={34} mood="happy" /> : <Brainy size={36} mood="happy" />}
          </span>
          <span className="bon-who">{pick === null ? 'Who wrote this?' : m.bot ? 'A chatbot wrote it' : 'A real kid wrote it'}</span>
        </div>
        <div className="bon-screen">
          <AnimatePresence mode="wait">
            <motion.div key={i} className="bon-msg" initial={still ? { opacity: 0 } : { opacity: 0, y: 24, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}>
              {m.text}
              {pick !== null && <Stamp text={m.bot ? 'BOT 🤖' : 'PERSON 🧑'} tone={right ? 'good' : 'bad'} />}
            </motion.div>
          </AnimatePresence>
          {pick !== null && (
            <div className="bon-clues" aria-label="Clues">
              {m.clues.map((c, k) => (
                <motion.span key={c} className="chip" initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .15 + k * .12 }}>🔎 {c}</motion.span>
              ))}
            </div>
          )}
        </div>
      </div>

      {pick === null ? (
        <div className="play-choices">
          <button ref={firstBtn} className="btn big play-choice bg-pink" onClick={() => choose(false)}>🧑 A person</button>
          <button className="btn big play-choice bg-sky" onClick={() => choose(true)}>🤖 A chatbot</button>
        </div>
      ) : (
        <motion.div className={`play-feedback ${right ? 'good' : 'bad'}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
          <div className="play-fb-cast">{m.bot ? <Bolt size={74} mood={right ? 'oops' : 'happy'} /> : <Brainy size={74} mood="happy" />}</div>
          <div className="play-fb-text">
            <b className="play-fb-title">{right ? (m.bot ? 'You spotted the bot!' : 'Yes, a real person!') : (m.bot ? 'Tricked you! That was a bot.' : 'Nope, a real kid wrote that.')}</b>
            <p>{m.why}</p>
            <button ref={nextBtn} className="btn" onClick={next}>{i + 1 >= msgs.length ? 'See my score' : 'Next message'} ▶</button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
