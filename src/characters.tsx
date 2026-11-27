import { useEffect, useId, useInsertionEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { Bolt, type Mood } from './core'
import { speak, stopSpeaking, useSpeakingOwner, useVoicePref, useVoiceSupported, type VoiceWho } from './voice'

/* =========================================================
   THE CAST
   Bolt   = the AI helper robot (lives in core.tsx). Friendly, fast, sometimes confidently wrong.
   Brainy = YOUR brain, the boss. Curious, brave, thinks first.
   Ollie  = the fact-checking owl. Calm, asks "how do you know?"
   API (stable, pages depend on it):
     <Brainy size mood talking? crown? cape? still? decorative? />
     <Ollie size mood talking? still? decorative? />
     <Cast who size mood talking? wave? still? decorative? />
     <Chat lines={[{ who, text, mood? }]} title? onDone? />  plays line by line when scrolled into view
     <CharacterSheet />  every character in every mood (for checking the art)
     <SayIt text who? label? size? />  tiny speaker button that reads `text` aloud (hidden if the browser can't speak)
   Read-aloud lives in ./voice.ts (Web Speech API, offline). Each Chat bubble has a speaker button and
   every Chat has a "Play with voices" toggle (a global preference) that reads lines as they appear.
   Shared style: ink #1d1b3a outlines, a darker second tone on the bottom-right of every
   shape, soft white highlights top-left, pink cheek blush, big readable eyes.
   ========================================================= */
export type Who = 'bolt' | 'brainy' | 'ollie'
export type Line = { who: Who; text: string; mood?: Mood }

export const CAST: Record<Who, { name: string; color: string; role: string }> = {
  bolt: { name: 'Bolt', color: 'var(--sky)', role: 'the AI helper' },
  brainy: { name: 'Brainy', color: 'var(--pink)', role: 'your brain, the boss' },
  ollie: { name: 'Ollie', color: 'var(--lime)', role: 'the fact-checking owl' },
}

const MOODS: Mood[] = ['happy', 'think', 'oops', 'wow', 'sad']
const K = '#1d1b3a'

/* ---------- idle life: CSS keyframes injected once ---------- */
const CH_CSS = `
.ch-bob{animation:ch-bob 3.4s ease-in-out infinite}
@keyframes ch-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.ch-breathe{transform-box:fill-box;transform-origin:50% 100%;animation:ch-breathe 3.4s ease-in-out infinite}
@keyframes ch-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.025,.975)}}
.ch-blink{transform-box:fill-box;transform-origin:center;animation:ch-blink 4.8s infinite}
@keyframes ch-blink{0%,91%,97%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}}
.ch-talk{transform-box:fill-box;transform-origin:50% 20%;animation:ch-talk .19s ease-in-out infinite alternate}
@keyframes ch-talk{from{transform:scaleY(.3)}to{transform:scaleY(1.08)}}
.ch-drip{animation:ch-drip 1.6s ease-in-out infinite}
@keyframes ch-drip{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
.ch-twinkle{transform-box:fill-box;transform-origin:center;animation:ch-twinkle 1.3s ease-in-out infinite}
@keyframes ch-twinkle{0%,100%{transform:scale(.8) rotate(0)}50%{transform:scale(1.15) rotate(20deg)}}
.ch-dots{animation:ch-dots 1.8s ease-in-out infinite}
@keyframes ch-dots{0%,100%{opacity:.55;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}
.ch-hop{animation:ch-hop .5s ease-in-out infinite alternate}
@keyframes ch-hop{from{transform:translateY(0)}to{transform:translateY(-4px)}}
.ch-say{--s:40px;position:relative;display:inline-grid;place-items:center;vertical-align:middle;flex:0 0 auto;width:var(--s);height:var(--s);margin:0 6px;padding:0;border:2.5px solid #1d1b3a;border-radius:50%;background:#fff;color:#1d1b3a;box-shadow:2px 2px 0 #1d1b3a;cursor:pointer;line-height:1;transition:transform .12s ease,box-shadow .12s ease,background .12s ease;-webkit-tap-highlight-color:transparent}
.ch-say::after{content:'';position:absolute;inset:-6px;border-radius:50%}
.ch-say:hover{transform:translate(-1px,-1px) rotate(-8deg);box-shadow:3px 3px 0 #1d1b3a;background:#fff1da}
.ch-say:active{transform:translate(2px,2px);box-shadow:0 0 0 #1d1b3a}
.ch-say:focus-visible{outline:4px dashed var(--grape,#8b5cf6);outline-offset:3px}
.ch-say svg{width:60%;height:60%;overflow:visible}
.ch-say.on{background:var(--sun,#ffc93c)}
.ch-say.on::before{content:'';position:absolute;inset:-3px;border-radius:50%;border:3px solid var(--sun,#ffc93c);animation:ch-ring 1s ease-out infinite;pointer-events:none}
@keyframes ch-ring{from{transform:scale(1);opacity:.95}to{transform:scale(1.55);opacity:0}}
.ch-say.on .ch-wave{animation:ch-wave .7s ease-in-out infinite alternate}
.ch-say.on .ch-wave+.ch-wave{animation-delay:.25s}
@keyframes ch-wave{from{opacity:.25}to{opacity:1}}
.ch-vt{min-height:44px;padding:6px 16px;font-size:.9rem}
`
function useCharCss() {
  useInsertionEffect(() => {
    if (typeof document === 'undefined' || document.getElementById('ch-css')) return
    const el = document.createElement('style')
    el.id = 'ch-css'
    el.textContent = CH_CSS
    document.head.appendChild(el)
  }, [])
}

/** common bits every character needs: animation on/off, sizes, unique ids, blink offset */
function useRig(size: number, still?: boolean) {
  useCharCss()
  const reduce = useReducedMotion()
  const anim = !reduce && !still
  const compact = size < 72
  const sw = compact ? 6.5 : 5
  const uid = 'c' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const [delay] = useState(() => `${-(Math.random() * 4).toFixed(2)}s`)
  return { anim, compact, sw, uid, delay, cls: (c: string) => (anim ? c : undefined) }
}

const star = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x + r * .22} ${y - r * .22} ${x + r} ${y}Q${x + r * .22} ${y + r * .22} ${x} ${y + r}Q${x - r * .22} ${y + r * .22} ${x - r} ${y}Q${x - r * .22} ${y - r * .22} ${x} ${y - r}Z`
const drop = (x: number, y: number, s: number) => `M${x} ${y - s * 1.8}Q${x + s * 1.1} ${y - s * .3} ${x + s} ${y + s * .2}A${s} ${s} 0 1 1 ${x - s} ${y + s * .2}Q${x - s * 1.1} ${y - s * .3} ${x} ${y - s * 1.8}Z`

/** noodle limb: ink stroke under a colour stroke, with a round mitten */
function Limb({ d, hx, hy, color, sw, w = 10, r = 8.5, shine = true }: { d: string; hx: number; hy: number; color: string; sw: number; w?: number; r?: number; shine?: boolean }) {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={K} strokeWidth={w + sw * 2} fill="none" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" />
      <circle cx={hx} cy={hy} r={r} fill={color} stroke={K} strokeWidth={sw} />
      {shine && <circle cx={hx - r * .35} cy={hy - r * .35} r={r * .28} fill="#fff" opacity=".55" />}
    </g>
  )
}

function Sparkles({ pts, sw, cls }: { pts: [number, number, number][]; sw: number; cls?: string }) {
  return (
    <g fill="#ffc93c" stroke={K} strokeWidth={Math.max(2.5, sw - 2)} strokeLinejoin="round">
      {pts.map(([x, y, r], i) => <g key={i} className={cls} style={{ animationDelay: `${i * .35}s` }}><path d={star(x, y, r)} /></g>)}
    </g>
  )
}

function ThinkDots({ x, y, sw, cls }: { x: number; y: number; sw: number; cls?: string }) {
  return (
    <g className={cls} fill="#fff" stroke={K} strokeWidth={Math.max(2.5, sw - 1.5)}>
      <circle cx={x} cy={y} r="4.5" /><circle cx={x + 12} cy={y - 12} r="6" /><circle cx={x + 28} cy={y - 26} r="8" />
    </g>
  )
}

type Pose = { d: string; hx: number; hy: number; front?: boolean }

/* =========================================================
   BRAINY: your brain, the boss. Pink, bumpy, big eyes, sneakers.
   Optional crown (boss mode) and cape (hero mode).
   ========================================================= */
const BR = { base: '#ff8fcf', shade: '#ee5fa8', fold: '#e0559b', mouth: '#7a1f4a', tongue: '#ff5f87', shoe: '#ffc93c', blush: '#ff3d8f' }
const LOBES: [number, number, number][] = [
  [70, 60, 30], [102, 50, 32], [134, 62, 28], [44, 92, 28], [158, 94, 26],
  [56, 122, 27], [90, 130, 27], [124, 128, 28], [150, 116, 25], [100, 94, 52],
]
const BR_ARMS: Record<Mood, { L: Pose; R: Pose }> = {
  happy: { L: { d: 'M38 122Q14 128 8 110', hx: 7, hy: 106 }, R: { d: 'M158 118Q176 126 180 142', hx: 181, hy: 146 } },
  think: { L: { d: 'M42 120Q26 132 24 148', hx: 24, hy: 152 }, R: { d: 'M156 124Q170 156 130 146', hx: 126, hy: 145, front: true } },
  oops: { L: { d: 'M42 118Q24 124 18 138', hx: 17, hy: 142 }, R: { d: 'M158 106Q192 92 178 60', hx: 175, hy: 56, front: true } },
  wow: { L: { d: 'M36 104Q8 96 6 64', hx: 6, hy: 60 }, R: { d: 'M164 104Q192 96 194 64', hx: 194, hy: 60 } },
  sad: { L: { d: 'M44 126Q34 146 40 162', hx: 40, hy: 166 }, R: { d: 'M156 126Q166 146 160 162', hx: 160, hy: 166 } },
}

export function Brainy({ size = 150, mood = 'happy', talking = false, crown = false, cape = false, still = false, decorative = false }: {
  size?: number; mood?: Mood
  talking?: boolean
  /** tiny boss crown */
  crown?: boolean
  /** hero cape behind the body */
  cape?: boolean
  still?: boolean
  decorative?: boolean
}) {
  const { compact, sw, uid, delay, cls } = useRig(size, still)
  const arms = BR_ARMS[mood]
  const eyeL = 78, eyeR = 122, eyeY = 96
  const gaze = { happy: [1, 1], think: [4, -5], oops: [-4, 1], wow: [0, 0], sad: [0, 5] }[mood]
  const big = mood === 'wow'
  const pr = big ? 10.5 : mood === 'oops' ? 6.5 : 9
  const brows = {
    happy: ['M64 74Q76 64 89 70', 'M111 70Q124 64 136 74'],
    think: ['M64 74L89 76', 'M111 64Q124 54 138 62'],
    oops: ['M64 70L89 62', 'M111 62L136 70'],
    wow: ['M62 64Q76 50 90 60', 'M110 60Q124 50 138 64'],
    sad: ['M64 70Q78 72 89 62', 'M111 62Q122 72 136 70'],
  }[mood]
  const mouth = talking
    ? <g className={cls('ch-talk')}><ellipse cx="100" cy="128" rx="10" ry="8.5" fill={BR.mouth} stroke={K} strokeWidth={sw - 1} /><ellipse cx="100" cy="132" rx="5.5" ry="3" fill={BR.tongue} /></g>
    : {
      happy: <g><path d="M83 120Q100 142 117 120Z" fill={BR.mouth} stroke={K} strokeWidth={sw - 1} strokeLinejoin="round" /><path d="M92 131Q100 126 108 131Q100 136 92 131Z" fill={BR.tongue} /></g>,
      think: <path d="M95 129Q103 124 112 127" fill="none" stroke={K} strokeWidth={sw} strokeLinecap="round" />,
      oops: <g><rect x="84" y="118" width="32" height="14" rx="7" fill="#fff" stroke={K} strokeWidth={sw - 1} /><path d="M95 118v14M105 118v14" stroke={K} strokeWidth={2.5} /></g>,
      wow: <ellipse cx="100" cy="127" rx="8" ry="10.5" fill={BR.mouth} stroke={K} strokeWidth={sw - 1} />,
      sad: <path d="M87 133Q100 120 113 133" fill="none" stroke={K} strokeWidth={sw} strokeLinecap="round" />,
    }[mood]

  const armEl = (p: Pose) => <Limb d={p.d} hx={p.hx} hy={p.hy} color={BR.base} sw={sw} w={9} r={8} shine={!compact} />
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : `Brainy, your brain, looking ${mood}`} style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id={uid + 'e'}><ellipse cx={eyeL} cy={eyeY} rx="16" ry="19" /><ellipse cx={eyeR} cy={eyeY} rx="16" ry="19" /></clipPath>
        <clipPath id={uid + 'b'}>{LOBES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</clipPath>
      </defs>
      <g className={cls('ch-bob')} style={{ animationDelay: delay }}>
        {cape && (
          <g stroke={K} strokeWidth={sw} strokeLinejoin="round">
            <path d="M58 104Q38 150 26 190Q100 178 174 190Q162 150 142 104Z" fill="#8b5cf6" />
            {!compact && <path d="M70 120Q60 156 54 182M130 120Q140 156 146 182" fill="none" stroke="#6a3fd8" strokeWidth="4" />}
          </g>
        )}
        {/* legs + sneakers */}
        <g stroke={K} strokeWidth={sw + 1} strokeLinecap="round"><path d="M84 148L81 172M116 148L119 172" fill="none" /></g>
        <g stroke={K} strokeWidth={sw} strokeLinejoin="round">
          <path d="M60 184Q60 168 80 170Q92 172 92 184Z" fill={BR.shoe} />
          <path d="M108 184Q108 172 120 170Q140 168 140 184Z" fill={BR.shoe} />
        </g>
        {!compact && <path d="M64 184h26M110 184h26" stroke="#fff" strokeWidth="3" />}
        {!arms.L.front && armEl(arms.L)}
        {!arms.R.front && armEl(arms.R)}
        {/* body: ink union outline, then shaded lobes clipped to the brain shape */}
        <g className={cls('ch-breathe')}>
          <g fill={K} stroke={K} strokeWidth={sw * 2}>{LOBES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
          <g clipPath={`url(#${uid}b)`}>
            <rect x="0" y="0" width="200" height="200" fill={BR.shade} />
            <g fill={BR.base}>{LOBES.map(([x, y, r], i) => <circle key={i} cx={x - 4} cy={y - 5} r={r} />)}</g>
            {!compact && (
              <g fill="none" stroke={BR.fold} strokeWidth="4" strokeLinecap="round">
                <path d="M103 20Q96 30 104 42" /><path d="M36 80Q48 74 54 84" /><path d="M164 80Q152 76 148 88" />
                <path d="M70 34Q80 40 78 52" /><path d="M134 36Q126 44 130 54" /><path d="M42 132Q52 126 60 134" /><path d="M158 128Q148 124 142 132" />
              </g>
            )}
          </g>
          {!compact && <><ellipse cx="62" cy="46" rx="11" ry="6" transform="rotate(-32 62 46)" fill="#fff" opacity=".6" /><circle cx="84" cy="34" r="3.6" fill="#fff" opacity=".6" /></>}
          {/* face */}
          <ellipse cx="57" cy="116" rx="10" ry="5.5" fill={BR.blush} opacity=".45" />
          <ellipse cx="143" cy="116" rx="10" ry="5.5" fill={BR.blush} opacity=".45" />
          <g className={cls('ch-blink')} style={{ animationDelay: delay }}>
            {[eyeL, eyeR].map(x => (
              <g key={x}>
                <ellipse cx={x} cy={eyeY} rx={big ? 17 : 15} ry={big ? 20 : 18} fill="#fff" stroke={K} strokeWidth={sw - .5} />
                <circle cx={x + gaze[0]} cy={eyeY + gaze[1]} r={pr} fill={K} />
                <circle cx={x + gaze[0] + pr * .38} cy={eyeY + gaze[1] - pr * .42} r={pr * .38} fill="#fff" />
                {!compact && <circle cx={x + gaze[0] - pr * .4} cy={eyeY + gaze[1] + pr * .4} r={pr * .17} fill="#fff" />}
              </g>
            ))}
            {mood === 'sad' && (
              <g clipPath={`url(#${uid}e)`}>
                <path d="M56 70H100V84L56 93ZM100 70H144V93L100 84Z" fill={BR.base} />
                <path d="M56 93L100 84M100 84L144 93" stroke={K} strokeWidth={sw - 1} />
              </g>
            )}
          </g>
          <g fill="none" stroke={K} strokeWidth={sw} strokeLinecap="round">{brows.map(d => <path key={d} d={d} />)}</g>
          {mouth}
        </g>
        {arms.L.front && armEl(arms.L)}
        {arms.R.front && armEl(arms.R)}
        {crown && (
          <g transform="translate(118 18) rotate(14)" stroke={K} strokeWidth={sw - 1} strokeLinejoin="round">
            <path d="M-17 7L-19-12L-8-3L0-17L8-3L19-12L17 7Z" fill="#ffc93c" />
            {!compact && <><circle cx="0" cy="-17" r="3" fill="#ff6b6b" strokeWidth="2.5" /><circle cx="-6" cy="2" r="2.6" fill="#4cc9f0" stroke="none" /><circle cx="6" cy="2" r="2.6" fill="#3ddc97" stroke="none" /></>}
          </g>
        )}
        {/* mood extras */}
        {mood === 'think' && <ThinkDots x={160} y={42} sw={sw} cls={cls('ch-dots')} />}
        {mood === 'oops' && <g className={cls('ch-drip')}><path d={drop(30, 56, 7)} fill="#bdefff" stroke={K} strokeWidth={sw - 1.5} /></g>}
        {mood === 'wow' && <Sparkles pts={compact ? [[18, 30, 11], [184, 34, 9]] : [[18, 30, 11], [184, 34, 9], [170, 14, 5]]} sw={sw} cls={cls('ch-twinkle')} />}
        {mood === 'sad' && <g className={cls('ch-drip')}><path d={drop(64, 120, 5)} fill="#8ff0ff" stroke={K} strokeWidth={2.5} /></g>}
      </g>
    </svg>
  )
}

