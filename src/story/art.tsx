import { motion, useReducedMotion } from 'framer-motion'
import type { PropT, SceneId } from './episodes'

/* =========================================================
   STORY ART: comic backgrounds and props, drawn with SVG + CSS only.
   Every scene uses a 400 x 300 box and is cropped to fit the panel.
   ========================================================= */
const K = '#1d1b3a'
const SUN = '#ffc93c', CORAL = '#ff6b6b', MINT = '#3ddc97', SKY = '#4cc9f0', GRAPE = '#8b5cf6', PINK = '#ff8fcf', LIME = '#b8f35a'
const FONT = "Fredoka, 'Baloo 2', system-ui, sans-serif"

const star = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x + r * .22} ${y - r * .22} ${x + r} ${y}Q${x + r * .22} ${y + r * .22} ${x} ${y + r}Q${x - r * .22} ${y + r * .22} ${x - r} ${y}Q${x - r * .22} ${y - r * .22} ${x} ${y - r}Z`

/** a spiky comic burst, used behind SFX words and on the covers */
export function burstPath(cx: number, cy: number, r1: number, r2: number, n = 14) {
  let d = ''
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2
    const r = i % 2 ? r2 : r1
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`
  }
  return d + 'Z'
}

function Fan({ x }: { x: number }) {
  return (
    <g stroke={K} strokeWidth={3} strokeLinecap="round">
      <path d={`M${x} 0v15`} />
      <ellipse cx={x} cy={19} rx={50} ry={5} fill="#d7d2f2" />
      <circle cx={x} cy={19} r={8} fill="#9b93d6" />
    </g>
  )
}

function Home({ night }: { night: boolean }) {
  return (
    <g>
      <rect width="400" height="300" fill={night ? '#62bfb3' : '#93e3d5'} />
      {/* painted wall pattern */}
      <g fill="#fff" opacity=".22">{[60, 140, 220, 300, 380].map(x => [70, 150].map(y => <path key={x + '-' + y} d={star(x, y, 7)} />))}</g>
      <rect x="-4" y="-4" width="408" height="18" fill={PINK} stroke={K} strokeWidth="3" />
      {/* window with grill */}
      <rect x="40" y="44" width="116" height="100" rx="8" fill={night ? '#2b2862' : '#c4f1ff'} stroke={K} strokeWidth="4" />
      {night ? (
        <g>
          <circle cx="70" cy="76" r="15" fill="#fff3b0" stroke={K} strokeWidth="3" />
          <circle cx="78" cy="70" r="13" fill="#2b2862" />
          <g fill={SUN}><path d={star(122, 66, 6)} /><path d={star(136, 104, 4)} /><path d={star(96, 116, 5)} /></g>
        </g>
      ) : (
        <g>
          <circle cx="124" cy="78" r="17" fill={SUN} stroke={K} strokeWidth="3" />
          <ellipse cx="74" cy="112" rx="22" ry="9" fill="#fff" stroke={K} strokeWidth="2.5" />
        </g>
      )}
      <g stroke={K} strokeWidth="3">{[63, 86, 110, 133].map(x => <path key={x} d={`M${x} 46V142`} />)}<path d="M42 94H154" /></g>
      <rect x="32" y="142" width="132" height="10" rx="3" fill={SUN} stroke={K} strokeWidth="3" />
      {/* calendar */}
      <rect x="292" y="40" width="62" height="74" rx="4" fill="#fff" stroke={K} strokeWidth="3" />
      <rect x="292" y="40" width="62" height="18" fill={CORAL} stroke={K} strokeWidth="3" />
      <g fill={K} opacity=".55">{[0, 1, 2, 3].map(c => [0, 1, 2].map(r => <circle key={c + '-' + r} cx={304 + c * 13} cy={72 + r * 13} r="2.6" />))}</g>
      {/* shelf with a little plant pot */}
      <rect x="270" y="150" width="110" height="9" rx="3" fill="#c07a45" stroke={K} strokeWidth="3" />
      <path d="M300 150l4-20h20l4 20z" fill={CORAL} stroke={K} strokeWidth="3" strokeLinejoin="round" />
      <path d="M314 130c-8-14-2-22 0-24M314 130c8-12 14-12 18-10M314 130c-12-6-16-2-18 2" fill="none" stroke="#2a9a62" strokeWidth="4" strokeLinecap="round" />
      <Fan x={214} />
      {/* floor and mat */}
      <rect x="-4" y="226" width="408" height="80" fill={night ? '#d98c55' : '#f0a868'} stroke={K} strokeWidth="3" />
      <g stroke={K} strokeWidth="2" opacity=".25">{[0, 60, 120, 180, 240, 300, 360, 420].map(x => <path key={x} d={`M${x} 228L${x - 26} 300`} />)}</g>
      <rect x="110" y="252" width="180" height="34" rx="4" fill={SUN} stroke={K} strokeWidth="3" />
      <g stroke={CORAL} strokeWidth="4">{[128, 152, 176, 200, 224, 248, 272].map(x => <path key={x} d={`M${x} 255v28`} />)}</g>
      {night && <rect width="400" height="300" fill="#1d1b3a" opacity=".12" />}
    </g>
  )
}

