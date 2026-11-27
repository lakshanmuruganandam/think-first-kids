import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Bolt, Cite } from '../core'
import { Ollie } from '../characters'
import { EndScreen, Intro, Stamp, Track, shuffle, useFocusOn, type GameProps } from './kit'

/* GAME 1: CATCH THE BOT
   Bolt fires off facts. Some are confident "hallucinations". Catch them! */
type Fact = { say: string; ok: boolean; why: string }

const TRUE_FACTS: Fact[] = [
  { say: 'There are 7 days in a week.', ok: true, why: 'Monday to Sunday: 7 days. Bolt got this one right.' },
  { say: 'Mumbai is in India.', ok: true, why: 'Yes! Mumbai is a big city in India, by the sea.' },
  { say: 'Plants need sunlight to make their food.', ok: true, why: 'True. Leaves use sunlight, water and air to make food.' },
  { say: 'A triangle has 3 sides.', ok: true, why: 'Tri means three. 3 sides, 3 corners. Correct!' },
  { say: 'Water turns into ice when it gets very cold.', ok: true, why: 'True. Very cold water freezes into ice.' },
  { say: 'Cows give us milk.', ok: true, why: 'True! Many families drink cow milk every day.' },
]

const FALSE_FACTS: Fact[] = [
  { say: 'Penguins can fly high in the sky.', ok: false, why: 'Penguins are birds, but they cannot fly. Their wings work like flippers for swimming.' },
  { say: 'The Sun goes around the Earth.', ok: false, why: 'It is the other way round. The Earth goes around the Sun, once every year.' },
  { say: 'Spiders have 6 legs.', ok: false, why: 'Count again! Spiders have 8 legs. Insects like ants have 6.' },
  { say: 'The Moon makes its own light.', ok: false, why: 'The Moon shines because sunlight bounces off it. It has no light of its own.' },
  { say: 'Fish breathe air with lungs, just like us.', ok: false, why: 'Fish use gills to take oxygen out of the water. No lungs needed.' },
  { say: '5 + 5 = 11.', ok: false, why: '5 + 5 = 10. Yes, a chatbot can even slip on easy sums!' },
]

const HYPE = ['I am 100% sure:', 'Fun fact!', 'Easy one:', 'Trust me:', 'Everybody knows:', 'Super fact:', 'Listen up:', 'Here is a good one:']

function makeRound() {
  const hype = shuffle(HYPE)
  return shuffle([...shuffle(TRUE_FACTS).slice(0, 4), ...shuffle(FALSE_FACTS).slice(0, 4)])
    .map((f, i) => ({ ...f, hype: hype[i] }))
}