/* =========================================================
   OLLIE: the fact-checking owl. Lime, round reading glasses, magnifying glass, calm.
   ========================================================= */
const OL = { base: '#b8f35a', shade: '#8bcf35', wing: '#86c92f', disc: '#e6fbb8', belly: '#fff8ec', scallop: '#cfe39b', beak: '#ffb03a', lid: '#a5e04c', lens: '#effbff', iris: '#ffc93c' }

function Magnifier({ x, y, r, angle, sw, compact, children, uid }: { x: number; y: number; r: number; angle: number; sw: number; compact: boolean; children?: ReactNode; uid: string }) {
  // handle points away from the lens at `angle` degrees (0 = straight down)
  const a = (angle * Math.PI) / 180
  const dx = -Math.sin(a), dy = Math.cos(a)
  const h0 = [x + dx * (r + 2), y + dy * (r + 2)], h1 = [x + dx * (r + 26), y + dy * (r + 26)]
  return (
    <g strokeLinecap="round">
      <path d={`M${h0[0]} ${h0[1]}L${h1[0]} ${h1[1]}`} stroke={K} strokeWidth={10 + sw * 2} />
      <path d={`M${h0[0]} ${h0[1]}L${h1[0]} ${h1[1]}`} stroke="#8b5cf6" strokeWidth={10} />
      <defs><clipPath id={uid + 'm'}><circle cx={x} cy={y} r={r} /></clipPath></defs>
      <circle cx={x} cy={y} r={r} fill={OL.lens} />
      <g clipPath={`url(#${uid}m)`}>{children}</g>
      {!compact && <path d={`M${x - r * .55} ${y - r * .2}Q${x - r * .5} ${y - r * .55} ${x - r * .15} ${y - r * .62}`} fill="none" stroke="#fff" strokeWidth="4" />}
      <circle cx={x} cy={y} r={r} fill="none" stroke={K} strokeWidth={8 + sw * 2} opacity="1" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#ffc93c" strokeWidth={8} />
    </g>
  )
}

