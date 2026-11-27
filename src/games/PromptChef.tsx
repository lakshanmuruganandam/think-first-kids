import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion'
import { Bolt, Cite } from '../core'
import { Brainy, Ollie } from '../characters'
import { playSfx } from '../sfx'
import { Confetti, EndScreen, Intro, Stamp, Track, shuffle, useFocusOn, useModalTop, type GameProps } from './kit'
import './PromptChef.css'

/* GAME 6: PROMPT CHEF
   Chef Bolt cooks whatever question you put in his pot.
   Pick (tap) or drag ingredient cards into the pot, then cook.
   Clear questions cook helpful answers. Vague ones cook silly spaghetti.
   Then do the taste test: what do you do with the answer?
   Score per order: good ingredients (0 to 3) + 1 for a wise taste test. 3 orders = 12. */

type Ing = { id: string; icon: string; text: string; good: boolean; note: string }
type Order = {
  id: string; icon: string; want: string
  ings: Ing[]
  dish: { great: string; ok: string; silly: string }
  taste: { good: string; bad: string; yes: string; no: string }
}

const ORDERS: Order[] = [
  {
    id: 'frac', icon: '🍕', want: 'You are stuck on fractions homework and want to understand it.',
    ings: [
      { id: 'f1', icon: '🍕', text: 'About fractions', good: true, note: 'Say WHAT you want. Bolt cannot guess.' },
      { id: 'f2', icon: '🧒', text: 'Explain like I am 10', good: true, note: 'Say HOW to explain it, so it makes sense to you.' },
      { id: 'f3', icon: '💡', text: 'Give me a hint, not the answer', good: true, note: 'A hint keeps your brain doing the work.' },
      { id: 'f4', icon: '📝', text: 'Just do my homework', good: false, note: 'If Bolt does it, your brain learns nothing.' },
      { id: 'f5', icon: '🏫', text: 'My full name and school', good: false, note: 'Never put your name or school in a chat.' },
      { id: 'f6', icon: '🌀', text: 'Tell me stuff', good: false, note: '“Stuff” is too vague. Bolt gets confused.' },
    ],
    dish: {
      great: 'Picture a pizza cut into 4 equal slices. One slice is one quarter! Your turn: how many slices make one half?',
      ok: 'Fractions are parts of a whole thing. Like slices of a pizza.',
      silly: 'Fractions? Fractions are tiny fish that live in maths books! Blub blub.',
    },
    taste: { good: '✏️ Try the next sum myself, then check', bad: '📋 Copy it straight into my book', yes: 'Boss move! You used the hint and did the thinking yourself.', no: 'Copying skips the learning. Use the hint, then try it yourself.' },
  },
  {
    id: 'sky', icon: '🌈', want: 'You want to know why the sky is blue.',
    ings: [
      { id: 's1', icon: '🌈', text: 'Why is the sky blue?', good: true, note: 'Say WHAT you want to know.' },
      { id: 's2', icon: '🧒', text: 'Use simple words', good: true, note: 'Say HOW to explain it.' },
      { id: 's3', icon: '📗', text: 'Tell me your sources', good: true, note: 'Ask for sources so you can CHECK.' },
      { id: 's4', icon: '🔑', text: 'My password', good: false, note: 'A password never goes in a chat. Ever.' },
      { id: 's5', icon: '🤷', text: 'Sky??', good: false, note: 'One word is too vague. Ask a full question.' },
      { id: 's6', icon: '🙈', text: 'Do not explain, just answer', good: false, note: 'You want to understand, not just hear words.' },
    ],
    dish: {
      great: 'Sunlight has every colour in it. The air spreads the blue light all over the sky most of all, so we see blue. Sources: a science book and a weather website. Check them!',
      ok: 'Sunlight and air make the sky look blue. (No sources, so you will have to dig.)',
      silly: 'The sky is blue because it is feeling sad. Boo hoo!',
    },
    taste: { good: '🔎 Check it in my science book first', bad: '📣 Tell everyone right now', yes: 'Hoo! Ask, then check, then share. That is the wise order.', no: 'Sharing unchecked answers can spread mistakes. Check first!' },
  },
  {
    id: 'story', icon: '🐘', want: 'You wrote the start of a story about a brave elephant. Now you are stuck.',
    ings: [
      { id: 't1', icon: '🐘', text: 'My story is about a brave elephant', good: true, note: 'Say WHAT it is about.' },
      { id: 't2', icon: '💡', text: 'Give me some ideas, I will pick', good: true, note: 'Ideas are a great job for a helper. You stay the boss.' },
      { id: 't3', icon: '🔁', text: 'Give feedback on what I wrote', good: true, note: 'You wrote first, so AI can coach you.' },
      { id: 't4', icon: '📝', text: 'Write the whole story for me', good: false, note: 'Then it is not your story any more.' },
      { id: 't5', icon: '🏠', text: 'My home address', good: false, note: 'Your address stays private.' },
      { id: 't6', icon: '🌀', text: 'story pls', good: false, note: 'Too vague. Which story? What help?' },
    ],
    dish: {
      great: 'Great start! Ideas: your elephant saves a lost calf, crosses a flooded river, or makes friends with a tiny mouse. You pick one and write it your way!',
      ok: 'Your elephant could go on an adventure. Maybe.',
      silly: 'Once upon a time there was a sandwich. The end!',
    },
    taste: { good: '🙋 Write it myself, tell my teacher how AI helped', bad: '🤫 Say I wrote every single bit alone', yes: 'Honest and brave! Telling how a tool helped is the fair thing to do.', no: 'Be honest about the help you got. A one line note is enough.' },
  },
]

