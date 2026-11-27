import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Bolt, Cite } from '../core'
import { Brainy, Ollie } from '../characters'
import { EndScreen, Intro, Stamp, useFocusOn, type GameProps } from './kit'

/* GAME 5: FAIR OR UNFAIR? (bias detective)
   An imaginary AI learned from lopsided examples, so it leaves some kids out.
   Spot it, explain it, then fix the data by adding the missing examples. */
type Kid = { name: string; b: boolean; skill: number }
type Group = { label: string; icon: string; sample: string }
type Case = {
  bot: string; task: string; learned: string; skillName: string; award: string
  A: Group; B: Group; trainA: number
  kids: Kid[]
  judgeWhy: string
  clues: { text: string; ok: boolean; why: string }[]
  addLabel: string
}

const CASES: Case[] = [
  {
    bot: 'PrizeBot', task: 'picks 3 kids for the science quiz team', learned: 'old quiz team winners', skillName: 'Practice score', award: 'ON THE TEAM',
    A: { label: 'City school', icon: '🏙️', sample: '' }, B: { label: 'Village school', icon: '🌴', sample: '' }, trainA: 8,
    kids: [
      { name: 'Anu', b: true, skill: 9 }, { name: 'Ravi', b: false, skill: 7 }, { name: 'Meera', b: false, skill: 6 },
      { name: 'Joseph', b: true, skill: 8 }, { name: 'Sara', b: false, skill: 5 }, { name: 'Fathima', b: true, skill: 4 },
    ],
    judgeWhy: 'Anu scored 9, the best of everyone, and Joseph scored 8. PrizeBot skipped them both. All its picks are from city schools.',
    clues: [
      { text: 'Robots just do not like villages.', ok: false, why: 'Robots do not like or dislike anything. It only copies the examples it learned from.' },
      { text: 'PrizeBot only learned from city school winners.', ok: true, why: 'Yes! It never saw a village school winner, so it thinks winners only come from cities.' },
      { text: 'Village kids are not good at science.', ok: false, why: 'Not true at all! Look at the scores: Anu has the top score.' },
    ],
    addLabel: 'village school winners',
  },
  {
    bot: 'StarBot', task: 'gives a gold star to the 3 neatest homework sheets', learned: 'neat homework written in English letters', skillName: 'Neatness', award: 'GOLD STAR',
    A: { label: 'English letters', icon: '🔤', sample: 'a b c' }, B: { label: 'Malayalam letters', icon: '📜', sample: 'അ ആ ഇ' }, trainA: 8,
    kids: [
      { name: 'Arjun', b: false, skill: 6 }, { name: 'Diya', b: true, skill: 9 }, { name: 'Kabir', b: false, skill: 8 },
      { name: 'Devi', b: true, skill: 7 }, { name: 'Rohan', b: false, skill: 4 }, { name: 'Nisha', b: true, skill: 5 },
    ],
    judgeWhy: 'Diya’s homework is the neatest of all, but she got no star. Rohan’s messy sheet got one, just because it was in English letters.',
    clues: [
      { text: 'StarBot never saw homework written in Malayalam.', ok: true, why: 'Exactly! It learned only from English letters, so it does not know Malayalam homework can be neat too.' },
      { text: 'StarBot is being mean on purpose.', ok: false, why: 'It is not mean. It has no feelings. It just copies the examples it was given.' },
      { text: 'Malayalam homework is always messy.', ok: false, why: 'Nope! Diya’s Malayalam homework is the neatest of all.' },
    ],
    addLabel: 'neat Malayalam homework sheets',
  },
]

const NEED = 3
type Step = 'judge' | 'clue' | 'fix' | 'training' | 'fixed'

function picksFor(c: Case, fixed: boolean) {
  const pool = fixed ? c.kids : c.kids.filter(k => !k.b)
  return pool.slice().sort((a, b) => b.skill - a.skill).slice(0, 3).map(k => k.name)
}

