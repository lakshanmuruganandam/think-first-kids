import { useMemo, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Ollie } from '../characters'
import { EndScreen, Intro, Stamp, Track, shuffle, useFocusOn, type GameProps } from './kit'

/* GAME 3: REAL OR AI-MADE?
   Pairs of drawn "photos". One has AI glitches: six fingers, melting letters, odd shadows.
   The last round has no clue at all, to teach: check where it came from. */

const INK = '#1d1b3a'
const SK = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
type Glitch = { cx: number; cy: number; rx: number; ry: number }

function Frame({ bg, children }: { bg: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 200 150" className="real-svg" aria-hidden>
      <rect width="200" height="150" fill={bg} />
      {children}
    </svg>
  )
}

/* ---- 1. Waving hand ---- */
function Hand({ fake }: { fake?: boolean }) {
  const n = fake ? 5 : 4
  const w = fake ? 10 : 12.5
  const gap = 2.5
  const total = n * w + (n - 1) * gap
  const x0 = 106 - total / 2
  const hs = fake ? [30, 40, 44, 40, 30] : [32, 42, 40, 30]
  const skin = '#c98a5a'
  return (
    <Frame bg="#bde7f7">
      <circle cx="170" cy="28" r="14" fill="#ffc93c" {...SK} />
      <rect x="76" y="116" width="62" height="44" rx="8" fill="#8b5cf6" {...SK} />
      <rect x="74" y="64" width="66" height="60" rx="22" fill={skin} {...SK} />
      {hs.map((h, k) => (
        <rect key={k} x={x0 + k * (w + gap)} y={70 - h} width={w} height={h + 14} rx={w / 2} fill={skin} {...SK} />
      ))}
      <rect x="77" y="72" width="60" height="40" rx="16" fill={skin} />
      <rect x="54" y="74" width="15" height="40" rx="7.5" fill={skin} {...SK} transform="rotate(-38 70 112)" />
      <path d="M92 96 q14 8 28 0" fill="none" {...SK} strokeWidth={2} opacity=".5" />
    </Frame>
  )
}

/* ---- 2. Bakery sign ---- */
function Bakery({ fake }: { fake?: boolean }) {
  const letters = fake
    ? [{ c: 'B' }, { c: 'A', r: 9 }, { c: 'K' }, { c: 'E', flip: true }, { c: 'R', r: -14, dy: 4 }, { c: 'R' }, { c: 'Y', r: 20 }]
    : [{ c: 'B' }, { c: 'A' }, { c: 'K' }, { c: 'E' }, { c: 'R' }, { c: 'Y' }]
  const step = fake ? 14 : 16
  const x0 = 100 - ((letters.length - 1) * step) / 2
  return (
    <Frame bg="#bde7f7">
      <rect x="30" y="44" width="140" height="110" fill="#ffe3b3" {...SK} />
      {Array.from({ length: 8 }, (_, k) => (
        <rect key={k} x={26 + k * 18.5} y="58" width="18.5" height="18" fill={k % 2 ? '#fff' : '#ff6b6b'} {...SK} strokeWidth={2.5} />
      ))}
      <rect x="86" y="96" width="28" height="54" rx="4" fill="#8b5cf6" {...SK} />
      <rect x="40" y="90" width="34" height="28" rx="4" fill="#e9fbff" {...SK} />
      <rect x="126" y="90" width="34" height="28" rx="4" fill="#e9fbff" {...SK} />
      <rect x="40" y="10" width="120" height="38" rx="8" fill="#fff" {...SK} />
      {letters.map((l, k) => {
        const x = x0 + k * step
        const rot = 'r' in l ? l.r : 0
        const dy = 'dy' in l ? l.dy : 0
        const flip = 'flip' in l && l.flip
        return (
          <text key={k} x={0} y={0} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize="21" fill={INK}
            transform={`translate(${x} ${37 + (dy ?? 0)}) rotate(${rot ?? 0}) scale(${flip ? -1 : 1} 1)`}>{l.c}</text>
        )
      })}
      {fake && (
        <g fill={INK}>
          <path d="M84 38 q2 7 0 12 q-2 3 -3 0 q-1 -5 3 -12z" />
          <path d="M113 40 q2 9 0 14 q-2 3 -3 0 q-1 -6 3 -14z" />
          <path d="M139 36 q1 5 0 8 q-2 2 -2 0z" />
        </g>
      )}
    </Frame>
  )
}

