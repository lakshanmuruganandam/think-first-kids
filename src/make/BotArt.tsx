import { useId, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { Mood } from '../core'
import { COLORS, type AntId, type ArmsId, type BodyId, type Design, type EyesId, type HeadId } from './parts'

/* =========================================================
   BOT ART: the child's own helper bot, drawn from its parts.
   viewBox 0 0 240 300. Idle life (wobble, blink, glow, spin) is CSS in Make.css (mk-*),
   cheering arms use SMIL. All off for reduced motion or `still`.
   `mono` draws a black and white outline version (to colour in after printing).
   ========================================================= */
const K = '#1d1b3a'
const SW = 5

const HEAD: Record<HeadId, { d: string; top: number; ey: number }> = {
  round: { d: 'M50 95A70 56 0 1 1 190 95A70 56 0 1 1 50 95Z', top: 39, ey: 90 },
  box: { d: 'M70 45H170Q190 45 190 65V125Q190 145 170 145H70Q50 145 50 125V65Q50 45 70 45Z', top: 45, ey: 88 },
  tv: { d: 'M72 54H168Q198 54 198 84V112Q198 142 168 142H72Q42 142 42 112V84Q42 54 72 54Z', top: 54, ey: 92 },
  dome: { d: 'M50 128V100A70 70 0 0 1 190 100V128Q190 142 176 142H64Q50 142 50 128Z', top: 30, ey: 98 },
  hex: { d: 'M84 44H156L194 94L156 146H84L46 94Z', top: 44, ey: 90 },
}
const BODY: Record<BodyId, { d: string; sx: number }> = {
  box: { d: 'M86 156H154Q172 156 172 174V228Q172 246 154 246H86Q68 246 68 228V174Q68 156 86 156Z', sx: 72 },
  barrel: { d: 'M120 154C168 154 176 180 176 200C176 226 164 248 120 248C76 248 64 226 64 200C64 180 72 154 120 154Z', sx: 68 },
  bell: { d: 'M92 156H148Q160 156 164 170L184 236Q186 248 174 248H66Q54 248 56 236L76 170Q80 156 92 156Z', sx: 76 },
  capsule: { d: 'M120 152C142 152 158 166 158 188V214C158 236 142 250 120 250C98 250 82 236 82 214V188C82 166 98 152 120 152Z', sx: 84 },
}
const star = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x + r * .22} ${y - r * .22} ${x + r} ${y}Q${x + r * .22} ${y + r * .22} ${x} ${y + r}Q${x - r * .22} ${y + r * .22} ${x - r} ${y}Q${x - r * .22} ${y - r * .22} ${x} ${y - r}Z`

/** a filled shape with a darker bottom-right crescent and an ink outline */
function Shaded({ d, fill, shade, uid, shine }: { d: string; fill: string; shade: string; uid: string; shine?: ReactNode }) {
  return (
    <g>
      <clipPath id={uid}><path d={d} /></clipPath>
      <g clipPath={`url(#${uid})`}>
        <path d={d} fill={shade} />
        <path d={d} fill={fill} transform="translate(-6 -6)" />
        {shine}
      </g>
      <path d={d} fill="none" stroke={K} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  )
}

