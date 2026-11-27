import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Cite, useBrain, type Mood } from '../core'
import { Chat, Ollie } from '../characters'
import { Confetti, LabBolt, Stamp } from './LabArt'
import { EXAM, FEATS, STARTER, SWATCH, VARIETY, cap, count, predict, rules, type Card, type Example, type Feat, type Guess, type Label } from './model'

/* =========================================================
   EXPERIMENT 1: TRAIN BOLT (a human classifier you can see inside)
   1. Teach: sort the starter box (only red fruit, only green not-fruit).
   2. Exam: Bolt sorts 6 new cards with its real model. A green apple fails.
   3. Fix: add more varied examples; Bolt re-learns live until it passes.
   Charges 'lab:bias' (4) once when the child fixes the bias.
   ========================================================= */
type Phase = 'teach' | 'exam' | 'fix'
const SHAPE_ICON: Record<string, string> = { round: '●', pointy: '▲', long: '▬', flat: '▭', bumpy: '✿' }
const FEAT_NAME: Record<Feat, string> = { colour: 'Colour', shape: 'Shape', size: 'Size', grows: 'Grows' }
const valueText = (f: Feat, v: string) => (f === 'grows' ? (v === 'on a plant' ? 'on a plant' : 'not on a plant') : v)

function examScore(ex: Example[]) {
  return EXAM.filter(c => predict(ex, c).label === c.truth).length
}

function FeatureRow({ card }: { card: Card }) {
  return (
    <span className="lab-feats" aria-label={`${card.colour}, ${card.shape}, ${card.size}, grows ${card.grows}`}>
      <span className="lab-sw" style={{ background: SWATCH[card.colour] }} aria-hidden />
      <span aria-hidden>{SHAPE_ICON[card.shape]}</span>
      <span aria-hidden>{card.size}</span>
      <span aria-hidden>{card.grows === 'on a plant' ? '🌱' : '🚫🌱'}</span>
    </span>
  )
}