/* ---- 3. Shadows in the park ---- */
function Park({ fake }: { fake?: boolean }) {
  const shade = 'rgba(29,27,58,.35)'
  return (
    <Frame bg="#bde7f7">
      <g stroke={INK} strokeWidth="3" strokeLinecap="round">
        <line x1="28" y1="4" x2="28" y2="0" /><line x1="6" y1="24" x2="2" y2="24" /><line x1="50" y1="24" x2="54" y2="24" /><line x1="44" y1="8" x2="47" y2="5" /><line x1="12" y1="40" x2="9" y2="43" /><line x1="44" y1="40" x2="47" y2="43" />
      </g>
      <circle cx="28" cy="24" r="13" fill="#ffc93c" {...SK} />
      <rect x="0" y="102" width="200" height="50" fill="#9be27a" {...SK} />
      {/* tree shadow: real points away from the sun (right). fake points towards it (left). */}
      <path d={fake ? 'M80 104 L68 104 L22 120 L40 122Z' : 'M68 104 L80 104 L128 120 L110 122Z'} fill={shade} />
      <rect x="68" y="70" width="12" height="35" rx="3" fill="#a0673a" {...SK} />
      <circle cx="74" cy="58" r="24" fill="#3ddc97" {...SK} />
      <path d="M150 104 L157 104 L196 118 L184 120Z" fill={shade} />
      <rect x="150" y="50" width="7" height="55" rx="3" fill="#4a4770" {...SK} />
      <circle cx="153.5" cy="46" r="8" fill="#ffc93c" {...SK} />
    </Frame>
  )
}

/* ---- 4. Wall clock ---- */
function Clock({ fake }: { fake?: boolean }) {
  const nums = fake ? ['1', '2', '3', '3', '5', '7', '6', '8', '9', '11', '13', '12'] : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']
  return (
    <Frame bg="#fff1da">
      <rect x="0" y="124" width="200" height="30" fill="#ffd6ea" {...SK} />
      <circle cx="100" cy="72" r="56" fill="#fff" {...SK} strokeWidth={4} />
      <circle cx="100" cy="72" r="50" fill="none" stroke={INK} strokeWidth="1.5" opacity=".3" />
      {nums.map((t, k) => {
        const a = ((k + 1) * 30 - 90) * Math.PI / 180
        return <text key={k} x={100 + Math.cos(a) * 40} y={72 + Math.sin(a) * 40 + 4.5} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight={700} fontSize="12.5" fill={INK}>{t}</text>
      })}
      <line x1="100" y1="72" x2="100" y2="36" {...SK} strokeWidth={4} />
      <line x1="100" y1="72" x2="124" y2="72" {...SK} strokeWidth={5} />
      {fake && <path d="M100 72 L84 92 L78 88" fill="none" {...SK} strokeWidth={3} stroke="#ff6b6b" />}
      <circle cx="100" cy="72" r="4" fill={INK} />
    </Frame>
  )
}

/* ---- 5. Sleepy cat ---- */
function Cat({ fake }: { fake?: boolean }) {
  const fur = '#ffb35c'
  const tail = (d: string) => (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <path d={d} fill="none" stroke={fur} strokeWidth="7" strokeLinecap="round" />
    </g>
  )
  return (
    <Frame bg="#ffe3ef">
      <rect x="0" y="126" width="200" height="30" fill="#b8f35a" {...SK} />
      {tail('M128 116 q28 -2 26 -38')}
      {fake && tail('M130 120 q30 8 42 -14')}
      <ellipse cx="100" cy="102" rx="34" ry="28" fill={fur} {...SK} />
      <path d="M80 44 L84 22 L98 38Z M120 44 L116 22 L102 38Z" fill={fur} {...SK} />
      <circle cx="100" cy="58" r="24" fill={fur} {...SK} />
      <path d="M88 56 q4 -5 8 0 M104 56 q4 -5 8 0" fill="none" {...SK} />
      <path d="M97 64 h6 l-3 4z" fill="#ff6b6b" {...SK} strokeWidth={2} />
      <path d="M86 66 h-14 M86 70 l-13 4 M114 66 h14 M114 70 l13 4" fill="none" {...SK} strokeWidth={2} />
      <ellipse cx="86" cy="126" rx="10" ry="6" fill={fur} {...SK} />
      <ellipse cx="114" cy="126" rx="10" ry="6" fill={fur} {...SK} />
    </Frame>
  )
}