function Eyes({ id, ey, mono }: { id: EyesId; ey: number; mono: boolean }) {
  const L = 96, R = 144
  const W = '#fff'
  switch (id) {
    case 'dots': return <g fill={K}><circle cx={L} cy={ey} r="9.5" /><circle cx={R} cy={ey} r="9.5" /><circle cx={L - 3} cy={ey - 3} r="3" fill={W} /><circle cx={R - 3} cy={ey - 3} r="3" fill={W} /></g>
    case 'big': return (
      <g>
        <circle cx={L} cy={ey} r="16" fill={W} stroke={K} strokeWidth="4" /><circle cx={R} cy={ey} r="16" fill={W} stroke={K} strokeWidth="4" />
        <circle cx={L + 2} cy={ey + 1} r="7.5" fill={K} /><circle cx={R + 2} cy={ey + 1} r="7.5" fill={K} />
        <circle cx={L - 1} cy={ey - 3} r="2.6" fill={W} /><circle cx={R - 1} cy={ey - 3} r="2.6" fill={W} />
      </g>
    )
    case 'visor': return (
      <g>
        <rect x="68" y={ey - 16} width="104" height="32" rx="16" fill={mono ? W : '#2b2862'} stroke={K} strokeWidth="4" />
        <ellipse cx={L} cy={ey} rx="10" ry="7" fill={mono ? W : '#8ff0ff'} stroke={mono ? K : 'none'} strokeWidth="3" />
        <ellipse cx={R} cy={ey} rx="10" ry="7" fill={mono ? W : '#8ff0ff'} stroke={mono ? K : 'none'} strokeWidth="3" />
      </g>
    )
    case 'arcs': return <g stroke={K} strokeWidth="6.5" strokeLinecap="round" fill="none"><path d={`M84 ${ey + 5}Q96 ${ey - 12} 108 ${ey + 5}`} /><path d={`M132 ${ey + 5}Q144 ${ey - 12} 156 ${ey + 5}`} /></g>
    case 'cyclops': return (
      <g>
        <circle cx="120" cy={ey} r="23" fill={W} stroke={K} strokeWidth="4.5" />
        <circle cx="122" cy={ey + 2} r="11" fill={mono ? K : '#2a9fd2'} stroke={K} strokeWidth="3" />
        <circle cx="122" cy={ey + 2} r="5" fill={K} /><circle cx="116" cy={ey - 5} r="3.5" fill={W} />
      </g>
    )
    case 'star': return <g fill={mono ? W : '#ffc93c'} stroke={K} strokeWidth="3.5" strokeLinejoin="round"><path d={star(L, ey, 14)} /><path d={star(R, ey, 14)} /></g>
  }
}

