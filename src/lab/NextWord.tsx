import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useBrain } from '../core'
import { Ollie } from '../characters'
import { Confetti, Stamp } from './LabArt'

/* =========================================================
   EXPERIMENT 3: NEXT-WORD X-RAY
   A tiny built-in word table (pretend numbers made for this game, kid-safe,
   preset starters only). Think first: guess Bolt's top word, then the bars
   appear. Add words one at a time until the sentence ends.
   Charges 'lab:xray' (3) the first time a sentence is finished.
   ========================================================= */
type Opt = [word: string, pct: number, next: string]
const END = '.'

const STARTERS = [
  { id: 'cat', text: 'The cat sat on the', node: 'cat1', emoji: '🐱' },
  { id: 'once', text: 'Once upon a', node: 'once1', emoji: '📖' },
  { id: 'moon', text: 'The moon is made of', node: 'moon1', emoji: '🌙' },
  { id: 'eat', text: 'I like to eat', node: 'eat1', emoji: '🥭' },
  { id: 'colour', text: 'My favourite colour is', node: 'col1', emoji: '🎨' },
  { id: 'teeth', text: 'Brush your teeth before', node: 'br1', emoji: '🪥' },
]

const G: Record<string, Opt[]> = {
  cat1: [['mat', 58, 'cat2'], ['sofa', 27, 'cat2'], ['moon', 15, 'cat2']],
  cat2: [['and', 61, 'cat3'], ['all', 24, 'cat4'], ['quietly', 15, END]],
  cat3: [['purred', 52, END], ['slept', 33, END], ['sneezed', 15, END]],
  cat4: [['day', 72, END], ['night', 28, END]],

  once1: [['time', 81, 'once2'], ['hill', 12, 'once2'], ['star', 7, 'once2']],
  once2: [['there', 57, 'once3'], ['a', 43, 'onceAdj']],
  once3: [['lived', 70, 'once3b'], ['was', 30, 'once3b']],
  once3b: [['a', 78, 'onceAdjEnd'], ['one', 22, 'onceAdjEnd']],
  onceAdj: [['little', 44, 'onceNoun'], ['brave', 35, 'onceNoun'], ['sleepy', 21, 'onceNoun']],
  onceNoun: [['dragon', 46, 'onceVerb'], ['girl', 32, 'onceVerb'], ['robot', 22, 'onceVerb']],
  onceVerb: [['sang', 40, END], ['danced', 35, END], ['laughed', 25, END]],
  onceAdjEnd: [['little', 44, 'onceNounEnd'], ['brave', 35, 'onceNounEnd'], ['sleepy', 21, 'onceNounEnd']],
  onceNounEnd: [['dragon', 46, END], ['girl', 32, END], ['robot', 22, END]],

  moon1: [['cheese', 46, END], ['rock', 38, END], ['dust', 16, END]],

  eat1: [['mangoes', 41, 'eat2'], ['rice', 34, 'eat2'], ['dosa', 25, 'eat2']],
  eat2: [['with', 47, 'eat3'], ['every', 33, 'eat4'], [END, 20, END]],
  eat3: [['friends', 52, END], ['family', 36, END], ['chutney', 12, END]],
  eat4: [['day', 70, END], ['morning', 30, END]],

  col1: [['blue', 39, 'col2'], ['red', 33, 'col2'], ['green', 28, 'col2']],
  col2: [['like', 61, 'col3'], [END, 39, END]],
  col3: [['the', 74, 'col4'], ['my', 26, 'col4']],
  col4: [['sky', 44, END], ['sea', 31, END], ['parrot', 25, END]],

  br1: [['bed', 62, END], ['school', 27, END], ['breakfast', 11, END]],
}

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
  return b
}