function Classroom() {
  return (
    <g>
      <rect width="400" height="300" fill="#ffe9a8" />
      <rect x="-4" y="-4" width="408" height="18" fill={SKY} stroke={K} strokeWidth="3" />
      {/* chalkboard */}
      <rect x="62" y="34" width="276" height="126" rx="6" fill="#b5763c" stroke={K} strokeWidth="4" />
      <rect x="74" y="44" width="252" height="104" rx="4" fill="#2f6b4f" stroke={K} strokeWidth="3" />
      <text x="92" y="74" fill="#fff" fontFamily={FONT} fontWeight="600" fontSize="20" opacity=".9">Science</text>
      <path d="M92 82h86" stroke="#fff" strokeWidth="2.5" opacity=".6" strokeLinecap="round" />
      <g fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".85">
        <circle cx="270" cy="76" r="13" />
        <path d="M270 54v-6M270 104v-6M248 76h-6M298 76h-6M255 61l-4-4M285 91l4 4M285 61l4-4M255 91l-4 4" />
        <path d="M230 134v-24M230 120c-10-2-14-8-14-14M230 114c8 0 14-6 14-12" />
        <path d="M100 104h60M100 120h44" opacity=".5" />
      </g>
      <rect x="120" y="148" width="160" height="7" rx="2" fill="#d9a066" stroke={K} strokeWidth="2.5" />
      {/* side window */}
      <rect x="-10" y="54" width="44" height="86" rx="6" fill="#c4f1ff" stroke={K} strokeWidth="4" />
      <rect x="366" y="54" width="44" height="86" rx="6" fill="#c4f1ff" stroke={K} strokeWidth="4" />
      <Fan x={200} />
      {/* floor and benches */}
      <rect x="-4" y="230" width="408" height="76" fill="#e2b07a" stroke={K} strokeWidth="3" />
      <g fill="#b5763c" stroke={K} strokeWidth="3">
        <rect x="-10" y="238" width="96" height="16" rx="3" /><rect x="10" y="254" width="8" height="40" /><rect x="66" y="254" width="8" height="40" />
        <rect x="314" y="238" width="96" height="16" rx="3" /><rect x="326" y="254" width="8" height="40" /><rect x="382" y="254" width="8" height="40" />
      </g>
    </g>
  )
}

const BOOKS = [SKY, CORAL, SUN, MINT, GRAPE, PINK, LIME, '#ff9f45']
function Shelf({ x0, w }: { x0: number; w: number }) {
  const rows = [70, 124, 178]
  return (
    <g>
      <rect x={x0} y="22" width={w} height="182" fill="#b5763c" stroke={K} strokeWidth="4" />
      {rows.map((y, r) => {
        const out = []
        let x = x0 + 8, i = r * 3
        while (x < x0 + w - 18) {
          const bw = 10 + ((i * 7) % 9)
          const bh = 32 + ((i * 11) % 14)
          out.push(<rect key={i} x={x} y={y - bh} width={bw} height={bh} rx="2" fill={BOOKS[i % BOOKS.length]} stroke={K} strokeWidth="2.5" />)
          x += bw + 2; i++
        }
        return <g key={y}>{out}<rect x={x0} y={y} width={w} height="8" fill="#8f5729" stroke={K} strokeWidth="3" /></g>
      })}
    </g>
  )
}