function Mouth({ mood, my, talking, anim, mono }: { mood: Mood; my: number; talking: boolean; anim: boolean; mono: boolean }) {
  const pinkM = mono ? '#fff' : '#ff6b8f'
  const st = { stroke: K, strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  if (talking) return <ellipse className={anim ? 'mk-talk' : undefined} cx="120" cy={my + 4} rx="9" ry="7" fill={pinkM} {...st} />
  switch (mood) {
    case 'happy': return <path d={`M103 ${my}Q120 ${my + 18} 137 ${my}Z`} fill={pinkM} {...st} />
    case 'wow': return <ellipse cx="120" cy={my + 5} rx="8" ry="10" fill={pinkM} {...st} />
    case 'oops': return <path d={`M102 ${my + 6}Q108 ${my + 13} 114 ${my + 6}Q120 ${my - 1} 126 ${my + 6}Q132 ${my + 13} 138 ${my + 5}`} fill="none" {...st} />
    case 'think': return <path d={`M110 ${my + 7}Q120 ${my + 2} 132 ${my + 5}`} fill="none" {...st} />
    case 'sad': return <path d={`M106 ${my + 12}Q120 ${my - 1} 134 ${my + 12}`} fill="none" {...st} />
  }
}

function Antenna({ id, t, trim, anim, mono }: { id: AntId; t: number; trim: string; anim: boolean; mono: boolean }) {
  if (id === 'none') return null
  const base = <rect x="108" y={t - 7} width="24" height="11" rx="4" fill={trim} stroke={K} strokeWidth="4" />
  const stalk = (d: string) => <path d={d} fill="none" stroke={K} strokeWidth={SW} strokeLinecap="round" />
  switch (id) {
    case 'ball': return (
      <g>{stalk(`M120 ${t - 4}V${t - 30}`)}{base}
        {!mono && <circle className={anim ? 'mk-glow' : undefined} cx="120" cy={t - 38} r="18" fill={trim} opacity={anim ? undefined : .35} />}
        <circle cx="120" cy={t - 38} r="10.5" fill={trim} stroke={K} strokeWidth={SW} /><circle cx="116.5" cy={t - 41.5} r="3" fill="#fff" />
      </g>
    )
    case 'bolt': {
      const b = t - 22
      return <g>{stalk(`M120 ${t - 4}V${b}`)}{base}<path className={anim ? 'mk-zap' : undefined} d={`M126 ${b + 2}L108 ${b - 22}H120L113 ${b - 44}L134 ${b - 16}H122Z`} fill={mono ? '#fff' : '#ffc93c'} stroke={K} strokeWidth="4" strokeLinejoin="round" /></g>
    }
    case 'double': return (
      <g>{stalk(`M110 ${t - 2}L96 ${t - 30}`)}{stalk(`M130 ${t - 2}L144 ${t - 30}`)}{base}
        <circle cx="95" cy={t - 34} r="8.5" fill={trim} stroke={K} strokeWidth="4" /><circle cx="145" cy={t - 34} r="8.5" fill={trim} stroke={K} strokeWidth="4" />
      </g>
    )
    case 'prop': return (
      <g>{stalk(`M120 ${t - 4}V${t - 28}`)}{base}
        <g className={anim ? 'mk-spin' : undefined}>
          <ellipse cx="100" cy={t - 32} rx="20" ry="6" fill={trim} stroke={K} strokeWidth="4" />
          <ellipse cx="140" cy={t - 32} rx="20" ry="6" fill={trim} stroke={K} strokeWidth="4" />
        </g>
        <circle cx="120" cy={t - 32} r="6" fill={mono ? '#fff' : '#ff6b6b'} stroke={K} strokeWidth="4" />
      </g>
    )
    case 'flower': {
      const cy = t - 36
      return (
        <g>{stalk(`M120 ${t - 4}Q112 ${t - 18} 120 ${cy}`)}{base}
          <g className={anim ? 'mk-sway' : undefined}>
            {[0, 72, 144, 216, 288].map(a => (
              <circle key={a} cx={120 + Math.cos((a - 90) * Math.PI / 180) * 10} cy={cy + Math.sin((a - 90) * Math.PI / 180) * 10} r="7.5" fill={mono ? '#fff' : '#ff8fcf'} stroke={K} strokeWidth="3.5" />
            ))}
            <circle cx="120" cy={cy} r="6.5" fill={mono ? '#fff' : '#ffc93c'} stroke={K} strokeWidth="3.5" />
          </g>
        </g>
      )
    }
  }
}

/** one arm on the LEFT side; the right one is the same drawing mirrored */
function Arm({ id, sx, main, trim, anim, phase }: { id: ArmsId; sx: number; main: string; trim: string; anim: boolean; phase: number }) {
  const y = 180
  const tube = (d: string, w = 13, color = main) => (
    <>
      <path d={d} stroke={K} strokeWidth={w + SW * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
  const hand = (x: number, yy: number) => <><circle cx={x} cy={yy} r="11.5" fill={trim} stroke={K} strokeWidth={SW} /><circle cx={x - 3.5} cy={yy - 3.5} r="2.8" fill="#fff" opacity=".7" /></>
  switch (id) {
    case 'noodle': return <g>{tube(`M${sx + 4} ${y}Q${sx - 34} ${y - 2} ${sx - 30} ${y + 26}Q${sx - 27} ${y + 48} ${sx - 42} ${y + 56}`)}{hand(sx - 43, y + 58)}</g>
    case 'claw': return (
      <g>{tube(`M${sx + 4} ${y}L${sx - 30} ${y + 36}`)}
        {tube(`M${sx - 30} ${y + 36}Q${sx - 50} ${y + 40} ${sx - 46} ${y + 60}`, 8, trim)}
        {tube(`M${sx - 30} ${y + 36}Q${sx - 22} ${y + 52} ${sx - 32} ${y + 62}`, 8, trim)}
        <circle cx={sx - 30} cy={y + 36} r="8" fill={trim} stroke={K} strokeWidth="4" />
      </g>
    )
    case 'spring': {
      const pts: string[] = []
      for (let i = 0; i <= 7; i++) pts.push(`${sx - 4 - i * 4.4 + (i % 2 ? 7 : -7)} ${y + 2 + i * 7}`)
      return <g>{tube(`M${sx + 4} ${y}L${pts.join('L')}`, 6, '#dfe2ee')}{hand(sx - 34, y + 56)}</g>
    }
    case 'cheer': return (
      <g>
        {anim && <animateTransform attributeName="transform" type="rotate" dur="1.6s" begin={`${phase}s`} repeatCount="indefinite" values={`0 ${sx} ${y};14 ${sx} ${y};-4 ${sx} ${y};14 ${sx} ${y};0 ${sx} ${y}`} />}
        {tube(`M${sx + 4} ${y}Q${sx - 30} ${y - 6} ${sx - 36} ${y - 40}`)}{hand(sx - 37, y - 46)}
      </g>
    )
  }
}

export default function BotArt({ design, mood = 'happy', size = 240, still = false, mono = false, talking = false, label, className }: {
  design: Design; mood?: Mood; size?: number; still?: boolean; mono?: boolean; talking?: boolean
  /** accessible name; leave empty to hide from screen readers */
  label?: string; className?: string
}) {
  const reduce = useReducedMotion()
  const anim = !reduce && !still
  const uid = 'mk' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const c = COLORS[design.main], tr = COLORS[design.trim]
  const main = mono ? '#fff' : c.c, shade = mono ? '#fff' : c.d, trim = mono ? '#fff' : tr.c
  const H = HEAD[design.head], B = BODY[design.body]
  const t = design.acc === 'cap' ? H.top - 22 : H.top
  const ey = H.ey
  const legs = (
    <g stroke={K} strokeWidth={SW} strokeLinejoin="round">
      <rect x="94" y="238" width="16" height="30" rx="5" fill={shade} />
      <rect x="130" y="238" width="16" height="30" rx="5" fill={shade} />
      <path d="M80 284a22 13 0 0 1 44 0z" fill={trim} />
      <path d="M116 284a22 13 0 0 1 44 0z" fill={trim} />
    </g>
  )
  const arm = (side: 0 | 1) => {
    const a = <Arm id={design.arms} sx={B.sx} main={main} trim={trim} anim={anim} phase={side ? -.8 : 0} />
    return side ? <g transform="translate(240 0) scale(-1 1)">{a}</g> : a
  }
  return (
    <svg className={className} width={size} height={size * 1.25} viewBox="0 -14 240 314" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ overflow: 'visible' }}>
      <g className={anim ? 'mk-wobble' : undefined} strokeLinejoin="round" strokeLinecap="round">
        {/* ground shadow */}
        {!mono && <ellipse cx="120" cy="287" rx="66" ry="7" fill={K} opacity=".12" />}
        {legs}
        {design.arms !== 'cheer' && <>{arm(0)}{arm(1)}</>}
        {/* neck */}
        <rect x="106" y="136" width="28" height="24" rx="6" fill={shade} stroke={K} strokeWidth={SW} />
        <Shaded d={B.d} fill={main} shade={shade} uid={uid + 'b'} shine={!mono && <path d="M88 172Q90 164 100 162" stroke="#fff" strokeWidth="5" opacity=".6" fill="none" />} />
        {/* chest screen with a heart */}
        <rect x="99" y="184" width="42" height="30" rx="9" fill={mono ? '#fff' : '#2b2862'} stroke={K} strokeWidth="4" />
        <path className={anim ? 'mk-beat' : undefined} d="M120 207C108 199 108 191 114 190C117 189.6 119 191.5 120 193.5C121 191.5 123 189.6 126 190C132 191 132 199 120 207Z" fill={mono ? '#fff' : trim} stroke={mono ? K : 'none'} strokeWidth="2.5" />
        {design.arms === 'cheer' && <>{arm(0)}{arm(1)}</>}
        {design.acc === 'scarf' && (
          <g fill={trim} stroke={K} strokeWidth="4">
            <path d="M138 156L150 196L134 194Z" />
            <path d="M88 144Q120 162 152 144L155 158Q120 178 85 158Z" />
          </g>
        )}
        {design.acc === 'phones' && <path d={`M44 100Q42 ${H.top - 26} 120 ${H.top - 26}Q198 ${H.top - 26} 196 100`} fill="none" stroke={K} strokeWidth="12" />}
        {design.acc === 'phones' && <path d={`M44 100Q42 ${H.top - 26} 120 ${H.top - 26}Q198 ${H.top - 26} 196 100`} fill="none" stroke={trim} strokeWidth="4" />}
        {/* head */}
        <Shaded d={H.d} fill={main} shade={shade} uid={uid + 'h'} shine={!mono && <path d={`M64 ${ey - 6}Q66 ${ey - 30} 84 ${ey - 38}`} stroke="#fff" strokeWidth="6" opacity=".6" fill="none" />} />
        {design.head === 'tv' && <g fill={trim} stroke={K} strokeWidth="4"><circle cx="37" cy="98" r="8" /><circle cx="203" cy="98" r="8" /></g>}
        {!mono && <><ellipse cx="74" cy={ey + 22} rx="9" ry="5.5" fill="#ff8fcf" opacity=".85" /><ellipse cx="166" cy={ey + 22} rx="9" ry="5.5" fill="#ff8fcf" opacity=".85" /></>}
        <g className={anim && design.eyes !== 'arcs' ? 'mk-blink' : undefined}><Eyes id={design.eyes} ey={ey} mono={mono} /></g>
        <Mouth mood={mood} my={ey + 26} talking={talking} anim={anim} mono={mono} />
        {design.acc === 'glasses' && (
          <g fill="#fff" fillOpacity=".25" stroke={K} strokeWidth="4.5">
            <circle cx="96" cy={ey} r="20" /><circle cx="144" cy={ey} r="20" /><path d={`M116 ${ey - 2}Q120 ${ey - 7} 124 ${ey - 2}`} fill="none" />
          </g>
        )}
        {design.acc === 'phones' && <g fill={trim} stroke={K} strokeWidth="4.5"><rect x="30" y="78" width="22" height="40" rx="9" /><rect x="188" y="78" width="22" height="40" rx="9" /></g>}
        {design.acc === 'cap' && (
          <g fill={trim} stroke={K} strokeWidth="4.5" strokeLinejoin="round">
            <path d={`M150 ${H.top + 8}Q190 ${H.top + 2} 198 ${H.top + 16}Q172 ${H.top + 22} 148 ${H.top + 18}Z`} />
            <path d={`M76 ${H.top + 16}Q76 ${H.top - 24} 120 ${H.top - 24}Q164 ${H.top - 24} 164 ${H.top + 16}Q120 ${H.top + 6} 76 ${H.top + 16}Z`} />
          </g>
        )}
        {design.acc === 'bowtie' && (
          <g fill={trim} stroke={K} strokeWidth="4" strokeLinejoin="round">
            <path d="M120 152L98 141V163Z" /><path d="M120 152L142 141V163Z" /><circle cx="120" cy="152" r="6" />
          </g>
        )}
        <Antenna id={design.antenna} t={t} trim={trim} anim={anim} mono={mono} />
        {/* mood extras */}
        {mood === 'oops' && <path d={`M196 ${ey - 40}Q206 ${ey - 24} 201 ${ey - 18}A7 7 0 1 1 191 ${ey - 18}Q186 ${ey - 24} 196 ${ey - 40}Z`} fill={mono ? '#fff' : '#bdefff'} stroke={K} strokeWidth="3.5" />}
        {mood === 'wow' && <g fill={mono ? '#fff' : '#ffc93c'} stroke={K} strokeWidth="3.5"><path d={star(28, 50, 11)} /><path d={star(212, 64, 8)} /><path d={star(204, 34, 5)} /></g>}
        {mood === 'think' && <g fill="#fff" stroke={K} strokeWidth="3.5"><circle cx="196" cy="40" r="4.5" /><circle cx="208" cy="26" r="6" /><circle cx="224" cy="10" r="8" /></g>}
      </g>
    </svg>
  )
}