/* ---- 6. Trick: hills at sunrise, no clue in either ---- */
function Hills({ v }: { v: 0 | 1 }) {
  return (
    <Frame bg="#bde7f7">
      <circle cx={v ? 150 : 46} cy="44" r="16" fill="#ffc93c" {...SK} />
      <path d={v ? 'M20 30 q10 -12 22 -2 q12 -6 18 4 z' : 'M120 26 q10 -12 22 -2 q12 -6 18 4 z'} fill="#fff" {...SK} />
      <path d="M-4 120 L50 58 L92 104 L132 66 L204 120 Z" fill="#3ddc97" {...SK} />
      <path d="M-4 152 V118 Q60 104 100 118 T204 116 V152Z" fill="#9be27a" {...SK} />
      <path d="M88 152 q10 -18 30 -34" fill="none" stroke="#4cc9f0" strokeWidth="9" strokeLinecap="round" />
      {v ? <path d="M60 30 q5 -5 10 0 q5 -5 10 0" fill="none" {...SK} /> : <path d="M150 80 q5 -5 10 0 q5 -5 10 0" fill="none" {...SK} />}
    </Frame>
  )
}

type Round = { title: string; real: ReactNode; fake: ReactNode; glitch?: Glitch; clue: string; trick?: boolean }

const ROUNDS: Round[] = [
  { title: 'A waving hand', real: <Hand />, fake: <Hand fake />, glitch: { cx: 104, cy: 46, rx: 46, ry: 34 }, clue: 'Count the fingers! The AI hand has one finger too many. AI often messes up hands.' },
  { title: 'A bakery sign', real: <Bakery />, fake: <Bakery fake />, glitch: { cx: 100, cy: 32, rx: 66, ry: 26 }, clue: 'Look at the letters: they wobble, melt, and spell BAKERRY. AI is often bad at words in pictures.' },
  { title: 'A sunny park', real: <Park />, fake: <Park fake />, glitch: { cx: 46, cy: 112, rx: 36, ry: 16 }, clue: 'Shadows point away from the Sun. In the AI one, the tree shadow points right at the Sun!' },
  { title: 'A wall clock', real: <Clock />, fake: <Clock fake />, glitch: { cx: 100, cy: 72, rx: 62, ry: 62 }, clue: 'Two 3s, a 13, and a strange third hand. Real clocks go 1 to 12.' },
  { title: 'A sleepy cat', real: <Cat />, fake: <Cat fake />, glitch: { cx: 152, cy: 98, rx: 34, ry: 34 }, clue: 'Two tails! AI sometimes adds extra parts that real animals do not have.' },
]
const TRICK: Round = {
  title: 'Hills at sunrise', real: <Hills v={0} />, fake: <Hills v={1} />, trick: true,
  clue: 'One of these was AI-made, but it has no glitch at all. Nobody could tell just by looking. That is why you check where a picture came from.',
}

type Pick = 'L' | 'R' | 'check'