function Library() {
  return (
    <g>
      <rect width="400" height="300" fill="#ffd8a8" />
      <Shelf x0={8} w={136} />
      <Shelf x0={256} w={136} />
      {/* arched window */}
      <path d="M164 150V84a36 36 0 0 1 72 0v66z" fill="#c4f1ff" stroke={K} strokeWidth="4" />
      <path d="M200 50v100M164 104h72" stroke={K} strokeWidth="3" />
      <ellipse cx="184" cy="92" rx="12" ry="5" fill="#fff" />
      {/* sign */}
      <rect x="146" y="8" width="108" height="28" rx="8" fill={SKY} stroke={K} strokeWidth="3" />
      <text x="200" y="28" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="15" fill={K}>LIBRARY</text>
      <rect x="-4" y="224" width="408" height="82" fill="#c98a5a" stroke={K} strokeWidth="3" />
      <rect x="120" y="210" width="160" height="14" rx="3" fill="#8f5729" stroke={K} strokeWidth="3" />
    </g>
  )
}

function Palm({ x, flip }: { x: number; flip?: boolean }) {
  const s = flip ? -1 : 1
  return (
    <g transform={`translate(${x} 0) scale(${s} 1)`}>
      <path d="M0 214C4 160 10 110 26 70" fill="none" stroke={K} strokeWidth="14" strokeLinecap="round" />
      <path d="M0 214C4 160 10 110 26 70" fill="none" stroke="#b5763c" strokeWidth="8" strokeLinecap="round" />
      <g fill={MINT} stroke={K} strokeWidth="3" strokeLinejoin="round">
        <path d="M26 70C6 54-18 60-30 76C-10 66 8 68 26 70Z" />
        <path d="M26 70C40 46 66 44 82 56C60 54 42 60 26 70Z" />
        <path d="M26 70C24 44 8 28-8 26C6 38 16 52 26 70Z" />
        <path d="M26 70C50 66 70 78 76 98C60 84 44 76 26 70Z" />
        <path d="M26 70C10 80 2 98 4 116C12 96 18 84 26 70Z" />
      </g>
      <circle cx="24" cy="74" r="6" fill="#8f5729" stroke={K} strokeWidth="2.5" />
    </g>
  )
}

function Ground() {
  return (
    <g>
      <rect width="400" height="300" fill="#a6ebff" />
      <circle cx="318" cy="46" r="34" fill={SUN} opacity=".35" />
      <circle cx="318" cy="46" r="22" fill={SUN} stroke={K} strokeWidth="3" />
      <g fill="#fff" stroke={K} strokeWidth="2.5"><ellipse cx="120" cy="44" rx="30" ry="11" /><ellipse cx="226" cy="70" rx="22" ry="8" /></g>
      <path d="M-10 190Q60 140 140 176T290 170T420 180V210H-10Z" fill="#7bd389" stroke={K} strokeWidth="3" />
      {/* village houses with tiled roofs */}
      <g stroke={K} strokeWidth="2.5" strokeLinejoin="round">
        <rect x="70" y="168" width="34" height="24" fill="#fff3d6" /><path d="M64 170l23-16 23 16z" fill={CORAL} />
        <rect x="112" y="172" width="28" height="20" fill="#ffe9a8" /><path d="M107 174l19-13 19 13z" fill="#e2553f" />
        <rect x="258" y="170" width="30" height="22" fill="#fff3d6" /><path d="M253 172l20-14 20 14z" fill={CORAL} />
      </g>
      <Palm x={22} />
      <Palm x={384} flip />
      <rect x="-4" y="206" width="408" height="100" fill="#8bd65a" stroke={K} strokeWidth="3" />
      <g fill="#7cc84c">{[0, 80, 160, 240, 320].map(x => <rect key={x} x={x} y="208" width="40" height="96" />)}</g>
      <path d="M318 214h44l14 86h-72z" fill="#ead39a" stroke={K} strokeWidth="3" strokeLinejoin="round" />
      {/* stumps */}
      <g fill="#fff" stroke={K} strokeWidth="2.5">
        <rect x="328" y="186" width="5" height="34" /><rect x="337" y="186" width="5" height="34" /><rect x="346" y="186" width="5" height="34" />
        <rect x="326" y="182" width="14" height="4" rx="2" fill={SUN} /><rect x="339" y="182" width="14" height="4" rx="2" fill={SUN} />
      </g>
    </g>
  )
}