export function Ollie({ size = 150, mood = 'think', talking = false, still = false, decorative = false }: {
  size?: number; mood?: Mood
  talking?: boolean
  still?: boolean
  decorative?: boolean
}) {
  const { anim, compact, sw, uid, delay, cls } = useRig(size, still)
  const L = { x: 76, y: 90 }, R = { x: 124, y: 90 }, lr = 21
  const askew = mood === 'oops'
  // wings: angle from hanging straight down, rotated about the shoulder; right wing is mirrored
  const wingA = { happy: [28, 22], think: [14, 34], oops: [78, 70], wow: [138, 138], sad: [-2, -2] }[mood]
  const wing = (side: 'L' | 'R', ang: number) => (
    <g transform={side === 'L' ? `translate(50 102) rotate(${ang})` : `translate(150 102) scale(-1 1) rotate(${ang})`}>
      <path d="M6-10C-22-6-32 38-10 62C0 58 6 50 8 42C12 30 14 10 6-10Z" fill={OL.wing} stroke={K} strokeWidth={sw} strokeLinejoin="round" />
      {!compact && <path d="M-14 30Q-12 42-8 50M-4 20Q-2 32 0 40" fill="none" stroke="#6aa823" strokeWidth="3" strokeLinecap="round" />}
    </g>
  )
  const brows = {
    happy: ['M58 62Q72 54 88 60', 'M112 60Q128 54 142 62'],
    think: ['M58 62L88 64', 'M112 58Q128 46 144 56'],
    oops: ['M58 60L88 52', 'M112 52L142 60'],
    wow: ['M56 56Q72 42 88 52', 'M112 52Q128 42 144 56'],
    sad: ['M58 60Q74 62 88 52', 'M112 52Q126 62 142 60'],
  }[mood]

  // what each eye looks like inside its lens
  const eye = (c: { x: number; y: number }, side: 1 | -1) => {
    if (mood === 'happy') return <path d={`M${c.x - 10} ${c.y + 4}Q${c.x} ${c.y - 10} ${c.x + 10} ${c.y + 4}`} fill="none" stroke={K} strokeWidth={sw} strokeLinecap="round" />
    const g = { think: [2, 3], oops: [-4, 0], wow: [0, 0], sad: [0, 5], happy: [0, 0] }[mood]
    const ir = mood === 'wow' ? 15 : 12.5
    const pr = mood === 'wow' ? 10 : 8
    return (
      <g>
        <circle cx={c.x + g[0]} cy={c.y + g[1]} r={ir} fill={OL.iris} stroke={K} strokeWidth={sw - 2} />
        <circle cx={c.x + g[0]} cy={c.y + g[1]} r={pr} fill={K} />
        <circle cx={c.x + g[0] + pr * .4} cy={c.y + g[1] - pr * .45} r={pr * .4} fill="#fff" />
        {!compact && <circle cx={c.x + g[0] - pr * .45} cy={c.y + g[1] + pr * .4} r={pr * .18} fill="#fff" />}
        {mood === 'think' && <path d={`M${c.x - 24} ${c.y - 24}H${c.x + 24}V${c.y - 1}H${c.x - 24}Z`} fill={OL.lid} />}
        {mood === 'think' && <path d={`M${c.x - 22} ${c.y - 1}H${c.x + 22}`} stroke={K} strokeWidth={sw - 1} />}
        {mood === 'sad' && <path d={side === 1 ? `M${c.x - 24} ${c.y - 24}H${c.x + 24}V${c.y - 8}L${c.x - 24} ${c.y + 2}Z` : `M${c.x - 24} ${c.y - 24}H${c.x + 24}V${c.y + 2}L${c.x - 24} ${c.y - 8}Z`} fill={OL.lid} />}
        {mood === 'sad' && <path d={side === 1 ? `M${c.x - 22} ${c.y + 1.6}L${c.x + 22} ${c.y - 7.6}` : `M${c.x - 22} ${c.y - 7.6}L${c.x + 22} ${c.y + 1.6}`} stroke={K} strokeWidth={sw - 1} strokeLinecap="round" />}
      </g>
    )
  }
  const beakOpen = talking || mood === 'wow'
  const glass = mood === 'think'
    ? { x: 128, y: 92, r: 25, angle: -40 }
    : mood === 'wow' ? null
      : mood === 'sad' ? { x: 166, y: 166, r: 15, angle: 160 }
        : mood === 'oops' ? { x: 178, y: 110, r: 15, angle: 20 }
          : { x: 172, y: 140, r: 16, angle: 30 }

  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : `Ollie the owl, looking ${mood}`} style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id={uid + 'l'}><circle cx={L.x} cy={L.y} r={lr} /></clipPath>
        <clipPath id={uid + 'r'}><circle cx={R.x} cy={R.y} r={lr} /></clipPath>
      </defs>
      {/* feet stay planted while the body rocks */}
      <g fill={OL.beak} stroke={K} strokeWidth={sw - 1} strokeLinejoin="round">
        <path d="M72 180Q70 192 76 190Q80 196 84 190Q88 196 92 190Q98 192 96 180Z" />
        <path d="M104 180Q102 192 108 190Q112 196 116 190Q120 196 124 190Q130 192 128 180Z" />
      </g>
      <g>
        {anim && <animateTransform attributeName="transform" type="rotate" dur="5.5s" repeatCount="indefinite" values="-3 100 184;3 100 184;-3 100 184" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" begin={delay} />}
        {/* ear tufts */}
        <g fill={OL.shade} stroke={K} strokeWidth={sw} strokeLinejoin="round">
          <path d={mood === 'sad' ? 'M52 70L32 36Q58 40 78 50Z' : mood === 'wow' ? 'M52 66L38 14Q62 28 78 46Z' : 'M52 68L40 24Q60 32 78 48Z'} />
          <path d={mood === 'sad' ? 'M148 70L168 36Q142 40 122 50Z' : mood === 'wow' ? 'M148 66L162 14Q138 28 122 46Z' : 'M148 68L160 24Q140 32 122 48Z'} />
        </g>
        {wing('L', wingA[0])}
        {wing('R', wingA[1])}
        {/* body: shade, base, outline */}
        <g className={cls('ch-breathe')} style={{ animationDelay: delay }}>
          <ellipse cx="100" cy="112" rx="62" ry="72" fill={OL.shade} />
          <ellipse cx="96" cy="106" rx="58" ry="66" fill={OL.base} />
          <ellipse cx="100" cy="112" rx="62" ry="72" fill="none" stroke={K} strokeWidth={sw} />
          {!compact && <path d="M54 80Q58 60 78 50" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".7" />}
          {/* belly with feather scallops */}
          <ellipse cx="100" cy="150" rx="36" ry="28" fill={OL.belly} stroke={K} strokeWidth={sw - 1} />
          {!compact && (
            <g fill="none" stroke={OL.scallop} strokeWidth="3" strokeLinecap="round">
              <path d="M82 140q5 5 10 0M96 140q5 5 10 0M110 140q5 5 10 0M88 154q5 5 10 0M102 154q5 5 10 0M95 166q5 5 10 0" />
            </g>
          )}
        </g>
        {/* face disc + blush */}
        <circle cx={L.x} cy={L.y} r="30" fill={OL.disc} />
        <circle cx={R.x} cy={R.y} r="30" fill={OL.disc} />
        <ellipse cx="56" cy="118" rx="9" ry="5" fill="#ff8fcf" opacity=".85" />
        <ellipse cx="144" cy="118" rx="9" ry="5" fill="#ff8fcf" opacity=".85" />
        {/* glasses with eyes behind them */}
        <g transform={askew ? 'rotate(-9 100 90)' : undefined}>
          <circle cx={L.x} cy={L.y} r={lr} fill={OL.lens} />
          <circle cx={R.x} cy={R.y} r={lr} fill={OL.lens} />
          <g className={mood === 'happy' ? undefined : cls('ch-blink')} style={{ animationDelay: delay }}>
            <g clipPath={`url(#${uid}l)`}>{eye(L, 1)}</g>
            <g clipPath={`url(#${uid}r)`}>{eye(R, -1)}</g>
          </g>
          {!compact && <g fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round"><path d="M84 76Q90 80 92 86" /><path d="M132 76Q138 80 140 86" /></g>}
          <g fill="none" stroke={K} strokeWidth={sw} strokeLinecap="round">
            <circle cx={L.x} cy={L.y} r={lr} /><circle cx={R.x} cy={R.y} r={lr} />
            <path d="M96 86Q100 81 104 86M55 86L45 80M145 86L155 80" />
          </g>
        </g>
        <g fill="none" stroke={K} strokeWidth={sw} strokeLinecap="round">{brows.map(d => <path key={d} d={d} />)}</g>
        {/* beak */}
        <g stroke={K} strokeWidth={sw - 1} strokeLinejoin="round">
          {beakOpen ? (
            <>
              <g className={talking ? cls('ch-talk') : undefined}>
                <path d="M91 116L109 116L100 133Z" fill={OL.beak} />
              </g>
              <path d="M94 115L106 115L100 124Z" fill="#7a1f4a" stroke="none" />
              <path d="M89 110Q100 102 111 110L100 119Z" fill={OL.beak} />
            </>
          ) : (
            <path d="M89 110Q100 102 111 110L100 126Z" fill={OL.beak} />
          )}
          {!compact && !beakOpen && <path d="M94 109Q98 107 101 108" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".8" />}
        </g>
        {/* magnifying glass (think: held up to the eye, so the eye looks huge) */}
        {glass && (
          <Magnifier {...glass} sw={sw} compact={compact} uid={uid}>
            {mood === 'think' && (
              <g>
                <circle cx="126" cy="93" r="18" fill={OL.iris} stroke={K} strokeWidth={sw - 1.5} />
                <circle cx="126" cy="93" r="12" fill={K} />
                <circle cx="131" cy="87" r="5" fill="#fff" />
                <circle cx="121" cy="98" r="2.2" fill="#fff" />
              </g>
            )}
          </Magnifier>
        )}
        {mood === 'think' && <ThinkDots x={156} y={40} sw={sw} cls={cls('ch-dots')} />}
        {mood === 'oops' && <g className={cls('ch-drip')}><path d={drop(36, 52, 7)} fill="#bdefff" stroke={K} strokeWidth={sw - 1.5} /></g>}
        {mood === 'wow' && <Sparkles pts={compact ? [[18, 40, 11], [184, 40, 9]] : [[18, 40, 11], [184, 40, 9], [174, 18, 5]]} sw={sw} cls={cls('ch-twinkle')} />}
        {mood === 'sad' && <g className={cls('ch-drip')}><path d={drop(70, 122, 5)} fill="#8ff0ff" stroke={K} strokeWidth={2.5} /></g>}
      </g>
    </svg>
  )
}