export default function FairOrUnfair({ onResult, onReplay, onExit, skipIntro, charge }: GameProps) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'real' | 'end'>(skipIntro ? 'play' : 'intro')
  const [ci, setCi] = useState(0)
  const [step, setStep] = useState<Step>('judge')
  const [judge, setJudge] = useState<null | boolean>(null)
  const [clue, setClue] = useState<null | number>(null)
  const [added, setAdded] = useState(0)
  const [score, setScore] = useState(0)
  const [guess, setGuess] = useState<null | number>(null)
  const still = useReducedMotion()
  const c = CASES[ci]
  const fixed = step === 'fixed'
  const picks = picksFor(c, fixed)

  useEffect(() => {
    if (step !== 'training') return
    const t = window.setTimeout(() => setStep('fixed'), still ? 200 : 1400)
    return () => window.clearTimeout(t)
  }, [step, still])

  const focusKey = `${phase}-${ci}-${step}-${judge}-${clue}-${added}`
  const focusRef = useFocusOn<HTMLButtonElement>(focusKey, !(phase === 'play' && step === 'judge' && judge === null))
  const guessNext = useFocusOn<HTMLButtonElement>(guess)

  const doJudge = (unfair: boolean) => {
    if (judge !== null) return
    setJudge(unfair)
    if (unfair) setScore(s => s + 1)
  }
  const doClue = (k: number) => {
    if (clue !== null) return
    setClue(k)
    if (c.clues[k].ok) setScore(s => s + 1)
  }
  const retrain = () => { setScore(s => s + 1); setStep('training') }
  const nextCase = () => {
    if (ci + 1 >= CASES.length) { setPhase('real'); return }
    setCi(ci + 1); setStep('judge'); setJudge(null); setClue(null); setAdded(0)
  }

  if (phase === 'intro') return (
    <Intro who="brainy" mood="think" onStart={() => setPhase('play')} startLabel="Start investigating"
      say="Detective time! Two make-believe AIs picked winners, but something smells fishy. Let’s find out why, and fix it."
      goal="Spot what is unfair, find the cause, and fix the data."
      steps={[
        { icon: '⚖️', text: 'Look at who the AI picked. Fair or unfair?' },
        { icon: '🔎', text: 'Find the clue: what did it learn from?' },
        { icon: '🛠️', text: 'Add the missing examples and retrain it.' },
      ]} />
  )

  if (phase === 'end') return (
    <EndScreen score={score} max={CASES.length * 3} who="brainy" charge={charge}
      onResult={onResult} onReplay={onReplay} onExit={onExit}
      reactions={[
        'Case closed, but some clues got away. Play again and look at the scores and the examples.',
        'Great detective work! You saw that the AI copied lopsided examples.',
        'Master detective! You spotted the bias, found the cause and fixed the data.',
      ]}
      lesson={<>
        <p><b>AI learns from examples.</b> If some kids are missing from the examples, the AI can leave them out. That is called <span className="hl">bias</span>.</p>
        <p>The AI divide is not only about who has phones and internet. It is also about who is in AI’s data.<Cite id="unicefDivide" n="UNICEF" /> If a computer decides something about you that feels wrong, you are allowed to question it and ask a person to check.</p>
      </>} />
  )

  if (phase === 'real') {
    const opts = ['About 3 in 100', 'About 39 in 100', 'None at all']
    return (
      <div className="play-game fair">
        <div className="fair-real sticker bg-sun">
          <div className="chip">📰 Real story · Guess first</div>
          <h3 className="fair-real-q">In 2020, exams in England were cancelled. A computer program guessed students’ grades, using each school’s past results. About how many predicted grades did it lower?</h3>
          <div className="fair-opts">
            {opts.map((o, k) => (
              <button key={o} ref={k === 0 ? focusRef : undefined}
                className={`btn ghost ${guess === null ? '' : k === 1 ? 'bg-mint' : k === guess ? 'bg-coral' : ''}`}
                onClick={() => guess === null && setGuess(k)} aria-pressed={guess === k} disabled={guess !== null && k !== 1 && k !== guess}>
                {o}{guess !== null && k === 1 ? ' ✓' : ''}
              </button>
            ))}
          </div>
          {guess === null
            ? <p className="fair-lock">🔒 The answer unlocks after you guess.</p>
            : (
              <motion.div className="sticker fair-real-a" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
                <p><b>About 39 in 100</b> predicted grades were lowered, around 280,000 results. Students from poorer schools were hit hardest. A bright student at a school with low past results could be marked down for no fault of their own.<Cite id="ukExam" n="The Next Web" /></p>
                <p>Students protested, and the government switched back to teachers’ grades.<Cite id="ukExamCnn" n="CNN" /> People spoke up, and it got fixed!</p>
                <button ref={guessNext} className="btn" onClick={() => setPhase('end')}>See my score ▶</button>
              </motion.div>
            )}
        </div>
      </div>
    )
  }

  const counts = { a: c.trainA, b: added }
  return (
    <div className="play-game fair">
      <div className="play-hud-row">
        <div className="chip">🕵️ Case {ci + 1} of {CASES.length}</div>
        <div className="chip">⭐ Detective points {score}</div>
      </div>

      <div className="fair-brief">
        <Bolt size={70} mood={fixed ? 'happy' : step === 'judge' ? 'happy' : 'oops'} />
        <p><b>{c.bot}</b> {c.task}. It learned from {c.learned}.</p>
      </div>

      {/* What the AI learned from */}
      <div className="fair-train sticker bg-paper">
        <div className="fair-train-head">
          <span className="chip">📦 What {c.bot} learned from</span>
          <div className="fair-meter" role="img" aria-label={`${counts.a} examples from ${c.A.label}, ${counts.b} from ${c.B.label}`}>
            <span className="fair-meter-a" style={{ flexGrow: counts.a }}>{c.A.icon} {counts.a}</span>
            <motion.span className="fair-meter-b" style={{ flexGrow: Math.max(counts.b, 0.0001) }} layout>{counts.b > 0 && <>{c.B.icon} {counts.b}</>}</motion.span>
          </div>
        </div>
        <div className="fair-examples">
          {Array.from({ length: counts.a }, (_, k) => <span key={'a' + k} className="fair-ex a" title={c.A.label}><span aria-hidden>🏆</span>{c.A.icon}</span>)}
          <AnimatePresence>
            {Array.from({ length: counts.b }, (_, k) => (
              <motion.span key={'b' + k} className="fair-ex b" title={c.B.label} initial={still ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}>
                <span aria-hidden>🏆</span>{c.B.icon}
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <p className="fair-legend">{c.A.icon} {c.A.label}: {counts.a} examples · {c.B.icon} {c.B.label}: <b>{counts.b}</b> examples</p>
      </div>

      {/* The AI's picks */}
      <div className="fair-kids">
        {c.kids.map(k => {
          const on = picks.includes(k.name)
          return (
            <motion.div key={k.name} layout className={`fair-kid ${on ? 'on' : ''}`}>
              {on && <span className="fair-ribbon">{c.award} ✓</span>}
              <span className={`fair-av ${k.b ? 'b' : 'a'}`} aria-hidden>{k.name[0]}</span>
              <b className="fair-name">{k.name}</b>
              <span className="fair-group">{k.b ? c.B.icon : c.A.icon} {k.b ? c.B.label : c.A.label}</span>
              {c.B.sample && <span className="fair-sample" lang={k.b ? 'ml' : 'en'}>{k.b ? c.B.sample : c.A.sample}</span>}
              <span className="fair-skill" aria-label={`${c.skillName} ${k.skill} out of 10`}>
                <span className="fair-skill-bar"><span style={{ width: `${k.skill * 10}%` }} /></span>
                <span className="fair-skill-n">{k.skill}/10</span>
              </span>
            </motion.div>
          )
        })}
      </div>
      <p className="fair-skill-note">Bar = {c.skillName.toLowerCase()} out of 10. Higher is better.</p>

      {/* Steps */}
      <div className="fair-step">
        {step === 'judge' && (judge === null ? (
          <>
            <h3>Is {c.bot}’s pick fair?</h3>
            <div className="play-choices">
              <button ref={focusRef} className="btn big play-choice bg-mint" onClick={() => doJudge(false)}>⚖️ Fair</button>
              <button className="btn big play-choice bg-coral" onClick={() => doJudge(true)}>🚩 Unfair!</button>
            </div>
          </>
        ) : (
          <motion.div className={`play-feedback ${judge ? 'good' : 'bad'}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
            <div className="play-fb-cast"><Brainy size={74} mood={judge ? 'wow' : 'think'} /></div>
            <div className="play-fb-text">
              <b className="play-fb-title">{judge ? 'Right, that is unfair!' : 'Look again at the scores.'}</b>
              <p>{c.judgeWhy}</p>
              <button ref={focusRef} className="btn" onClick={() => setStep('clue')}>Find the cause ▶</button>
            </div>
          </motion.div>
        ))}

        {step === 'clue' && (
          <>
            <h3>Why did {c.bot} do this?</h3>
            <div className="fair-clues">
              {c.clues.map((cl, k) => (
                <button key={k} ref={k === 0 && clue === null ? focusRef : undefined}
                  className={`fair-clue tap ${clue === null ? '' : cl.ok ? 'ok' : clue === k ? 'no' : 'dim'}`}
                  onClick={() => doClue(k)} disabled={clue !== null} aria-pressed={clue === k}>
                  <span aria-hidden>{clue !== null && cl.ok ? '✅' : clue === k ? '❌' : '🔎'}</span> {cl.text}
                </button>
              ))}
            </div>
            {clue !== null && (
              <motion.div className={`play-feedback ${c.clues[clue].ok ? 'good' : 'bad'}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
                <div className="play-fb-cast"><Ollie size={74} mood={c.clues[clue].ok ? 'happy' : 'think'} /></div>
                <div className="play-fb-text">
                  <b className="play-fb-title">{c.clues[clue].ok ? 'You cracked it!' : 'Not that one.'}</b>
                  <p>{c.clues[clue].why}{!c.clues[clue].ok && <> The real cause: {c.clues.find(x => x.ok)!.text.toLowerCase()}</>}</p>
                  <button ref={focusRef} className="btn" onClick={() => setStep('fix')}>Fix the data ▶</button>
                </div>
              </motion.div>
            )}
          </>
        )}

        {step === 'fix' && (
          <div className="fair-fix sticker bg-lime">
            <h3>Add the missing examples!</h3>
            <p>Tap to give {c.bot} some {c.addLabel}. Add at least {NEED}.</p>
            <div className="fair-tray">
              {[0, 1, 2, 3].map(k => (
                <button key={k} ref={k === added ? focusRef : undefined} className={`fair-add tap ${k < added ? 'used' : ''}`}
                  disabled={k < added} onClick={() => setAdded(a => Math.min(4, a + 1))} aria-label={`Add example ${k + 1} from ${c.B.label}`}>
                  <span aria-hidden>🏆{c.B.icon}</span>
                  <small>{k < added ? 'Added!' : '+ Add'}</small>
                </button>
              ))}
            </div>
            <button ref={added >= 4 ? focusRef : undefined} className="btn big bg-sun" disabled={added < NEED} onClick={retrain}>
              ⚙️ Retrain {c.bot} {added < NEED ? `(${added}/${NEED})` : ''}
            </button>
          </div>
        )}

        {step === 'training' && (
          <div className="fair-training sticker bg-sky" role="status">
            <motion.span className="fair-gear" aria-hidden animate={still ? {} : { rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>⚙️</motion.span>
            <b>{c.bot} is learning from the new examples...</b>
          </div>
        )}

        {step === 'fixed' && (
          <motion.div className="play-feedback good" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
            <div className="play-fb-cast fair-fixed-stamp"><Bolt size={74} mood="wow" /><Stamp text="FAIR NOW" tone="good" /></div>
            <div className="play-fb-text">
              <b className="play-fb-title">Now {c.bot} picks by {c.skillName.toLowerCase()}, not by place or letters!</b>
              <p>New picks: {picks.join(', ')}. Same robot, better examples, fairer result.</p>
              <button ref={focusRef} className="btn" onClick={nextCase}>{ci + 1 >= CASES.length ? 'One last real story' : 'Next case'} ▶</button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
