import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { animate, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion'
import { Bolt } from '../core'
import { Ollie } from '../characters'
import { playSfx } from '../sfx'
import { EndScreen, Intro, Stamp, Track, shuffle, useFocusOn, useModalTop, type GameProps } from './kit'
import './OlliesLantern.css'

/* GAME 7: OLLIE'S LANTERN
   Night falls on Bolt's answer. Each claim hides in the dark with its "source".
   Drag Ollie's lantern (or tap a claim) to light it up, then judge the source:
   a real source you could open and check, or "check it" (no real source).
   3 nights x 4 claims = 12 points. */

type Claim = { text: string; icon: string; src: string; good: boolean; why: string }
type Night = { ask: string; claims: Claim[] }

const NIGHTS: Night[] = [
  { ask: 'Tell me about the Moon.', claims: [
    { text: 'The Moon goes around the Earth.', icon: '📗', src: 'Your school science book', good: true, why: 'A book is a real source. You can open it and check.' },
    { text: 'The Moon is slowly moving away from Earth.', icon: '🤷', src: 'No source given', good: false, why: 'This one is actually true! But with no source, you check it before you trust it.' },
    { text: 'The Moon is made of cheese.', icon: '😎', src: '“Trust me!”', good: false, why: '“Trust me” is not a source. (And the Moon is rock, not cheese!)' },
    { text: 'There is no air to breathe on the Moon.', icon: '🏛️', src: 'A space museum website', good: true, why: 'A museum website is a real place you can visit and check.' },
  ] },
  { ask: 'Tell me about tigers.', claims: [
    { text: 'Tigers have stripes.', icon: '📚', src: 'An animal encyclopedia', good: true, why: 'An encyclopedia is a real source you can look up.' },
    { text: 'No two tigers have the same stripes.', icon: '🙈', src: '“Everybody knows it”', good: false, why: 'It is true! But “everybody knows” is not a source. Check it.' },
    { text: 'Tigers love to eat ice cream.', icon: '🤖', src: '“I am a robot, so I am always right”', good: false, why: 'Robots are not always right. That is not a source.' },
    { text: 'The tiger is the national animal of India.', icon: '🌐', src: 'A government website', good: true, why: 'A government website is a real source you can visit.' },
  ] },
  { ask: 'Tell me about rain.', claims: [
    { text: 'Rain falls from clouds.', icon: '📗', src: 'Your school science book', good: true, why: 'Open the book and check. That is a real source.' },
    { text: 'Clouds are made of tiny drops of water.', icon: '🌦️', src: 'A weather office website', good: true, why: 'A weather office knows about clouds. You can visit it and check.' },
    { text: 'Frogs make it rain by singing.', icon: '👂', src: '“My friend’s cousin said so”', good: false, why: 'A rumour is not a source. Check it! (Frogs do sing in the rain, but they do not make it.)' },
    { text: 'Rain only falls on Tuesdays.', icon: '🤷', src: 'No source given', good: false, why: 'No source, and it sounds silly. Check it, then laugh!' },
  ] },
]

const LAMP = 76 // lamp handle size
const R = 120 // beam radius

export default function OlliesLantern({ onResult, onReplay, onExit, skipIntro, charge }: GameProps) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>(skipIntro ? 'play' : 'intro')
  const nights = useMemo(() => NIGHTS.map(n => ({ ...n, claims: shuffle(n.claims) })), [])
  const [ni, setNi] = useState(0)
  const [seen, setSeen] = useState<boolean[]>([false, false, false, false])
  const [picks, setPicks] = useState<(boolean | null)[]>([null, null, null, null])
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(12).fill(null))
  const [say, setSay] = useState('It is dark! Move my lantern to find what Bolt says, and where he got it.')
  const [mood, setMood] = useState<'happy' | 'think' | 'wow'>('think')
  const night = nights[ni]
  const done = picks.every(p => p !== null)
  const score = results.filter(Boolean).length
  const still = useReducedMotion()
  const top = useModalTop<HTMLDivElement>(phase === 'play' ? ni : -1)
  const nextBtn = useFocusOn<HTMLButtonElement>(done ? ni : -1)

  if (phase === 'intro') return (
    <Intro who="ollie" mood="happy" onStart={() => setPhase('play')}
      say="Hoo! Night has fallen on Bolt’s answers. My lantern shows where each fact came from. A real source is something you can open and check."
      goal="Light up each claim. Real source, or check it?"
      steps={[
        { icon: '🏮', text: 'Drag the lantern, or tap a dark spot.' },
        { icon: '📗', text: 'A book or a trusted website? Tap Real source.' },
        { icon: '🚩', text: '“Trust me” or no source at all? Tap Check it!' },
      ]} startLabel="Light the lantern" />
  )

  if (phase === 'end') return (
    <EndScreen score={score} max={12} who="ollie" charge={charge}
      onResult={onResult} onReplay={onReplay} onExit={onExit}
      reactions={[
        'The dark tricked you a few times. That is OK! Now you know to ask: where did this come from?',
        'Bright work! You found most of the claims that need checking.',
        'Hoo hoo! A perfect source seeker. Nothing hides from your lantern.',
      ]}
      lesson={<>
        <p><b>Ask, Check, Compare.</b> Ask the AI for its sources. Check them in a book, a trusted website or with a teacher. Compare at least two places.</p>
        <p>Some claims with no source were actually true! That is the point: <span className="hl">no source means check it</span>, not “it is false”. And even a real source is a clue, not a promise. Open it and look for yourself.</p>
      </>} />
  )

  const judge = (k: number, real: boolean) => {
    if (picks[k] !== null) return
    const c = night.claims[k]
    const ok = real === c.good
    const np = picks.map((p, j) => (j === k ? real : p))
    setPicks(np)
    setResults(r => r.map((v, j) => (j === ni * 4 + k ? ok : v)))
    if (ok) playSfx('pop')
    setMood(ok ? 'wow' : 'think')
    setSay(ok ? (c.good ? 'Hoo! A real source you can check.' : 'Good flag! That one needs checking.') : (c.good ? 'Hmm, that one is a real source you can open.' : 'Careful! That is not a real source.'))
    if (np.every(p => p !== null)) window.setTimeout(() => { setMood('happy'); setSay(ni + 1 >= nights.length ? 'All claims judged. Let us see your score!' : 'All four judged! Ready for the next night?') }, 1200)
  }
  const next = () => {
    if (ni + 1 >= nights.length) { setPhase('end'); return }
    setNi(ni + 1); setSeen([false, false, false, false]); setPicks([null, null, null, null])
    setMood('think'); setSay('A new night, a new answer. Light it up!')
  }

  return (
    <div className="play-game lant" ref={top}>
      <div className="play-hud-row">
        <Track total={12} at={ni * 4 + picks.filter(p => p !== null).length} results={results} />
        <div className="chip lant-pts" aria-live="polite">🏮 Night {ni + 1} of 3 · {score} pts</div>
      </div>

      <div className="lant-ollie">
        <Ollie size={70} mood={mood} />
        <div className="lant-say-wrap" aria-live="polite">
          <motion.div key={say} className="bubble lant-say"
            initial={still ? { opacity: 0 } : { opacity: 0, x: -10, scale: .9 }} animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}>{say}</motion.div>
        </div>
      </div>

      <Scene key={ni} night={night} seen={seen} picks={picks} still={!!still}
        onSeen={k => setSeen(s => (s[k] ? s : s.map((v, j) => (j === k ? true : v))))} onJudge={judge} />

      {done && (
        <motion.div className="lant-next" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <span className="chip">{picks.filter((p, k) => p === night.claims[k].good).length} of 4 right this night</span>
          <button ref={nextBtn} className="btn big bg-sun" onClick={next}>{ni + 1 >= nights.length ? 'See my score' : '🌙 Next night'} ▶</button>
        </motion.div>
      )}
    </div>
  )
}