export default function RealOrAI({ onResult, onReplay, onExit, skipIntro, charge }: GameProps) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'end'>(skipIntro ? 'play' : 'intro')
  const rounds = useMemo(() => [...shuffle(ROUNDS), TRICK].map(r => ({ ...r, fakeLeft: Math.random() < 0.5 })), [])
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<Pick | null>(null)
  const [results, setResults] = useState<(boolean | null)[]>(() => Array(rounds.length).fill(null))
  const still = useReducedMotion()
  const r = rounds[i]
  const fakeSide: Pick = r.fakeLeft ? 'L' : 'R'
  const correct = (p: Pick) => (r.trick ? p === 'check' : p === fakeSide)
  const right = pick !== null && correct(pick)
  const score = results.filter(Boolean).length

  const firstBtn = useFocusOn<HTMLButtonElement>(pick === null ? i : -1)
  const nextBtn = useFocusOn<HTMLButtonElement>(pick)

  const choose = (p: Pick) => {
    if (pick) return
    setPick(p)
    setResults(rs => rs.map((v, k) => (k === i ? correct(p) : v)))
  }
  const next = () => {
    if (i + 1 >= rounds.length) { setPhase('end'); return }
    setI(i + 1); setPick(null)
  }

  if (phase === 'intro') return (
    <Intro who="ollie" mood="think" onStart={() => setPhase('play')}
      say="Hoo! Pretend these drawings are photos. In each pair, one was made by AI. AI pictures sometimes have tiny mistakes."
      goal="Find the AI-made picture by spotting its glitch."
      steps={[
        { icon: '🔍', text: 'Look closely at both pictures.' },
        { icon: '👆', text: 'Tap the one you think AI made.' },
        { icon: '🤔', text: 'No clue? Tap “Can’t tell”. That is allowed!' },
      ]} />
  )

  if (phase === 'end') return (
    <EndScreen score={score} max={rounds.length} who="ollie" charge={charge}
      onResult={onResult} onReplay={onReplay} onExit={onExit}
      reactions={[
        'Those glitches are tricky to spot! Look at fingers, letters and shadows next time.',
        'Sharp eyes! You spotted most of the AI glitches.',
        'Super detective! And you knew when to say “I can’t tell”. Hoo hoo!',
      ]}
      lesson={<>
        <p><b>Clues to look for:</b> extra fingers, melty letters, shadows going the wrong way, things that do not add up.</p>
        <p><b>But some AI pictures look perfect.</b> So ask: Where did this come from? Who posted it first? Can I find it somewhere I trust?</p>
        <p className="play-kind">💛 Fake pictures can hurt real people. Never make or share fake pictures of anyone. If you see one of someone you know, it is never their fault. Tell a grown-up.</p>
      </>} />
  )

  const photo = (side: 'L' | 'R') => {
    const isFake = side === fakeSide
    const art = isFake ? r.fake : r.real
    const label = side === 'L' ? 'A' : 'B'
    const revealed = pick !== null
    return (
      <button ref={side === 'L' ? firstBtn : undefined}
        className={`real-photo tap ${pick === side ? 'picked' : ''} ${revealed ? 'shown' : ''}`}
        onClick={() => choose(side)} disabled={revealed} aria-label={`Photo ${label}: ${r.title}`}>
        <span className="real-pic">
          {art}
          {revealed && isFake && r.glitch && (
            <svg viewBox="0 0 200 150" className="real-glitch" aria-hidden>
              <motion.ellipse cx={r.glitch.cx} cy={r.glitch.cy} rx={r.glitch.rx} ry={r.glitch.ry}
                fill="rgba(255,107,107,.12)" stroke="#ff6b6b" strokeWidth="4" strokeDasharray="10 7"
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                initial={still ? false : { scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }} />
            </svg>
          )}
          {revealed && (r.trick
            ? <Stamp text={isFake ? 'AI-MADE' : 'REAL'} tone="info" />
            : <Stamp text={isFake ? 'AI-MADE' : 'REAL'} tone={isFake ? 'bad' : 'good'} />)}
        </span>
        <span className="real-cap">Photo {label}{pick === side ? ' · your pick' : ''}</span>
      </button>
    )
  }

  return (
    <div className="play-game real">
      <div className="play-hud-row">
        <Track total={rounds.length} at={i} results={results} />
        <div className="chip">🖼️ {r.title}</div>
      </div>
      <h3 className="real-q">{r.trick ? 'Last one! Which picture is AI-made?' : 'Which picture did AI make?'}</h3>
      <div className="real-pair">
        {photo('L')}
        {photo('R')}
      </div>
      {pick === null ? (
        <div className="play-choices">
          <button className="btn play-choice ghost" onClick={() => choose('check')}>🔍 Can’t tell. I would check where it came from.</button>
        </div>
      ) : (
        <motion.div className={`play-feedback ${right ? 'good' : 'bad'}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
          <div className="play-fb-cast"><Ollie size={78} mood={right ? 'happy' : 'think'} /></div>
          <div className="play-fb-text">
            <b className="play-fb-title">{r.trick
              ? (right ? 'Smartest answer! You cannot always tell.' : 'You guessed, but there was no clue to find.')
              : right ? 'You found the glitch!' : pick === 'check' ? 'Checking is smart! But this one has a clue. Look!' : 'Not quite. Look at the circle.'}</b>
            <p>{r.clue}</p>
            <button ref={nextBtn} className="btn" onClick={next}>{i + 1 >= rounds.length ? 'See my score' : 'Next pair'} ▶</button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