export default function NextWord() {
  const { charge, earned } = useBrain()
  const reduce = useReducedMotion()
  const [start, setStart] = useState(STARTERS[0])
  const [words, setWords] = useState<string[]>([])
  const [node, setNode] = useState(STARTERS[0].node)
  const [guess, setGuess] = useState<string | null>(null)
  const [score, setScore] = useState({ right: 0, tries: 0 })
  const [fire, setFire] = useState(0)
  const [sentences, setSentences] = useState<string[]>([])

  const finished = node === END
  const opts = useMemo(() => (finished ? [] : G[node] ?? []), [node, finished])
  const order = useMemo(() => shuffle(opts), [opts])
  const top = opts[0]?.[0]
  const revealed = guess !== null
  const sentence = (start.text + ' ' + words.filter(w => w !== END).join(' ')).trim() + (finished ? '.' : '')

  useEffect(() => {
    if (!finished) return
    setSentences(s => (s.includes(sentence) ? s : [sentence, ...s].slice(0, 5)))
    setFire(f => f + 1)
    if (!earned('lab:xray')) charge('lab:xray', 3, 'you saw inside Bolt\'s head!')
  }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps

  const pickStarter = (s: typeof STARTERS[number]) => { setStart(s); setWords([]); setNode(s.node); setGuess(null) }
  const doGuess = (w: string) => {
    if (revealed) return
    setGuess(w)
    setScore(s => ({ right: s.right + (w === top ? 1 : 0), tries: s.tries + 1 }))
  }
  const add = (o: Opt) => { setWords(ws => [...ws, o[0]]); setNode(o[2]); setGuess(null) }
  const roll = () => {
    let r = Math.random() * 100
    for (const o of opts) { r -= o[1]; if (r <= 0) return add(o) }
    add(opts[opts.length - 1])
  }
  const moonCheese = start.id === 'moon' && finished && words[0] === 'cheese'
  const moonAny = start.id === 'moon' && finished

  return (
    <div className="lab-xray">
      <Confetti fire={fire} />
      <div className="lab-starters" role="group" aria-label="Pick how the sentence starts">
        {STARTERS.map(s => (
          <button key={s.id} type="button" className={`lab-starter ${start.id === s.id ? 'on' : ''}`} aria-pressed={start.id === s.id} onClick={() => pickStarter(s)}>
            <span aria-hidden>{s.emoji}</span> “{s.text}…”
          </button>
        ))}
      </div>

      <div className="lab-xray-grid">
        {/* Bolt's see-through head */}
        <div className="lab-xhead" aria-hidden>
          <XrayHead spinning={!revealed && !finished} reduce={!!reduce} />
        </div>

        <div className="lab-xray-main">
          {/* the sentence ticker tape */}
          <div className="lab-tape" aria-live="polite">
            <span className="lab-tape-start">{start.text}</span>
            <AnimatePresence initial={false}>
              {words.filter(w => w !== END).map((w, i) => (
                <motion.span key={i + w} className="lab-tape-word" initial={reduce ? false : { y: -24, opacity: 0, scale: .6 }} animate={{ y: 0, opacity: 1, scale: 1 }}>{w}</motion.span>
              ))}
            </AnimatePresence>
            {finished ? <span className="lab-tape-dot">.</span> : <span className="lab-tape-blank">___</span>}
          </div>

          {!finished && (
            <div className="sticker lab-guess">
              <p className="lab-guess-q">
                {revealed
                  ? (guess === top ? <>🎯 Yes! <b>“{top}”</b> was Bolt's top guess.</> : <>Bolt's top guess was <b>“{top}”</b>. Good try!</>)
                  : <>🤔 <b>Think first:</b> which word will Bolt guess most?</>}
              </p>
              <div className="lab-opts">
                {(revealed ? opts : order).map(o => {
                  const isTop = o[0] === top
                  return (
                    <div key={o[0]} className={`lab-opt ${revealed && isTop ? 'top' : ''} ${guess === o[0] ? 'mine' : ''}`}>
                      <button type="button" className="lab-opt-btn" onClick={() => (revealed ? add(o) : doGuess(o[0]))}
                        aria-label={revealed ? `Add the word ${o[0] === END ? 'full stop' : o[0]}. Bolt gave it ${o[1]} percent.` : `Guess ${o[0] === END ? 'full stop' : o[0]}`}>
                        <span className="lab-opt-word">{o[0] === END ? '. (stop)' : o[0]}{revealed && isTop && ' 👑'}</span>
                        {revealed && <span className="lab-opt-add" aria-hidden>+ add</span>}
                      </button>
                      <span className="lab-bar" aria-hidden>
                        <motion.span className="lab-bar-fill" initial={{ width: 0 }} animate={{ width: revealed ? `${o[1]}%` : '0%' }}
                          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 18 }} />
                        <span className="lab-bar-n">{revealed ? `${o[1]}%` : '?'}</span>
                      </span>
                    </div>
                  )
                })}
              </div>
              {revealed && (
                <div className="lab-xray-actions">
                  <button type="button" className="btn bg-grape lab-mini" onClick={roll}>🎲 Let Bolt roll the dice</button>
                  <span className="lab-small muted">Or tap a word to add it yourself.</span>
                </div>
              )}
            </div>
          )}

          {finished && (
            <div className="sticker bg-lime lab-done">
              <Stamp color="var(--ink)" tilt={-5}>SENTENCE MADE!</Stamp>
              <p className="lab-done-s">“{sentence}”</p>
              <p style={{ margin: '0 0 12px' }}>Bolt built it <b>one guessed word at a time</b>. It did not plan it or check it.</p>
              {moonAny && (
                <div className="lab-owl-tip">
                  <Ollie size={52} mood={moonCheese ? 'oops' : 'happy'} decorative />
                  <p>{moonCheese
                    ? 'Hoo! Bolt picked “cheese” because lots of stories say it. The real Moon is rock and dust. A likely word is not always a TRUE word!'
                    : 'Good! But notice: “cheese” was Bolt’s top guess, because lots of stories say it. Likely is not the same as true!'}</p>
                </div>
              )}
              <div className="lab-xray-actions">
                <button type="button" className="btn bg-sun lab-mini" onClick={() => pickStarter(start)}>↻ Again</button>
                {start.id !== 'moon' && <button type="button" className="btn ghost lab-mini" onClick={() => pickStarter(STARTERS[2])}>🌙 Try the Moon one</button>}
              </div>
            </div>
          )}

          <p className="lab-small muted lab-xray-foot">
            Guesses right: <b>{score.right}</b> of {score.tries}. These numbers are pretend, made for this game. Real AI does the same thing, with a giant table built from huge piles of text.
          </p>
          {sentences.length > 1 && (
            <div className="lab-made">
              <span className="chip">Sentences you made</span>
              <ul>{sentences.map(s => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Bolt's head, see-through: spinning gears and a dice inside. */
function XrayHead({ spinning, reduce }: { spinning: boolean; reduce: boolean }) {
  const spin = spinning && !reduce
  return (
    <svg viewBox="0 0 220 200" width="100%" style={{ maxWidth: 260 }}>
      <defs>
        <pattern id="lab-xgrid" width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M14 0H0V14" fill="none" stroke="#4cc9f0" strokeWidth="1" opacity=".35" />
        </pattern>
      </defs>
      {/* antenna */}
      <path d="M110 30V12" stroke="#8ff0ff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="110" cy="10" r="8" fill="#ffc93c" stroke="#8ff0ff" strokeWidth="3" />
      {/* head */}
      <rect x="20" y="30" width="180" height="150" rx="54" fill="#1d1b3a" />
      <rect x="20" y="30" width="180" height="150" rx="54" fill="url(#lab-xgrid)" />
      <rect x="20" y="30" width="180" height="150" rx="54" fill="none" stroke="#8ff0ff" strokeWidth="5" strokeDasharray="10 6" />
      <rect x="2" y="80" width="18" height="44" rx="9" fill="none" stroke="#8ff0ff" strokeWidth="4" />
      <rect x="200" y="80" width="18" height="44" rx="9" fill="none" stroke="#8ff0ff" strokeWidth="4" />
      {/* gears */}
      <g transform="translate(78 88)">
        <g className={spin ? 'lab-spin' : undefined}>
          <circle r="26" fill="none" stroke="#ffc93c" strokeWidth="9" strokeDasharray="9 7" />
          <circle r="17" fill="#ffc93c" />
          <circle r="7" fill="#1d1b3a" />
        </g>
      </g>
      <g transform="translate(124 70)">
        <g className={spin ? 'lab-spin-r' : undefined}>
          <circle r="17" fill="none" stroke="#ff8fcf" strokeWidth="8" strokeDasharray="7 6" />
          <circle r="10" fill="#ff8fcf" />
          <circle r="4" fill="#1d1b3a" />
        </g>
      </g>
      {/* word dice */}
      <g transform="translate(140 122) rotate(-12)">
        <g className={spin ? 'lab-wobble' : undefined}>
          <rect x="-22" y="-22" width="44" height="44" rx="9" fill="#fff" stroke="#3ddc97" strokeWidth="4" />
          <circle cx="-9" cy="-9" r="4.5" fill="#1d1b3a" /><circle cx="9" cy="9" r="4.5" fill="#1d1b3a" /><circle cx="0" cy="0" r="4.5" fill="#1d1b3a" />
        </g>
      </g>
      {/* word scraps floating */}
      <g fontFamily="Fredoka, system-ui, sans-serif" fontWeight="600" fontSize="13" fill="#8ff0ff">
        <text x="46" y="142">the</text><text x="70" y="160">and</text><text x="100" y="150">a</text><text x="158" y="80" fill="#b8f35a">is</text>
      </g>
      <text x="110" y="196" textAnchor="middle" fontFamily="Fredoka, system-ui, sans-serif" fontWeight="700" fontSize="13" fill="#1d1b3a">X-RAY: BOLT'S WORD GUESSER</text>
    </svg>
  )
}
