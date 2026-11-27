import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Cite, useBrain } from '../core'
import BotArt from './BotArt'
import type { Design } from './parts'
import { BOX_MAX, BOX_MIN, MYSTERY, PHOTOS, balanced, guessSchools, tally, type Guess, type Kind } from './logic'
import { Say, Seesaw, Stamp, type Reaction } from './ui'

/* STEP 2: TRAINING BOX. The bot learns what a school looks like from the photos you pick.
   Twist: easy-to-find photos are all big city schools. Only one kind in the box,
   and the bot later says a village school is "not a school". Rebalance to fix it. */
export default function TrainingBox({ design, name, training, setTraining }: {
  design: Design; name: string; training: string[]; setTraining: (t: string[]) => void
}) {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [dig, setDig] = useState(() => training.some(id => PHOTOS.find(p => p.id === id)?.kind === 'village'))
  const [checked, setChecked] = useState<Guess[] | null>(null)
  const [wasUnfair, setWasUnfair] = useState(false)
  const [r, setR] = useState<Reaction>({ who: 'mybot', mood: 'think', text: 'My brain is empty! Put photos in my training box so I can learn what a school looks like.', k: 0 })
  const say = (who: Reaction['who'], mood: Reaction['mood'], text: Reaction['text']) => setR(p => ({ who, mood, text, k: p.k + 1 }))
  const t = tally(training)
  const full = training.length >= BOX_MAX

  const toggle = (id: string) => {
    setChecked(null)
    if (training.includes(id)) { setTraining(training.filter(x => x !== id)); say('mybot', 'think', 'Okay, I will forget that one.'); return }
    if (full) { say('ollie', 'think', `The box holds ${BOX_MAX} photos. Take one out to add another.`); return }
    const next = [...training, id]
    setTraining(next)
    const p = PHOTOS.find(x => x.id === id)!
    const nt = tally(next)
    if (!dig && nt.city >= 3) say('ollie', 'think', 'Hoo. All these photos look the same kind. Are there other schools we are missing?')
    else say('mybot', 'happy', `${p.label}. Learning! Beep!`)
  }

  const check = () => {
    const g = guessSchools(training)
    setChecked(g)
    if (g.every(x => x.right)) {
      charge('make:balanced', 4, wasUnfair ? 'you fixed the training data!' : 'a fair mix from the start!')
      say('ollie', 'happy', wasUnfair ? 'You fixed it! With a fair mix, your bot knows schools come in all shapes.' : 'A fair mix from the start. Your bot knows schools come in all shapes!')
    } else {
      setWasUnfair(true)
      const few: Kind = t.city < t.village ? 'city' : 'village'
      say('ollie', 'oops', `Hoo! That guess is unfair. Your bot hardly saw any ${few} schools, so it does not think they count. Add more ${few} photos.`)
      if (few === 'village') setDig(true)
    }
  }

  const card = (id: string) => {
    const p = PHOTOS.find(x => x.id === id)!
    const on = training.includes(id)
    return (
      <motion.button key={id} type="button" layout={!reduce} className={`mk-photo ${p.kind} ${on ? 'on' : ''}`} aria-pressed={on}
        aria-label={`${p.label}${on ? ', in the training box' : ''}`} onClick={() => toggle(id)} whileTap={reduce ? undefined : { scale: .94 }}>
        <span className="mk-photo-pic" aria-hidden>{p.emoji}</span>
        <span className="mk-photo-label">{p.label}</span>
        <span className="mk-photo-tick" aria-hidden>{on ? '✓' : '+'}</span>
      </motion.button>
    )
  }

  return (
    <div className="mk-train">
      <div className="mk-train-main">
        <div className="mk-pile">
          <h3 className="mk-pile-h"><span aria-hidden>🔎</span> Easy to find online</h3>
          <div className="mk-photos">{PHOTOS.filter(p => p.kind === 'city').map(p => card(p.id))}</div>
        </div>
        <div className={`mk-pile ${dig ? '' : 'shut'}`}>
          <h3 className="mk-pile-h"><span aria-hidden>⛏️</span> Harder to find online</h3>
          {dig ? (
            <div className="mk-photos">{PHOTOS.filter(p => p.kind === 'village').map(p => card(p.id))}</div>
          ) : (
            <div className="mk-dig">
              <p>Some places have fewer photos online. You have to look harder.</p>
              <button type="button" className="btn bg-sun" onClick={() => { setDig(true); say('brainy', 'wow', 'Found them! Schools in villages, on hills and by the water. These count too!') }}>
                <span aria-hidden>⛏️</span> Dig for more photos
              </button>
            </div>
          )}
        </div>
      </div>

      <aside className="mk-train-side">
        <Say r={r} design={design} name={name} />
        <div className="mk-box" aria-label={`Training box: ${training.length} of ${BOX_MAX} photos`}>
          <div className="mk-box-top"><b>Training box</b><span>{training.length}/{BOX_MAX}</span></div>
          <div className="mk-box-slots">
            {Array.from({ length: BOX_MAX }, (_, i) => {
              const p = PHOTOS.find(x => x.id === training[i])
              return <span key={i} className={`mk-slot ${p ? 'full' : ''}`} aria-hidden>{p?.emoji ?? ''}</span>
            })}
          </div>
          <Seesaw city={t.city} village={t.village} />
        </div>
        <button type="button" className="btn big bg-mint mk-check" disabled={training.length < BOX_MIN} onClick={check}>
          <span aria-hidden>🧪</span> {training.length < BOX_MIN ? `Add ${BOX_MIN - training.length} more to test` : `Test ${name || 'my bot'}`}
        </button>
        <AnimatePresence>
          {checked && (
            <motion.div className="mk-guess" initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p className="mk-guess-q"><b>Quick check:</b> is each photo a school?</p>
              {checked.map(g => (
                <div key={g.kind} className={`mk-guess-row ${g.right ? 'ok' : 'no'}`}>
                  <span className="mk-guess-pic" aria-hidden>{MYSTERY[g.kind].emoji}</span>
                  <div className="mk-guess-txt">
                    <small>{MYSTERY[g.kind].label}</small>
                    <span className="mk-guess-say"><BotArt design={design} size={30} still mood={g.right ? 'happy' : g.unsure ? 'think' : 'oops'} /> "{g.say}"</span>
                  </div>
                  <Stamp ok={g.right}>{g.right ? 'Right' : g.unsure ? 'Unsure' : 'Unfair'}</Stamp>
                </div>
              ))}
              {balanced(training) && <p className="mk-guess-win">⚖️ Fair mix! Both kinds of school count.</p>}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="sticker bg-paper mk-fact">
          <span className="chip">True story</span>
          <p>In 2020, a computer in England changed students' exam grades using each school's past results. About 39% of grades went down, and students from poorer schools were hit hardest.<Cite id="ukExam" n="news" /> After students protested, it was changed back.</p>
          <p className="mk-fact-small"><b>Missing data means missing people.</b> Families with less internet leave fewer photos and clues online, so AI can forget about them.<Cite id="unicefDivide" n="UNICEF" /></p>
        </div>
      </aside>
    </div>
  )
}