export function Cast({ who, size = 120, mood, talking, wave, still, decorative }: {
  who: Who; size?: number; mood?: Mood; talking?: boolean; wave?: boolean; still?: boolean; decorative?: boolean
}) {
  if (who === 'bolt') return <Bolt size={size} mood={mood ?? 'happy'} talking={talking} wave={wave} still={still} decorative={decorative} />
  if (who === 'brainy') return <Brainy size={size} mood={mood ?? 'happy'} talking={talking} still={still} decorative={decorative} />
  return <Ollie size={size} mood={mood ?? 'think'} talking={talking} still={still} decorative={decorative} />
}

/* =========================================================
   CHAT: a little comic conversation between the cast.
   Lines appear one at a time once the scene scrolls into view: a "typing" beat,
   then the bubble pops in and the speaker's mouth moves while you read.
   Skip shows everything at once. onDone fires when the last line is on screen.
   ========================================================= */
const talkMs = (t: string) => Math.min(2800, Math.max(700, t.length * 42))
const readMs = (t: string) => Math.min(4200, Math.max(1200, 650 + t.length * 36))

export function Chat({ lines, title, onDone }: { lines: Line[]; title?: string; onDone?: () => void }) {
  useCharCss()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const reduce = useReducedMotion()
  const canVoice = useVoiceSupported()
  const [pref, setPref] = useVoicePref()
  const voiceOn = canVoice && pref
  const owner = 'chat' + useId()
  const speakingOwner = useSpeakingOwner()
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(false)
  const [talker, setTalker] = useState(-1)
  const [tapTalker, setTapTalker] = useState(-1)
  // voice mode: how many lines have finished being read out (the next line waits for this)
  const [heard, setHeard] = useState(0)
  // Skip pressed: show everything, read nothing automatically
  const [instant, setInstant] = useState(false)
  const linesRef = useRef(lines)
  linesRef.current = lines
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  const fired = useRef(false)
  const n = lines.length

  // sequencer: wait (reading time of the previous line, or until its voice ends), type, then show the next line
  useEffect(() => {
    if (!inView) return
    if (shown >= n) {
      setTyping(false)
      if (n > 0 && !fired.current) { fired.current = true; doneRef.current?.() }
      return
    }
    let wait: number
    if (voiceOn && !instant && shown > 0) {
      if (heard < shown) return
      wait = 300
    } else {
      const prev = shown > 0 ? linesRef.current[shown - 1] : null
      wait = prev ? readMs(prev.text) - 650 : 250
    }
    const t1 = window.setTimeout(() => setTyping(true), Math.max(150, wait))
    const t2 = window.setTimeout(() => { setTyping(false); setShown(s => Math.min(n, s + 1)) }, Math.max(150, wait) + 650)
    return () => { window.clearTimeout(t1); window.clearTimeout(t2) }
  }, [inView, shown, n, voiceOn, heard, instant])

  // the newest line's speaker talks: for a moment, or (with voices on) for as long as the voice lasts
  useEffect(() => {
    if (shown === 0 || shown > n || instant) return
    const i = shown - 1
    const l = linesRef.current[i]
    if (!l) return
    const timers: number[] = []
    if (!voiceOn) {
      setTalker(i)
      timers.push(window.setTimeout(() => setTalker(-1), talkMs(l.text)))
      return () => timers.forEach(t => window.clearTimeout(t))
    }
    let live = true
    const t0 = Date.now()
    speak(l.text, l.who, { owner, queue: true, onStart: () => { if (live) setTalker(i) } }).then(ok => {
      if (!live) return
      if (ok) { setTalker(-1); setHeard(h => Math.max(h, i + 1)); return }
      // no voice came out (blocked, none installed, or stopped): fall back to normal reading time
      const gone = Date.now() - t0
      setTalker(i)
      timers.push(window.setTimeout(() => setTalker(-1), Math.max(0, talkMs(l.text) - gone)))
      timers.push(window.setTimeout(() => setHeard(h => Math.max(h, i + 1)), Math.max(0, readMs(l.text) - 650 - gone)))
    })
    return () => { live = false; timers.forEach(t => window.clearTimeout(t)) }
  }, [shown, n, voiceOn, instant, owner])

  // leaving the page or unmounting: stop this chat's voice
  useEffect(() => () => stopSpeaking(owner), [owner])

  const skip = () => { stopSpeaking(owner); setInstant(true); setTyping(false); setTalker(-1); setShown(n); setHeard(n) }
  const replay = () => { stopSpeaking(owner); fired.current = false; setInstant(false); setTalker(-1); setHeard(0); setShown(0) }
  const toggleVoice = () => {
    const next = !pref
    setPref(next)
    // turning voices on after the chat has finished: play it again, out loud this time
    if (next && n > 0 && shown >= n) replay()
    else if (next) setInstant(false)
  }
  const sayLine = (i: number) => {
    const l = lines[i]
    const me = `${owner}:tap:${i}`
    if (!l) return
    if (speakingOwner === me) { stopSpeaking(); return }
    speak(l.text, l.who, { owner: me, onStart: () => setTapTalker(i) }).then(() => setTapTalker(t => (t === i ? -1 : t)))
  }
  const next = lines[shown]
  const playing = shown < n

  return (
    <div ref={ref} className="sticker bg-paper" style={{ padding: 'clamp(16px, 3vw, 28px)' }}>
      {(title || playing || canVoice) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          {title && <div className="chip">{title}</div>}
          {canVoice && (
            <button type="button" className={`btn ch-vt ${voiceOn ? 'bg-mint' : 'ghost'}`} aria-pressed={voiceOn} onClick={toggleVoice}
              title={voiceOn ? 'Voices are on. Tap to turn them off.' : 'Hear the characters read each line'}>
              <span aria-hidden>🔊</span> {voiceOn ? 'Voices on' : 'Play with voices'}
            </button>
          )}
          {playing && (
            <button type="button" className="btn ghost ch-vt" onClick={skip} style={{ marginLeft: 'auto' }}>
              Skip ⏭<span style={HIDE}> and show the whole chat</span>
            </button>
          )}
        </div>
      )}
      <div aria-live="polite" aria-relevant="additions" style={{ display: 'grid', gap: 14 }}>
        <AnimatePresence initial={false}>
          {lines.slice(0, shown).map((l, i) => (
            <ChatLine key={i} line={l} talking={talker === i || tapTalker === i} reduce={!!reduce}
              onSay={canVoice ? () => sayLine(i) : undefined} saying={speakingOwner === `${owner}:tap:${i}`} />
          ))}
        </AnimatePresence>
        {typing && next && (
          <div aria-hidden style={{ display: 'flex', alignItems: 'center', gap: 10, flexDirection: next.who === 'brainy' ? 'row-reverse' : 'row' }}>
            <Cast who={next.who} size={48} mood="think" decorative />
            <motion.span className="bubble chat-b" style={{ padding: '8px 16px', background: CAST[next.who].color }}
              initial={reduce ? { opacity: 0 } : { scale: .5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 600, damping: 22 }}>
              <span style={{ display: 'inline-flex', gap: 5 }}>
                {[0, 1, 2].map(i => (
                  <motion.span key={i} style={{ width: 9, height: 9, borderRadius: 9, background: K, display: 'block' }}
                    animate={reduce ? {} : { y: [0, -5, 0], opacity: [.4, 1, .4] }} transition={{ repeat: Infinity, duration: .9, delay: i * .15 }} />
                ))}
              </span>
            </motion.span>
          </div>
        )}
      </div>
      {!playing && n > 2 && (
        <button type="button" className="btn ghost" style={{ marginTop: 16, minHeight: 44, padding: '6px 16px', fontSize: '.95rem' }} onClick={replay}>↻ Play again</button>
      )}
    </div>
  )
}