function NoticeBoard() {
  return (
    <g>
      <rect width="400" height="300" fill="#ffe08a" />
      <g stroke="#e2bb57" strokeWidth="2">{[40, 80, 120, 160, 200].map(y => <path key={y} d={`M0 ${y}H400`} />)}</g>
      <rect x="60" y="34" width="280" height="150" rx="6" fill="#d9a066" stroke={K} strokeWidth="5" />
      <rect x="148" y="16" width="104" height="30" rx="8" fill={CORAL} stroke={K} strokeWidth="3" />
      <text x="200" y="38" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="16" fill="#fff">NOTICE</text>
      <g stroke={K} strokeWidth="2.5">
        <rect x="78" y="58" width="70" height="52" fill="#fff" transform="rotate(-4 113 84)" />
        <rect x="256" y="62" width="66" height="60" fill={LIME} transform="rotate(5 289 92)" />
        <rect x="92" y="122" width="58" height="46" fill={SKY} transform="rotate(3 121 145)" />
        <rect x="262" y="132" width="56" height="40" fill="#fff" transform="rotate(-5 290 152)" />
      </g>
      <g fill={CORAL} stroke={K} strokeWidth="2"><circle cx="112" cy="60" r="5" /><circle cx="290" cy="64" r="5" /><circle cx="120" cy="124" r="5" /><circle cx="290" cy="134" r="5" /></g>
      <rect x="-4" y="230" width="408" height="76" fill="#cdb79c" stroke={K} strokeWidth="3" />
      <g stroke={K} strokeWidth="3" strokeLinejoin="round">
        <path d="M14 230l6-30h34l6 30z" fill={CORAL} /><path d="M346 230l6-30h34l6 30z" fill={CORAL} />
      </g>
      <g fill={MINT} stroke={K} strokeWidth="2.5"><circle cx="30" cy="192" r="12" /><circle cx="46" cy="186" r="13" /><circle cx="362" cy="190" r="12" /><circle cx="378" cy="186" r="13" /></g>
    </g>
  )
}

function Zap({ a, b }: { a: string; b: string }) {
  return (
    <g>
      <rect width="400" height="300" fill={a} />
      <g fill={b}>
        {Array.from({ length: 18 }, (_, i) => {
          const a1 = (i / 18) * Math.PI * 2, a2 = a1 + Math.PI / 18
          return <path key={i} d={`M200 160L${200 + Math.cos(a1) * 500} ${160 + Math.sin(a1) * 500}L${200 + Math.cos(a2) * 500} ${160 + Math.sin(a2) * 500}Z`} />
        })}
      </g>
      <g fill="#fff" opacity=".35">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i % 8) * 54 + 12} cy={Math.floor(i / 8) * 64 + 20} r="3" />)}</g>
    </g>
  )
}

export function Scene({ id }: { id: SceneId }) {
  return (
    <svg className="story-scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden focusable="false">
      {id === 'homeNight' && <Home night />}
      {id === 'homeDay' && <Home night={false} />}
      {id === 'class' && <Classroom />}
      {id === 'library' && <Library />}
      {id === 'ground' && <Ground />}
      {id === 'board' && <NoticeBoard />}
      {id === 'zapSun' && <Zap a="#ffd866" b="#ffc93c" />}
      {id === 'zapPink' && <Zap a="#ffb1dc" b="#ff8fcf" />}
      {id === 'zapMint' && <Zap a="#8af0c3" b="#3ddc97" />}
      {id === 'zapSky' && <Zap a="#9ee3f8" b="#4cc9f0" />}
    </svg>
  )
}

/* ---------- SFX word in a spiky burst ---------- */
export function Sfx({ text, color = SUN, side = 'r', live }: { text: string; color?: string; side?: 'l' | 'r'; live: boolean }) {
  const reduce = useReducedMotion()
  const animate = live && !reduce
  return (
    <motion.div className={`story-sfx ${side}`} aria-hidden
      initial={animate ? { scale: 0, rotate: side === 'r' ? 30 : -30 } : false}
      animate={{ scale: 1, rotate: side === 'r' ? 8 : -8 }}
      transition={{ type: 'spring', stiffness: 380, damping: 12, delay: animate ? .35 : 0 }}>
      <svg viewBox="0 0 120 120" aria-hidden focusable="false"><path d={burstPath(60, 60, 58, 40, 12)} fill={color} stroke={K} strokeWidth="4" strokeLinejoin="round" /></svg>
      <span>{text}</span>
    </motion.div>
  )
}