const POT = 3

export default function PromptChef({ onResult, onReplay, onExit, skipIntro, charge }: GameProps) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>(skipIntro ? 'play' : 'intro')
  const orders = useMemo(() => ORDERS.map(o => ({ ...o, ings: shuffle(o.ings) })), [])
  const [oi, setOi] = useState(0)
  const [pot, setPot] = useState<Ing[]>([])
  const [step, setStep] = useState<'build' | 'cook' | 'serve' | 'tasted'>('build')
  const [taste, setTaste] = useState<boolean | null>(null)
  const [scores, setScores] = useState<number[]>([])
  const [say, setSay] = useState('What shall we cook? Put ingredients in my pot!')
  const [wobble, setWobble] = useState(0)
  const [hot, setHot] = useState(false)
  const potRef = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const order = orders[oi]
  const good = pot.filter(i => i.good).length
  const tier: 'great' | 'ok' | 'silly' = good === 3 ? 'great' : good === 2 ? 'ok' : 'silly'
  const total = scores.reduce((a, b) => a + b, 0) + (step === 'tasted' ? good + (taste ? 1 : 0) : 0)
  const results = orders.map((_, k) => (k < scores.length ? scores[k] >= 3 : null))

  const top = useModalTop<HTMLDivElement>(phase === 'play' ? oi : -1)
  const tasteBtn = useFocusOn<HTMLButtonElement>(step === 'serve' ? oi : -1)
  const nextBtn = useFocusOn<HTMLButtonElement>(step === 'tasted' ? oi : -1)

  const add = (ing: Ing) => {
    if (step !== 'build' || pot.some(p => p.id === ing.id)) return
    if (pot.length >= POT) { setWobble(w => w + 1); setSay('My pot is full! Tap one in the pot to take it out.'); return }
    setPot(p => [...p, ing])
    playSfx('pop')
    setSay(pot.length + 1 >= POT ? 'Pot is full. Ready to cook?' : `Ooh, “${ing.text}”. What else?`)
  }
  const remove = (ing: Ing) => {
    if (step !== 'build') return
    setPot(p => p.filter(x => x.id !== ing.id))
    setSay('Out it goes. Pick another one!')
  }
  const cook = () => {
    if (!pot.length || step !== 'build') return
    setStep('cook'); setSay('Stir, stir, sizzle...')
    window.setTimeout(() => {
      setStep('serve')
      if (good === 3) playSfx('ding')
      setSay(good === 3 ? 'Ta-da! A chef’s special!' : good === 2 ? 'Hmm, it is OK. Something is missing.' : 'Oops. I made spaghetti out of your question!')
    }, still ? 200 : 1300)
  }
  const doTaste = (wise: boolean) => {
    if (step !== 'serve') return
    setTaste(wise); setStep('tasted')
    if (wise) playSfx('ding')
  }
  const next = () => {
    const s = [...scores, good + (taste ? 1 : 0)]
    setScores(s)
    setStep('build')
    if (oi + 1 >= orders.length) { setPhase('end'); return }
    setOi(oi + 1); setPot([]); setTaste(null)
    setSay('New order! What goes in the pot this time?')
  }

  const overPot = (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const r = potRef.current?.getBoundingClientRect()
    if (!r) return false
    let x = info.point.x - window.scrollX, y = info.point.y - window.scrollY
    if ('clientX' in e && typeof e.clientX === 'number') { x = e.clientX; y = e.clientY }
    else if ('changedTouches' in e && e.changedTouches[0]) { x = e.changedTouches[0].clientX; y = e.changedTouches[0].clientY }
    const pad = 28
    return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad
  }

  if (phase === 'intro') return (
    <Intro who="bolt" mood="happy" onStart={() => setPhase('play')}
      say="Welcome to my kitchen! I cook answers from your questions. Give me good ingredients and I make yummy answers. Give me junk and... spaghetti!"
      goal="Cook a clear question, then taste test the answer."
      steps={[
        { icon: '🥕', text: 'Tap or drag 3 ingredients into the pot.' },
        { icon: '🍳', text: 'A tasty question says WHAT, HOW and asks for a hint or sources.' },
        { icon: '👅', text: 'Taste test: choose what to do with the answer.' },
      ]} startLabel="Open the kitchen" />
  )

  if (phase === 'end') return (
    <EndScreen score={total} max={orders.length * 4} who="bolt" charge={charge}
      onResult={onResult} onReplay={onReplay} onExit={onExit}
      reactions={[
        'Lots of spaghetti answers today! Clear questions make better answers. Try again, chef?',
        'Yum! Most of your questions were clear, and you checked my cooking.',
        'Master chef! Clear questions, smart checks. I am a better helper with a boss like you.',
      ]}
      lesson={<>
        <p><b>A tasty question has 3 parts:</b> WHAT you want, HOW to explain it, and a way to CHECK (a hint, or “tell me your sources”). Keep names, passwords and addresses out of the pot.</p>
        <p>Homework is the top reason children use AI: about 60 in 100 children who use it, use it for homework.<Cite id="unicefBrief" n="UNICEF" /> So think first, ask clearly, then check the answer in a book or with a teacher.</p>
      </>} />
  )

  const shelfFull = pot.length >= POT
  return (
    <div className="play-game chef" ref={top}>
      <div className="play-hud-row">
        <Track total={orders.length} at={oi} results={results} />
        <div className="chip chef-pts" aria-live="polite">🍽️ {total} points</div>
      </div>

      <div className="chef-ticket" role="note">
        <span className="chef-ticket-pin" aria-hidden />
        <span className="chef-ticket-n">ORDER {oi + 1}</span>
        <span className="chef-ticket-ico" aria-hidden>{order.icon}</span>
        <span className="chef-ticket-txt">{order.want}</span>
      </div>

      <div className="chef-kitchen">
        <div className="chef-stove">
          <div className="chef-bolt">
            <motion.div animate={still ? {} : step === 'cook' ? { rotate: [0, -6, 6, 0] } : { y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: step === 'cook' ? .35 : 2 }}>
              <span className="chef-hat" aria-hidden><i /><i /><i /></span>
              <Bolt size={92} mood={step === 'serve' || step === 'tasted' ? (tier === 'great' ? 'wow' : tier === 'ok' ? 'think' : 'oops') : step === 'cook' ? 'think' : 'happy'} />
            </motion.div>
            <div className="chef-say-wrap" aria-live="polite">
              <motion.div key={say} className="bubble chef-say"
                initial={still ? { opacity: 0 } : { opacity: 0, scale: .85, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}>{say}</motion.div>
            </div>
          </div>

          <motion.div ref={potRef} key={'pot' + wobble} className={`chef-pot ${hot ? 'hot' : ''} ${step === 'cook' ? 'cooking' : ''}`}
            animate={wobble && !still ? { x: [0, -10, 10, -6, 6, 0] } : {}} transition={{ duration: .4 }}
            aria-label={`Cooking pot with ${pot.length} of ${POT} ingredients`} role="group">
            <div className="chef-steam" aria-hidden><i /><i /><i /></div>
            <div className="chef-pot-in">
              <AnimatePresence>
                {pot.map(p => (
                  <motion.button key={p.id} className="chef-in" onClick={() => remove(p)} disabled={step !== 'build'}
                    initial={still ? { opacity: 0 } : { scale: 0, y: -40, rotate: -20 }} animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                    aria-label={`${p.text}. Tap to take it out of the pot.`}>
                    <span aria-hidden>{p.icon}</span><span className="chef-in-t">{p.text}</span>{step === 'build' && <b aria-hidden>✕</b>}
                  </motion.button>
                ))}
              </AnimatePresence>
              {Array.from({ length: POT - pot.length }, (_, k) => <span key={'e' + k} className="chef-empty" aria-hidden>drop here</span>)}
            </div>
            <div className="chef-pot-body" aria-hidden><span className="chef-pot-handle l" /><span className="chef-pot-handle r" /></div>
            <div className="chef-fire" aria-hidden><i /><i /><i /></div>
          </motion.div>
        </div>

        {step === 'build' || step === 'cook' ? (
          <div className="chef-side">
            <div className="chef-shelf-h">🥕 Ingredients <small>(tap or drag)</small></div>
            <div className="chef-shelf">
              {order.ings.map(ing => {
                const used = pot.some(p => p.id === ing.id)
                return used ? <span key={ing.id} className="chef-card used" aria-hidden><span className="chef-card-ico">{ing.icon}</span></span> : (
                  <IngCard key={ing.id} ing={ing} disabled={step !== 'build'} full={shelfFull}
                    onAdd={() => add(ing)} onHot={setHot} overPot={overPot} />
                )
              })}
            </div>
            <button className={`btn big bg-coral chef-cook ${shelfFull && step === 'build' ? 'ready' : ''}`} onClick={cook} disabled={!pot.length || step !== 'build'}>
              {step === 'cook' ? '🔥 Cooking...' : `🍳 Cook it! (${pot.length}/${POT})`}
            </button>
          </div>
        ) : (
          <div className="chef-side">
            <motion.div className={`chef-dish sticker ${tier}`} initial={still ? { opacity: 0 } : { x: 60, rotate: 6, opacity: 0 }}
              animate={{ x: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
              {tier === 'great' && <div className="chef-confetti"><Confetti n={18} /></div>}
              <div className="chef-plate" aria-hidden>{tier === 'great' ? '🍱' : tier === 'ok' ? '🥪' : '🍝'}</div>
              <span className="chef-dish-name">{tier === 'great' ? 'Chef’s special answer' : tier === 'ok' ? 'So-so answer' : 'Spaghetti answer'}</span>
              <p className="chef-answer">“{order.dish[tier]}”</p>
              <Stamp text={tier === 'great' ? 'YUM! +3' : tier === 'ok' ? `HMM +${good}` : `YUCK +${good}`} tone={tier === 'great' ? 'good' : tier === 'ok' ? 'info' : 'bad'} />
            </motion.div>

            {pot.some(p => !p.good) || good < 3 ? (
              <div className="chef-notes">
                <Ollie size={56} mood="think" />
                <ul>
                  {pot.filter(p => !p.good).map(p => <li key={p.id}><b>{p.icon} {p.text}:</b> {p.note}</li>)}
                  {order.ings.filter(i => i.good && !pot.some(p => p.id === i.id)).map(i => <li key={i.id}><b>Missing {i.icon} “{i.text}”.</b> {i.note}</li>)}
                </ul>
              </div>
            ) : null}

            {step === 'serve' ? (
              <div className="chef-taste">
                <h3>👅 Taste test! What do you do with this answer?</h3>
                <div className="chef-taste-btns">
                  {(oi % 2 ? [true, false] : [false, true]).map((w, k) => (
                    <button key={String(w)} ref={k === 0 ? tasteBtn : undefined} className={`btn chef-taste-btn ${w ? 'bg-mint' : 'bg-sun'}`} onClick={() => doTaste(w)}>
                      {w ? order.taste.good : order.taste.bad}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <motion.div className={`play-feedback ${taste ? 'good' : 'bad'}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
                <div className="play-fb-cast">{taste ? <Brainy size={72} mood="wow" /> : <Ollie size={72} mood="think" />}</div>
                <div className="play-fb-text">
                  <b className="play-fb-title">{taste ? 'Taste test passed! +1' : 'Hmm, not quite.'}</b>
                  <p>{taste ? order.taste.yes : order.taste.no}</p>
                  <button ref={nextBtn} className="btn" onClick={next}>{oi + 1 >= orders.length ? 'See my score' : 'Next order'} ▶</button>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function IngCard({ ing, disabled, full, onAdd, onHot, overPot }: {
  ing: Ing; disabled: boolean; full: boolean; onAdd: () => void; onHot: (h: boolean) => void
  overPot: (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => boolean
}) {
  const dragged = useRef(false)
  const still = useReducedMotion()
  return (
    <motion.button className={`chef-card ${full ? 'full' : ''}`} disabled={disabled}
      drag={!disabled} dragSnapToOrigin dragElastic={1} dragMomentum={false}
      whileDrag={{ scale: 1.1, rotate: -4, zIndex: 20, boxShadow: '8px 8px 0 #1d1b3a' }}
      whileHover={still || disabled ? {} : { y: -3, rotate: -1.5 }} whileTap={{ scale: .96 }}
      onDragStart={() => { dragged.current = true }}
      onDrag={(e, info) => onHot(overPot(e, info))}
      onDragEnd={(e, info) => {
        onHot(false)
        if (overPot(e, info)) onAdd()
        window.setTimeout(() => { dragged.current = false }, 80)
      }}
      onClick={() => { if (!dragged.current) onAdd() }}
      aria-label={`Ingredient: ${ing.text}. Add to the pot.`}>
      <span className="chef-card-ico" aria-hidden>{ing.icon}</span>
      <span className="chef-card-t">{ing.text}</span>
    </motion.button>
  )
}