function Scene({ night, seen, picks, still, onSeen, onJudge }: {
  night: Night; seen: boolean[]; picks: (boolean | null)[]; still: boolean
  onSeen: (k: number) => void; onJudge: (k: number, real: boolean) => void
}) {
  const scene = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const cx = useTransform(x, v => v + LAMP / 2)
  const cy = useTransform(y, v => v + LAMP / 2)
  const dark = useMotionTemplate`radial-gradient(circle at ${cx}px ${cy}px, rgba(255, 214, 120, .18) 0px, rgba(255, 214, 120, .06) ${R * 0.7}px, rgba(14, 12, 36, .9) ${R}px)`
  const seenRef = useRef(seen)
  seenRef.current = seen

  const armed = useRef(false) // nothing lights up until the child moves the lantern
  const check = () => {
    const s = scene.current
    if (!s || !armed.current) return
    const sr = s.getBoundingClientRect()
    const px = cx.get(), py = cy.get()
    cards.current.forEach((el, k) => {
      if (!el || seenRef.current[k]) return
      const r = el.getBoundingClientRect()
      const l = r.left - sr.left, t = r.top - sr.top
      const dx = Math.max(l - px, 0, px - (l + r.width))
      const dy = Math.max(t - py, 0, py - (t + r.height))
      if (Math.hypot(dx, dy) < R * 0.45) { onSeen(k); playSfx('pop') }
    })
  }
  useMotionValueEvent(cx, 'change', check)
  useMotionValueEvent(cy, 'change', check)

  // the lamp waits in the sky, top right, until the child moves it
  useEffect(() => {
    const s = scene.current
    if (!s) return
    x.set(s.clientWidth - LAMP - 2)
    y.set(4)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const shineOn = (k: number) => {
    const s = scene.current, el = cards.current[k]
    if (!s || !el) return
    armed.current = true
    const sr = s.getBoundingClientRect(), r = el.getBoundingClientRect()
    const tx = r.left - sr.left + r.width / 2 - LAMP / 2
    const ty = r.top - sr.top + r.height / 2 - LAMP / 2
    if (still) { x.set(tx); y.set(ty); onSeen(k); return }
    animate(x, tx, { type: 'spring', stiffness: 220, damping: 24 })
    animate(y, ty, { type: 'spring', stiffness: 220, damping: 24 }).then(() => onSeen(k))
  }

  const follow = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse' || !scene.current) return
    armed.current = true
    const sr = scene.current.getBoundingClientRect()
    x.set(Math.max(0, Math.min(sr.width - LAMP, e.clientX - sr.left - LAMP / 2)))
    y.set(Math.max(0, Math.min(sr.height - LAMP, e.clientY - sr.top - LAMP / 2)))
  }

  return (
    <div className="lant-scene" ref={scene} onPointerMove={follow}>
      <div className="lant-stars" aria-hidden />
      <div className="lant-moon" aria-hidden />
      <div className="lant-ask">
        <Bolt size={58} mood={picks.some((p, k) => p === false && !night.claims[k].good) ? 'oops' : 'happy'} />
        <div className="bubble lant-ask-b"><small>You asked Bolt:</small> {night.ask}</div>
      </div>
      <div className="lant-claims">
        {night.claims.map((c, k) => {
          const lit = seen[k]
          const p = picks[k]
          const ok = p !== null && p === c.good
          return (
            <motion.div key={c.text} ref={el => { cards.current[k] = el }} className={`lant-claim ${lit ? 'lit' : ''} ${p !== null ? (ok ? 'ok' : 'no') : ''}`}
              animate={lit && !still ? { scale: [0.96, 1.03, 1] } : {}} transition={{ duration: .35 }}>
              {!lit ? (
                <button className="lant-dark-btn" onClick={() => shineOn(k)} aria-label={`Claim ${k + 1} is in the dark. Shine the lantern on it.`}>
                  <span aria-hidden>❓</span>
                </button>
              ) : (
                <>
                  <p className="lant-claim-t">“{c.text}”</p>
                  <div className="lant-src"><span aria-hidden>{c.icon}</span><span><small>Source:</small> {c.src}</span></div>
                  {p === null ? (
                    <div className="lant-judge">
                      <button className="btn bg-mint" onClick={() => onJudge(k, true)}>📗 Real source</button>
                      <button className="btn bg-coral" onClick={() => onJudge(k, false)}>🚩 Check it!</button>
                    </div>
                  ) : (
                    <>
                      <Stamp text={ok ? (c.good ? 'REAL SOURCE ✓' : 'FLAGGED! ✓') : 'OOPS'} tone={ok ? 'good' : 'bad'} />
                      <p className="lant-why">{c.why}</p>
                    </>
                  )}
                </>
              )}
            </motion.div>
          )
        })}
      </div>
      <motion.div className="lant-dark" style={{ background: dark }} aria-hidden />
      <motion.div className="lant-lamp" style={{ x, y, width: LAMP, height: LAMP }}
        drag dragConstraints={scene} dragMomentum={false} dragElastic={0} onDragStart={() => { armed.current = true }}
        whileDrag={{ scale: 1.12 }} aria-hidden>
        <span className="lant-lamp-glow" />
        <span className="lant-lamp-body">🏮</span>
      </motion.div>
    </div>
  )
}
