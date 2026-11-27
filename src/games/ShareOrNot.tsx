import { useEffect, useMemo, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'framer-motion'
import { Cite } from '../core'
import { Brainy, Ollie } from '../characters'
import { EndScreen, Intro, Stamp, Track, shuffle, useFocusOn, type GameProps } from './kit'

/* GAME 2: SHARE OR NOT?
   Swipe cards of things you might type into a chatbot.
   Left = keep it secret. Right = OK to share. */
type Card = { icon: string; text: string; share: boolean; why: string; color: string }

const CARDS: Card[] = [
  { icon: '🏫', text: 'My full name and my school', share: false, color: 'var(--sky)', why: 'Together they tell a stranger exactly who you are and where to find you. Keep them to yourself.' },
  { icon: '🤳', text: 'A photo of my face', share: false, color: 'var(--pink)', why: 'Photos can be saved, copied and used again. Your face belongs to you.' },
  { icon: '🔑', text: 'My password', share: false, color: 'var(--sun)', why: 'A password is only for you and a grown-up you trust. Never type it into a chat.' },
  { icon: '🦖', text: 'Why did the dinosaurs disappear?', share: true, color: 'var(--lime)', why: 'Great question! Nothing about you is in it. Ask away, then check the answer.' },
  { icon: '🏠', text: 'My home address', share: false, color: 'var(--coral)', why: 'Your address says where you live. Only share it with people you really know.' },
  { icon: '📚', text: 'Help me understand fractions for homework', share: true, color: 'var(--mint)', why: 'OK to ask! But try it yourself first, then use AI to check. Your brain is the boss.' },
  { icon: '🤫', text: 'A secret my friend told me', share: false, color: 'var(--grape)', why: 'It is not your secret to share. Your friend trusted you, not the chatbot.' },
  { icon: '🏏', text: 'My favourite cricket team', share: true, color: 'var(--sky)', why: 'Totally fine! Nobody can find you from your favourite team. Howzat!' },
]

export default function ShareOrNot({ onResult, onReplay, onExit, skipIntro, charge }: GameProps) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>(skipIntro ? 'play' : 'intro')
  const deck = useMemo(() => shuffle(CARDS), [])
  const [i, setI] = useState(0)
  const [fling, setFling] = useState<null | 'left' | 'right'>(null)
  const [choice, setChoice] = useState<null | boolean>(null)
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(deck.length).fill(null))
  const card = deck[i]
  const score = results.filter(Boolean).length
  const right = choice !== null && choice === card.share

  const decide = (dir: 'left' | 'right') => { if (!fling && choice === null) setFling(dir) }
  const landed = () => {
    const share = fling === 'right'
    setChoice(share)
    setResults(r => r.map((v, k) => (k === i ? share === card.share : v)))
  }
  const next = () => {
    if (i + 1 >= deck.length) { setPhase('end'); return }
    setI(i + 1); setChoice(null); setFling(null)
  }

  useEffect(() => {
    if (phase !== 'play' || choice !== null) return
    const on = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); decide('left') }
      if (e.key === 'ArrowRight') { e.preventDefault(); decide('right') }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  const firstBtn = useFocusOn<HTMLButtonElement>(choice === null ? i : -1)
  const nextBtn = useFocusOn<HTMLButtonElement>(choice)

  if (phase === 'intro') return (
    <Intro who="brainy" mood="think" onStart={() => setPhase('play')}
      say="Chatbots can save what you type. So I, the boss, decide what goes in. Help me sort these!"
      goal="Keep your private things private."
      steps={[
        { icon: '👈', text: 'Swipe left (or tap) to keep it secret.' },
        { icon: '👉', text: 'Swipe right if it is OK to share.' },
        { icon: '⌨️', text: 'Keyboard? Use the arrow keys.' },
      ]} />
  )

  if (phase === 'end') return (
    <EndScreen score={score} max={deck.length} who="brainy" charge={charge}
      onResult={onResult} onReplay={onReplay} onExit={onExit}
      reactions={[
        'Some private things slipped out. No worries, now you know. Play again?',
        'Nice guarding! Most of your secrets stayed safe with me.',
        'Perfect privacy boss! Nothing private got past you.',
      ]}
      lesson={<>
        <p><b>Before you type, ask: would I tell this to a stranger?</b> Chatbots can keep what you type. Deleting a message does not always mean it is gone.</p>
        <p>In one survey, about 24 in 100 teens said they had shared personal information with an AI chat friend.<Cite id="commonSense" n="Common Sense" /> Questions about dinosaurs? Fine. Names, faces, passwords and addresses? Keep them yours.</p>
      </>} />
  )

  return (
    <div className="play-game share">
      <div className="play-hud-row">
        <Track total={deck.length} at={i} results={results} />
        <div className="chip">🃏 Card {i + 1} of {deck.length}</div>
      </div>

      <div className="share-table">
        <div className="share-side left" aria-hidden><span>🔒</span>Keep secret</div>
        <div className="share-stack">
          {deck.slice(i + 1, i + 3).reverse().map((c, k, arr) => (
            <div key={c.text} className="share-card ghost" style={{ background: c.color, transform: `translateY(${(arr.length - k) * 10}px) scale(${1 - (arr.length - k) * 0.05}) rotate(${(arr.length - k) % 2 ? 3 : -3}deg)` }} aria-hidden />
          ))}
          {choice === null
            ? <SwipeCard key={i} card={card} fling={fling} onLanded={landed} onSwipe={decide} />
            : (
              <motion.div className="share-card done" style={{ background: card.color }} initial={{ scale: .85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                <span className="share-icon" aria-hidden>{card.icon}</span>
                <span className="share-text">{card.text}</span>
                <Stamp text={card.share ? 'OK TO SHARE' : 'KEEP SECRET'} tone={card.share ? 'good' : 'info'} />
              </motion.div>
            )}
        </div>
        <div className="share-side right" aria-hidden><span>✅</span>OK to share</div>
      </div>

      {choice === null ? (
        <div className="play-choices">
          <button ref={firstBtn} className="btn big play-choice bg-coral" onClick={() => decide('left')} disabled={!!fling}>🔒 Keep secret</button>
          <button className="btn big play-choice bg-mint" onClick={() => decide('right')} disabled={!!fling}>✅ OK to share</button>
        </div>
      ) : (
        <motion.div className={`play-feedback ${right ? 'good' : 'bad'}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
          <div className="play-fb-cast">{right ? <Brainy size={78} mood="happy" /> : <Ollie size={78} mood="think" />}</div>
          <div className="play-fb-text">
            <b className="play-fb-title">{right ? 'Boss move! You got it.' : (card.share ? 'This one is actually OK to share.' : 'Whoa, keep that one secret!')}</b>
            <p>{card.why}</p>
            <button ref={nextBtn} className="btn" onClick={next}>{i + 1 >= deck.length ? 'See my score' : 'Next card'} ▶</button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

function SwipeCard({ card, fling, onLanded, onSwipe }: { card: Card; fling: null | 'left' | 'right'; onLanded: () => void; onSwipe: (d: 'left' | 'right') => void }) {
  const x = useMotionValue(0)
  const still = useReducedMotion()
  const rotate = useTransform(x, [-220, 220], [-16, 16])
  const okOp = useTransform(x, [20, 110], [0, 1])
  const noOp = useTransform(x, [-110, -20], [1, 0])

  useEffect(() => {
    if (!fling) return
    const to = fling === 'right' ? 520 : -520
    const c = animate(x, to, { duration: still ? 0.01 : 0.32, ease: 'easeIn' })
    c.then(onLanded)
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fling])

  const end = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 100 || info.velocity.x > 600) onSwipe('right')
    else if (info.offset.x < -100 || info.velocity.x < -600) onSwipe('left')
  }

  return (
    <motion.div className="share-card top" style={{ x, rotate, background: card.color }}
      drag={fling ? false : 'x'} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.85} onDragEnd={end}
      initial={{ scale: .9, y: 20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }}
      whileDrag={{ scale: 1.04, cursor: 'grabbing' }}
      aria-label={`Card: ${card.text}`} role="group">
      <motion.span className="share-tag ok" style={{ opacity: okOp }} aria-hidden>SHARE ✅</motion.span>
      <motion.span className="share-tag no" style={{ opacity: noOp }} aria-hidden>🔒 SECRET</motion.span>
      <span className="share-ask">Should I type this into a chatbot?</span>
      <span className="share-icon" aria-hidden>{card.icon}</span>
      <span className="share-text">{card.text}</span>
      <span className="share-hint" aria-hidden>👈 swipe 👉</span>
    </motion.div>
  )
}