const HIDE = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' } as const

function ChatLine({ line, talking, reduce, onSay, saying = false }: { line: Line; talking: boolean; reduce: boolean; onSay?: () => void; saying?: boolean }) {
  const me = line.who === 'brainy'
  const c = CAST[line.who]
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      style={{ display: 'flex', alignItems: 'flex-end', gap: 10, flexDirection: me ? 'row-reverse' : 'row' }}>
      <motion.div style={{ flex: '0 0 auto' }} initial={reduce ? false : { y: 14, scale: .8 }} animate={{ y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 18 }}>
        <div className={talking && !reduce ? 'ch-hop' : undefined}>
          <Cast who={line.who} size={60} mood={line.mood} talking={talking} decorative />
        </div>
      </motion.div>
      <div style={{ maxWidth: 'min(520px, 78%)', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, flexDirection: me ? 'row-reverse' : 'row', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: '.85rem', margin: me ? '0 8px 4px 0' : '0 0 4px 8px' }}>
          <span>{c.name}<span style={HIDE}> says:</span></span>
          {onSay && <SpeakBtn size={32} on={saying} label={`Hear ${c.name} say it`} onClick={onSay} />}
        </div>
        <motion.div className="bubble chat-b"
          initial={reduce ? { opacity: 0 } : { scale: .4, opacity: 0, rotate: me ? 4 : -4 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={reduce ? { duration: .15 } : { type: 'spring', stiffness: 520, damping: 17 }}
          style={{ background: c.color, fontWeight: 700, transformOrigin: me ? '100% 100%' : '0% 100%', borderRadius: me ? '22px 22px 6px 22px' : '22px 22px 22px 6px' }}>
          {line.text}
        </motion.div>
      </div>
    </motion.div>
  )
}

/* =========================================================
   SAY IT: a tiny speaker sticker. Drop it next to any heading or fact:
     <h2>Bolt can be wrong <SayIt text="Bolt can be wrong" /></h2>
     <SayIt text="Always check with a grown-up." who="ollie" />
   Tap to hear it, tap again to stop. Renders nothing if the browser cannot speak.
   ========================================================= */
function SpeakBtn({ size = 40, on, label, onClick, style }: { size?: number; on: boolean; label: string; onClick: () => void; style?: CSSProperties }) {
  return (
    <button type="button" className={`ch-say${on ? ' on' : ''}`} aria-label={on ? 'Stop reading' : label} title={on ? 'Stop' : label}
      style={{ ['--s' as string]: `${size}px`, ...style } as CSSProperties}
      onClick={e => { e.stopPropagation(); e.preventDefault(); onClick() }}>
      <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke={K} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 9.5h3.5l4.5-4v13l-4.5-4H3.5z" fill={K} />
        <path className="ch-wave" d="M15 9.2q1.8 2.8 0 5.6" />
        <path className="ch-wave" d="M18 6.6q3.8 5.4 0 10.8" />
      </svg>
    </button>
  )
}

export function SayIt({ text, who, label, size = 40, style }: {
  text: string
  /** read it in a character's voice (default: a calm narrator) */
  who?: Who
  /** what screen readers hear for the button (default: "Listen: <text>") */
  label?: string
  size?: number
  style?: CSSProperties
}) {
  useCharCss()
  const ok = useVoiceSupported()
  const owner = 'say' + useId()
  const on = useSpeakingOwner() === owner
  if (!ok || !text) return null
  return (
    <SpeakBtn size={size} on={on} style={style} label={label ?? `Listen: ${text.length > 80 ? text.slice(0, 77) + '...' : text}`}
      onClick={() => { if (on) stopSpeaking(); else speak(text, who as VoiceWho | undefined, { owner }) }} />
  )
}

/* =========================================================
   CHARACTER SHEET: every character, every mood, hero size and avatar size.
   Handy for checking the art; not linked from the nav.
   ========================================================= */
export function CharacterSheet({ size = 140, small = 40, still = false }: { size?: number; small?: number; still?: boolean }) {
  return (
    <div style={{ display: 'grid', gap: 22 }}>
      {(['bolt', 'brainy', 'ollie'] as Who[]).map(w => (
        <div key={w} className="sticker" style={{ background: 'var(--white)' }}>
          <h3 style={{ marginBottom: 12 }}>{CAST[w].name} <span className="muted" style={{ fontSize: '1rem' }}>{CAST[w].role}</span></h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'flex-end' }}>
            {MOODS.map(m => (
              <figure key={m} style={{ margin: 0, display: 'grid', justifyItems: 'center', gap: 8 }}>
                <Cast who={w} size={size} mood={m} still={still} />
                <figcaption className="chip">{m}</figcaption>
              </figure>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            {MOODS.map(m => <Cast key={m} who={w} size={small} mood={m} still={still} />)}
            <Cast who={w} size={small} mood="happy" talking still={still} />
          </div>
        </div>
      ))}
    </div>
  )
}