/* ---------- Props that sit on the stage ---------- */
function Paper({ title, lines, stamp, stampColor, tone }: Extract<PropT, { prop: 'paper' }>) {
  return (
    <div className={`story-paper ${tone ?? ''}`}>
      <b>{title}</b>
      {lines.map((l, i) => <span key={i}>{l || ' '}</span>)}
      {stamp && <i className="story-paper-stamp" style={{ background: stampColor ?? MINT }}>{stamp}</i>}
    </div>
  )
}

function Phone({ app, msgs, live }: Extract<PropT, { prop: 'phone' }> & { live: boolean }) {
  const reduce = useReducedMotion()
  return (
    <div className="story-phone">
      <div className="story-phone-top"><span aria-hidden>●</span>{app}</div>
      <div className="story-phone-screen">
        {msgs.length === 0 && <span className="story-phone-empty">Tap to play 🎮</span>}
        {msgs.map((m, i) => (
          <motion.span key={i} className={`story-msg ${m.from}`}
            initial={live && !reduce ? { opacity: 0, y: 8, scale: .8 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: live && !reduce ? .4 + i * .55 : 0 }}>
            {m.from === 'bot' && <small>{app}</small>}{m.text}
          </motion.span>
        ))}
      </div>
    </div>
  )
}

function MoonDiagram() {
  return (
    <div className="story-moon">
      <svg viewBox="0 0 220 120" role="img" aria-label="Diagram: light goes from the Sun to the Moon, and bounces from the Moon to the Earth.">
        <rect x="2" y="2" width="216" height="116" rx="12" fill="#2b2862" stroke={K} strokeWidth="4" />
        <circle cx="38" cy="56" r="22" fill={SUN} stroke={K} strokeWidth="3" />
        <g stroke={SUN} strokeWidth="3" strokeLinecap="round"><path d="M38 24v-8M38 96v-8M6 56h6M64 56h6M16 34l-5-5M60 34l5-5M16 78l-5 5M60 78l5 5" /></g>
        <circle cx="120" cy="40" r="14" fill="#e6e3f5" stroke={K} strokeWidth="3" />
        <circle cx="116" cy="36" r="3" fill="#bdb7dd" /><circle cx="125" cy="45" r="2.4" fill="#bdb7dd" />
        <circle cx="186" cy="74" r="18" fill={SKY} stroke={K} strokeWidth="3" />
        <path d="M176 66q6 2 8 8t8 6M190 60q4 4 2 8" fill="none" stroke="#2a9a62" strokeWidth="4" strokeLinecap="round" />
        <g fill="none" stroke={SUN} strokeWidth="3" strokeDasharray="5 5"><path d="M64 50L102 42" /><path d="M134 46L166 64" /></g>
        <path d="M98 38l6 4-7 3zM162 58l7 8-9 0z" fill={SUN} />
        <g fontFamily={FONT} fontWeight="600" fontSize="12" fill="#fff" textAnchor="middle">
          <text x="38" y="108">Sun</text><text x="120" y="72">Moon</text><text x="186" y="108">Earth</text>
        </g>
      </svg>
    </div>
  )
}

const PICKS = [
  { name: 'Rohan', school: 'City' },
  { name: 'Aisha', school: 'City' },
  { name: 'Kabir', school: 'City' },
  { name: 'Tara', school: 'City' },
  { name: 'Meera', school: 'Village' },
]
function Picks({ fixed }: { fixed?: boolean }) {
  return (
    <div className="story-picks">
      <b>⭐ StarPick: Camp list</b>
      {PICKS.map(p => {
        const village = p.school.startsWith('Village')
        const picked = !village || fixed
        return (
          <span key={p.name} className={`${village ? 'v' : ''} ${picked ? 'yes' : 'no'}`}>
            <em aria-hidden>{picked ? '✓' : '✗'}</em>{p.name}<small>{p.school}</small>
            <span className="story-sr">{picked ? ', picked' : ', not picked'}</span>
          </span>
        )
      })}
      {fixed && <i className="story-picks-note">Checked by a teacher</i>}
    </div>
  )
}

export function PropView({ p, live }: { p: PropT; live: boolean }) {
  if (p.prop === 'paper') return <Paper {...p} />
  if (p.prop === 'phone') return <Phone {...p} live={live} />
  if (p.prop === 'moon') return <MoonDiagram />
  return <Picks fixed={p.fixed} />
}