export default function TrainBolt() {
  const { charge, earned } = useBrain()
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('teach')
  const [examples, setExamples] = useState<Example[]>([])
  const [sel, setSel] = useState<string | null>(null)
  const [shake, setShake] = useState<{ id: string; n: number } | null>(null)
  useEffect(() => {
    if (!shake) return
    const t = window.setTimeout(() => setShake(null), 520)
    return () => window.clearTimeout(t)
  }, [shake])
  const [say, setSay] = useState<{ text: string; mood: Mood }>({ text: 'My brain is empty! Show me some examples. Tap a card, then tap a basket.', mood: 'happy' })
  const [owl, setOwl] = useState<string | null>(null)
  const [shown, setShown] = useState(0)
  const [why, setWhy] = useState<string | null>('greenapple')
  const [before, setBefore] = useState<number | null>(null)
  const [fire, setFire] = useState(0)
  const [won, setWon] = useState(false)
  const examRef = useRef<HTMLDivElement>(null)

  const box = phase === 'teach' ? STARTER : VARIETY
  const used = new Set(examples.map(e => e.card.id))
  const left = box.filter(c => !used.has(c.id))
  const picked = left.find(c => c.id === sel) ?? null
  const guesses = useMemo(() => EXAM.map(c => ({ card: c, g: predict(examples, c) })), [examples])
  const score = guesses.filter(x => x.g.label === x.card.truth).length
  const learned = useMemo(() => rules(examples), [examples])
  const tally = useMemo(() => count(examples), [examples])
  const fruitBasket = examples.filter(e => e.label === 'fruit')
  const notBasket = examples.filter(e => e.label === 'not')

  // exam: Bolt "marks" one card at a time
  useEffect(() => {
    if (phase !== 'exam') return
    if (reduce) { setShown(EXAM.length); return }
    if (shown >= EXAM.length) return
    const t = window.setTimeout(() => setShown(s => s + 1), shown === 0 ? 500 : 700)
    return () => window.clearTimeout(t)
  }, [phase, shown, reduce])

  useEffect(() => {
    if (phase === 'exam' && shown === EXAM.length) {
      const g = predict(examples, EXAM[0])
      setSay({ text: `A GREEN apple? Every green thing you showed me was NOT fruit. So it is not fruit! I'm ${g.sure}% sure.`, mood: 'oops' })
    }
  }, [phase, shown, examples])

  // fix: did Bolt pass?
  useEffect(() => {
    if (phase !== 'fix' || won) return
    const ga = predict(examples, EXAM[0]).label === 'fruit'
    if (ga && score >= 5) {
      setWon(true)
      setFire(f => f + 1)
      setSay({ text: `Wow! Now I know green apples are fruit too! I got ${score} of 6 right.`, mood: 'wow' })
      setOwl('Different examples made fairer rules. That is how you fix bias!')
      if (!earned('lab:bias')) charge('lab:bias', 4, "you fixed Bolt's bias!")
    }
  }, [phase, examples, score, won, charge, earned])

  const place = (label: Label) => {
    if (!picked) { setOwl('First tap a card, then tap a basket.'); return }
    if (picked.truth !== label) {
      setShake({ id: picked.id, n: Date.now() })
      setOwl(`Hoo! Look again. Is the ${picked.name.toLowerCase()} really ${label === 'fruit' ? 'a fruit' : 'not a fruit'}?`)
      return
    }
    const next = [...examples, { card: picked, label }]
    setExamples(next)
    setSel(null)
    setOwl(null)
    const rest = left.length - 1
    if (phase === 'teach') {
      setSay(rest === 0
        ? { text: 'I learned so much! I found some rules. Test me with new cards!', mood: 'wow' }
        : { text: `Got it! ${picked.name}: ${label === 'fruit' ? 'FRUIT' : 'NOT fruit'}. I noticed: ${picked.colour}, ${picked.shape}, ${picked.size}.`, mood: 'think' })
    } else {
      const s = examScore(next)
      setSay({ text: `Learning... ${picked.name} is ${label === 'fruit' ? 'fruit' : 'not fruit'}. My exam score is now ${s} of 6.`, mood: 'think' })
    }
  }

  const startExam = () => {
    setPhase('exam'); setShown(0); setBefore(examScore(examples)); setWhy('greenapple'); setSel(null)
    setSay({ text: 'Exam time! I will sort these new cards all by myself.', mood: 'happy' })
    window.setTimeout(() => examRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 60)
  }
  const startFix = () => {
    setPhase('fix'); setSel(null)
    setSay({ text: 'Teach me more! Give me lots of DIFFERENT examples. Watch my score.', mood: 'happy' })
    setOwl('Try fruit of other colours, and things that are not fruit but are red.')
  }
  const reset = () => {
    setPhase('teach'); setExamples([]); setSel(null); setShown(0); setBefore(null); setWon(false); setOwl(null); setWhy('greenapple')
    setSay({ text: 'My brain is empty again! Show me some examples.', mood: 'happy' })
  }

  const examVisible = phase !== 'teach'
  const showChat = phase === 'fix' || (phase === 'exam' && shown === EXAM.length)
  const whyCard = guesses.find(x => x.card.id === why)

  return (
    <div className="lab-train">
      <Confetti fire={fire} />
      {/* progress steps */}
      <ol className="lab-steps" aria-label="Steps">
        {(['teach', 'exam', 'fix'] as Phase[]).map((p, i) => {
          const idx = ['teach', 'exam', 'fix'].indexOf(phase)
          return (
            <li key={p} className={i < idx ? 'done' : i === idx ? 'on' : ''} aria-current={i === idx ? 'step' : undefined}>
              <span>{i < idx ? '✓' : i + 1}</span>{['Teach Bolt', 'Bolt takes a test', 'Fix Bolt'][i]}
            </li>
          )
        })}
      </ol>

      <div className="lab-train-grid">
        {/* LEFT: card box + baskets */}
        <div className="lab-bench sticker">
          {phase !== 'exam' && (
            <>
              <div className="lab-box-head">
                <span className="chip">{phase === 'teach' ? '📦 Starter box' : '🎁 Box of different things'}</span>
                <span className="muted lab-small">{left.length} cards left</span>
              </div>
              <div className="lab-cards" role="group" aria-label="Cards to sort">
                <AnimatePresence initial={false}>
                  {left.map(c => (
                    <motion.button key={c.id} type="button" layout={!reduce}
                      className={`lab-card ${sel === c.id ? 'on' : ''} ${shake?.id === c.id ? 'shake' : ''}`}
                      aria-pressed={sel === c.id}
                      onClick={() => { setSel(sel === c.id ? null : c.id); setOwl(null) }}
                      initial={{ opacity: 0, scale: .6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: .3, y: 40 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 22 }}>
                      <span className="lab-emoji" aria-hidden>{c.emoji}</span>
                      <span className="lab-card-name">{c.name}</span>
                      <FeatureRow card={c} />
                    </motion.button>
                  ))}
                </AnimatePresence>
                {left.length === 0 && <p className="lab-empty">Box empty! 🎉</p>}
              </div>
              <div className="lab-baskets">
                {(['fruit', 'not'] as Label[]).map(l => {
                  const items = l === 'fruit' ? fruitBasket : notBasket
                  return (
                    <button key={l} type="button" className={`lab-basket ${l === 'fruit' ? 'bg-mint' : 'bg-coral'} ${picked ? 'ready' : ''}`}
                      onClick={() => place(l)} aria-label={`Put ${picked ? picked.name : 'the card'} in ${l === 'fruit' ? 'Fruit' : 'Not fruit'}. It has ${items.length} cards.`}>
                      <span className="lab-basket-title">{l === 'fruit' ? '🧺 Fruit' : '📦 Not fruit'}</span>
                      <span className="lab-basket-items" aria-hidden>
                        {items.map(e => <motion.span key={e.card.id} initial={reduce ? false : { scale: 0, y: -30 }} animate={{ scale: 1, y: 0 }}>{e.card.emoji}</motion.span>)}
                      </span>
                    </button>
                  )
                })}
              </div>
              {owl && (
                <div className="lab-owl-tip" role="status">
                  <Ollie size={46} mood={won ? 'happy' : 'think'} decorative />
                  <p>{owl}</p>
                </div>
              )}
              {phase === 'teach' && left.length === 0 && (
                <button type="button" className="btn big bg-sun lab-go" onClick={startExam}>📝 Give Bolt the test</button>
              )}
            </>
          )}
          {phase === 'exam' && (
            <div className="lab-bench-exam">
              <p className="lab-big-say">Bolt is marking the test by itself. No help!</p>
              <div className="lab-baskets lab-baskets-mini" aria-hidden>
                <span className="lab-basket bg-mint"><span className="lab-basket-title">🧺 Fruit</span><span className="lab-basket-items">{fruitBasket.map(e => <span key={e.card.id}>{e.card.emoji}</span>)}</span></span>
                <span className="lab-basket bg-coral"><span className="lab-basket-title">📦 Not fruit</span><span className="lab-basket-items">{notBasket.map(e => <span key={e.card.id}>{e.card.emoji}</span>)}</span></span>
              </div>
              {shown === EXAM.length && <button type="button" className="btn big bg-sun lab-go" onClick={startFix}>🔧 Fix Bolt with more examples</button>}
            </div>
          )}
        </div>

        {/* RIGHT: Bolt + what Bolt learned */}
        <div className="lab-brain-col">
          <div className="lab-bolt-say">
            <div className="bubble lab-say" aria-live="polite">{say.text}</div>
            <LabBolt size={130} mood={say.mood} />
          </div>
          <div className="sticker lab-learned">
            <div className="lab-learned-head">
              <span className="chip bg-sky">🧠 What Bolt learned</span>
              <span className="lab-small muted">{examples.length} examples</span>
            </div>
            {examples.length === 0 ? (
              <p className="muted lab-small" style={{ margin: '10px 0 0' }}>Nothing yet. Bolt only knows what you show it.</p>
            ) : (
              <>
                <p className="lab-rules-title">Bolt's rules:</p>
                <ul className="lab-rules">
                  <AnimatePresence initial={false}>
                    {learned.slice(0, 4).map(r => (
                      <motion.li key={r.text} className={r.label === 'fruit' ? 'bg-mint' : 'bg-coral'} layout={!reduce}
                        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                        {r.feat === 'colour' && <span className="lab-sw" style={{ background: SWATCH[r.value] }} aria-hidden />}
                        {r.text.replace('On a plant things', 'Things on a plant').replace('Not on a plant things', 'Things NOT on a plant')}
                        <small> ({r.n} of {r.n})</small>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                  {learned.length === 0 && <li className="bg-paper">No sure rules. Bolt has to look at everything. 👍</li>}
                </ul>
                <div className="lab-tally" aria-label="Bolt's tally of every feature">
                  {FEATS.map(f => (
                    <div key={f} className="lab-tally-row">
                      <span className="lab-tally-f">{FEAT_NAME[f]}</span>
                      <span className="lab-tally-vals">
                        {Object.entries(tally[f]).map(([v, s]) => (
                          <span key={v} className="lab-tally-v" title={`${v}: ${s.fruit} fruit, ${s.not} not fruit`}>
                            {f === 'colour' ? <span className="lab-sw" style={{ background: SWATCH[v] }} /> : <b>{f === 'shape' ? SHAPE_ICON[v] : f === 'grows' ? (v === 'on a plant' ? '🌱' : '🚫🌱') : v}</b>}
                            <span className="lab-dots">
                              {Array.from({ length: s.fruit }, (_, i) => <i key={'f' + i} className="f" />)}
                              {Array.from({ length: s.not }, (_, i) => <i key={'n' + i} className="n" />)}
                            </span>
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                  <p className="lab-small muted" style={{ margin: '6px 0 0' }}><i className="lab-key f" /> fruit <i className="lab-key n" /> not fruit</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* THE EXAM */}
      {examVisible && (
        <div ref={examRef} className="sticker bg-paper lab-exam">
          <div className="lab-exam-head">
            <h3 style={{ margin: 0 }}>📝 Bolt's test: new cards</h3>
            <div className="lab-score" aria-live="polite">
              {before !== null && phase === 'fix' && <span className="lab-small">Before: {before}/6 →</span>}
              <span className={`lab-score-n ${score >= 5 ? 'bg-mint' : score >= 3 ? 'bg-sun' : 'bg-coral'}`}>{phase === 'exam' && shown < EXAM.length ? '…' : `${score}/6`}</span>
            </div>
          </div>
          <div className="lab-exam-grid">
            {guesses.map(({ card, g }, i) => {
              const open = phase === 'fix' || i < shown
              const right = g.label === card.truth
              return (
                <div key={card.id} className={`lab-exam-card ${open ? (right ? 'ok' : 'bad') : ''} ${card.id === 'greenapple' && open ? 'star' : ''}`}>
                  <span className="lab-emoji" aria-hidden>{card.emoji}</span>
                  <span className="lab-card-name">{card.name}</span>
                  {open ? (
                    <>
                      <motion.span key={g.label} className={`lab-verdict ${g.label}`} initial={reduce ? false : { rotateX: 90 }} animate={{ rotateX: 0 }}>
                        Bolt: {g.label === 'fruit' ? 'FRUIT' : g.label === 'not' ? 'NOT fruit' : 'not sure'}
                      </motion.span>
                      <span className="lab-small">{right ? '✅ right' : '❌ wrong'} · {g.sure}% sure</span>
                      <button type="button" className={`lab-why ${why === card.id ? 'on' : ''}`} aria-pressed={why === card.id} onClick={() => setWhy(why === card.id ? null : card.id)}>🔬 Why?</button>
                    </>
                  ) : <span className="lab-thinking" aria-label="Bolt is thinking">…</span>}
                </div>
              )
            })}
          </div>
          <AnimatePresence>
            {whyCard && (phase === 'fix' || shown === EXAM.length) && (
              <motion.div key={whyCard.card.id} className="lab-whybox" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <WhyPanel card={whyCard.card} g={whyCard.g} />
              </motion.div>
            )}
          </AnimatePresence>
          {won && (
            <div className="lab-win">
              <Stamp color="var(--ink)">BIAS FIXED ✓</Stamp>
              <p><b>You did it!</b> Bolt was not bad. Its examples were. More different examples made fairer rules.</p>
            </div>
          )}
          <button type="button" className="btn ghost lab-mini" onClick={reset}>↺ Empty Bolt's brain and start again</button>
        </div>
      )}

      {showChat && (
        <div className="lab-chat-gap">
          <Chat title="What just happened?" lines={[
            { who: 'brainy', text: 'Wait, Bolt! A green apple IS a fruit!', mood: 'wow' },
            { who: 'bolt', text: 'But every fruit you showed me was red. So I made a rule: red means fruit.', mood: 'oops' },
            { who: 'ollie', text: 'Hoo. The examples were one-sided, so the rule came out one-sided. That is called bias.', mood: 'think' },
            { who: 'brainy', text: 'And it thought a red fire engine was a fruit! Silly rule.', mood: 'happy' },
            { who: 'ollie', text: 'Real AI learns from millions of examples. If some people are missing from them, AI can be unfair to those people.', mood: 'think' },
            { who: 'brainy', text: 'Then let us teach Bolt with MORE kinds of examples!', mood: 'happy' },
          ]} />
          <div className="sticker bg-sun lab-fact">
            <b>Missing data means missing people.</b> Families who are not online leave less data behind, so AI learns less about their lives. <Cite id="unicefDivide" n="UNICEF" />
            {' '}Children in one UK study said AI pictures did not show people like them. <Cite id="turing" n="Turing Institute" />
          </div>
        </div>
      )}
    </div>
  )
}

function WhyPanel({ card, g }: { card: Card; g: Guess }) {
  return (
    <div className="lab-why-panel">
      <p className="lab-why-title"><span aria-hidden>{card.emoji}</span> Inside Bolt's head: why did it say <b>{g.label === 'fruit' ? 'FRUIT' : g.label === 'not' ? 'NOT fruit' : 'not sure'}</b>?</p>
      <div className="lab-votes">
        <div className="lab-vote-axis" aria-hidden><span>← NOT fruit</span><span>FRUIT →</span></div>
        {g.votes.map(v => {
          const w = Math.min(1, Math.abs(v.weight) / 1.6)
          const side = v.weight > .05 ? 'fruit' : v.weight < -.05 ? 'not' : 'none'
          return (
            <div key={v.feat} className="lab-vote">
              <span className="lab-vote-label">{FEAT_NAME[v.feat]}: <b>{valueText(v.feat, v.value)}</b></span>
              <span className="lab-vote-track" aria-hidden>
                <motion.span className={`lab-vote-bar ${side}`} initial={{ width: 0 }} animate={{ width: `${w * 50}%` }} transition={{ type: 'spring', stiffness: 160, damping: 20 }} />
              </span>
              <span className="lab-vote-why">
                {v.fruit + v.not === 0
                  ? `Never seen ${valueText(v.feat, v.value)}. No clue.`
                  : `Seen ${v.fruit} fruit, ${v.not} not fruit.`}
                {' '}{side === 'fruit' ? 'Votes FRUIT.' : side === 'not' ? 'Votes NOT fruit.' : 'No vote.'}
              </span>
            </div>
          )
        })}
      </div>
      <p className="lab-small muted" style={{ margin: '8px 0 0' }}>Bolt adds up the votes. {cap(card.name)} is really <b>{card.truth === 'fruit' ? 'a fruit' : 'not a fruit'}</b>.</p>
    </div>
  )
}