export default function CatchTheBot({ onResult, onReplay, onExit, skipIntro, charge }: GameProps) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>(skipIntro ? 'play' : 'intro')
  const round = useMemo(makeRound, [])
  const [i, setI] = useState(0)
  const [typing, setTyping] = useState(true)
  const [pick, setPick] = useState<'true' | 'catch' | null>(null)
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(round.length).fill(null))
  const still = useReducedMotion()
  const fact = round[i]
  const right = pick !== null && (pick === 'catch') === !fact.ok
  const score = results.filter(Boolean).length
  const answered = results.slice(0, pick ? i + 1 : i)
  let streak = 0
  for (let k = answered.length - 1; k >= 0 && answered[k]; k--) streak++

  useEffect(() => {
    if (phase !== 'play') return
    setTyping(true)
    const t = window.setTimeout(() => setTyping(false), still ? 150 : 650)
    return () => window.clearTimeout(t)
  }, [i, phase, still])

  const firstBtn = useFocusOn<HTMLButtonElement>(typing ? -1 : i)
  const nextBtn = useFocusOn<HTMLButtonElement>(pick)

  const answer = (p: 'true' | 'catch') => {
    if (pick || typing) return
    setPick(p)
    const ok = (p === 'catch') === !fact.ok
    setResults(r => r.map((v, k) => (k === i ? ok : v)))
  }
  const next = () => {
    if (i + 1 >= round.length) { setPhase('end'); return }
    setPick(null); setI(i + 1)
  }

  if (phase === 'intro') return (
    <Intro who="bolt" mood="happy" onStart={() => setPhase('play')}
      say="I know EVERYTHING! Well... almost. I will say 8 facts, super fast. Some are wrong, but I will sound very sure."
      goal="Catch every fact that Bolt gets wrong."
      steps={[
        { icon: '💬', text: 'Read what Bolt says.' },
        { icon: '✅', text: 'Right? Tap True.' },
        { icon: '🚨', text: 'Wrong? Tap Catch it!' },
      ]} />
  )

  if (phase === 'end') return (
    <EndScreen score={score} max={round.length} who="ollie" charge={charge}
      onResult={onResult} onReplay={onReplay} onExit={onExit}
      reactions={[
        'Bolt fooled you a few times. That is how sneaky sure-sounding answers are. Try again!',
        'Good catching! You did not believe everything just because it sounded sure.',
        'Wow, a perfect fact-checker! Hoo hoo, you would make a great owl.',
      ]}
      lesson={<>
        <p><b>Bolt sounded just as sure when he was wrong.</b> Sounding sure is not the same as being right. When AI says something false like it is true, it is called a <span className="hl">hallucination</span>.</p>
        <p>So check it: a book, a teacher, or a second place you trust. In a big UNICEF survey, about 32 in 100 children worried about AI spreading false information.<Cite id="unicefBrief" n="UNICEF" /></p>
      </>} />
  )

  return (
    <div className="play-game catch">
      <div className="play-hud-row">
        <Track total={round.length} at={i} results={results} />
        <div className="chip play-streak" aria-live="polite">🔥 Streak {streak}</div>
      </div>

      <div className="catch-stage">
        <motion.div className="catch-bolt" key={'b' + i}
          animate={still ? {} : typing ? { rotate: [0, -4, 4, 0] } : { y: [0, -6, 0] }}
          transition={{ repeat: typing ? Infinity : 0, duration: typing ? .35 : .5 }}>
          <Bolt size={120} mood={pick ? (fact.ok ? 'happy' : 'oops') : typing ? 'think' : 'happy'} wave={!typing && !pick} />
        </motion.div>
        <div className="catch-say" aria-live="polite">
          {typing ? (
            <div className="bubble catch-bubble">
              <motion.span animate={{ opacity: [.2, 1, .2] }} transition={{ repeat: Infinity, duration: .7 }} aria-label="Bolt is typing">● ● ●</motion.span>
            </div>
          ) : (
            <motion.div key={'f' + i} className="bubble catch-bubble" initial={still ? { opacity: 0 } : { opacity: 0, scale: .8, x: -20 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: .18 }}>
              <span className="catch-hype">{fact.hype}</span>
              <span className="catch-fact">{fact.say}</span>
              {pick && <Stamp text={right ? (fact.ok ? 'TRUE ✓' : 'CAUGHT!') : (fact.ok ? 'IT WAS TRUE' : 'FOOLED!')} tone={right ? 'good' : 'bad'} />}
            </motion.div>
          )}
        </div>
      </div>

      {!pick ? (
        <div className="play-choices">
          <button ref={firstBtn} className="btn big play-choice bg-mint" disabled={typing} onClick={() => answer('true')}>✅ True</button>
          <button className="btn big play-choice bg-coral" disabled={typing} onClick={() => answer('catch')}>🚨 Catch it!</button>
        </div>
      ) : (
        <motion.div className={`play-feedback ${right ? 'good' : 'bad'}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <div className="play-fb-cast"><Ollie size={78} mood={right ? 'happy' : 'think'} /></div>
          <div className="play-fb-text">
            <b className="play-fb-title">{right ? (fact.ok ? 'Yes, that one is true.' : 'You caught a hallucination!') : (fact.ok ? 'Hmm, that one was actually true.' : 'Bolt fooled you this time.')}</b>
            <p>{fact.why}</p>
            <button ref={nextBtn} className="btn" onClick={next}>{i + 1 >= round.length ? 'See my score' : 'Next fact'} ▶</button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
