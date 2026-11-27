/* =========================================================
   MAKE: the bot's parts, colours, names and the saved shape.
   Everything here is plain data so the art, the wizard and the card agree.
   ========================================================= */

export type HeadId = 'round' | 'box' | 'tv' | 'dome' | 'hex'
export type EyesId = 'dots' | 'big' | 'visor' | 'arcs' | 'cyclops' | 'star'
export type AntId = 'none' | 'ball' | 'bolt' | 'double' | 'prop' | 'flower'
export type BodyId = 'box' | 'barrel' | 'bell' | 'capsule'
export type ArmsId = 'noodle' | 'claw' | 'spring' | 'cheer'
export type AccId = 'none' | 'bowtie' | 'cap' | 'phones' | 'glasses' | 'scarf'
export type ColorId = 'sky' | 'mint' | 'coral' | 'sun' | 'grape' | 'pink' | 'lime' | 'silver'

export type Design = { head: HeadId; eyes: EyesId; antenna: AntId; body: BodyId; arms: ArmsId; acc: AccId; main: ColorId; trim: ColorId }
export type MyBot = { v: 1; design: Design; name: string; training: string[]; rules: string[]; creator: string; savedAt?: number }

export const COLORS: Record<ColorId, { name: string; c: string; d: string }> = {
  sky: { name: 'Sky blue', c: '#4cc9f0', d: '#2a9fd2' },
  mint: { name: 'Mint', c: '#3ddc97', d: '#22b77a' },
  coral: { name: 'Coral', c: '#ff6b6b', d: '#e04848' },
  sun: { name: 'Sunny yellow', c: '#ffc93c', d: '#e6a817' },
  grape: { name: 'Grape', c: '#8b5cf6', d: '#6a3fd8' },
  pink: { name: 'Bubblegum', c: '#ff8fcf', d: '#ee5fa8' },
  lime: { name: 'Lime', c: '#b8f35a', d: '#8bcf35' },
  silver: { name: 'Silver', c: '#dfe2ee', d: '#aeb2c6' },
}
export const COLOR_IDS = Object.keys(COLORS) as ColorId[]

type Opt<T extends string> = { id: T; name: string }
export const HEADS: Opt<HeadId>[] = [
  { id: 'round', name: 'Round' }, { id: 'box', name: 'Boxy' }, { id: 'tv', name: 'TV screen' }, { id: 'dome', name: 'Dome' }, { id: 'hex', name: 'Hexagon' },
]
export const EYES: Opt<EyesId>[] = [
  { id: 'dots', name: 'Dot eyes' }, { id: 'big', name: 'Big eyes' }, { id: 'visor', name: 'Visor' }, { id: 'arcs', name: 'Smiley eyes' }, { id: 'cyclops', name: 'One big eye' }, { id: 'star', name: 'Star eyes' },
]
export const ANTENNAS: Opt<AntId>[] = [
  { id: 'none', name: 'No antenna' }, { id: 'ball', name: 'Glow ball' }, { id: 'bolt', name: 'Lightning' }, { id: 'double', name: 'Double' }, { id: 'prop', name: 'Propeller' }, { id: 'flower', name: 'Flower' },
]
export const BODIES: Opt<BodyId>[] = [
  { id: 'box', name: 'Box body' }, { id: 'barrel', name: 'Barrel' }, { id: 'bell', name: 'Bell' }, { id: 'capsule', name: 'Capsule' },
]
export const ARMS: Opt<ArmsId>[] = [
  { id: 'noodle', name: 'Noodle arms' }, { id: 'claw', name: 'Claw arms' }, { id: 'spring', name: 'Spring arms' }, { id: 'cheer', name: 'Cheering arms' },
]
export const ACCS: Opt<AccId>[] = [
  { id: 'none', name: 'Nothing' }, { id: 'bowtie', name: 'Bow tie' }, { id: 'cap', name: 'Cap' }, { id: 'phones', name: 'Headphones' }, { id: 'glasses', name: 'Glasses' }, { id: 'scarf', name: 'Scarf' },
]

export type PartKey = 'head' | 'eyes' | 'antenna' | 'body' | 'arms' | 'acc'
export const SHELVES: { key: PartKey; label: string; icon: string; opts: Opt<string>[] }[] = [
  { key: 'head', label: 'Head', icon: '🙂', opts: HEADS },
  { key: 'eyes', label: 'Eyes', icon: '👀', opts: EYES },
  { key: 'antenna', label: 'Antenna', icon: '📡', opts: ANTENNAS },
  { key: 'body', label: 'Body', icon: '🔋', opts: BODIES },
  { key: 'arms', label: 'Arms', icon: '💪', opts: ARMS },
  { key: 'acc', label: 'Extra', icon: '🎀', opts: ACCS },
]
export const partName = (key: PartKey, id: string) => SHELVES.find(s => s.key === key)?.opts.find(o => o.id === id)?.name ?? id

export const DEFAULT_DESIGN: Design = { head: 'round', eyes: 'big', antenna: 'ball', body: 'box', arms: 'noodle', acc: 'bowtie', main: 'sky', trim: 'sun' }

const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)]
export function randomDesign(): Design {
  const main = pick(COLOR_IDS)
  let trim = pick(COLOR_IDS)
  while (trim === main) trim = pick(COLOR_IDS)
  return {
    head: pick(HEADS).id, eyes: pick(EYES).id, antenna: pick(ANTENNAS).id, body: pick(BODIES).id,
    arms: pick(ARMS).id, acc: pick(ACCS).id, main, trim,
  }
}

/* ---------- names: letters and spaces only, 16 characters at most ---------- */
const NAME_A = ['Zippy', 'Pip', 'Robo', 'Sparky', 'Nova', 'Mango', 'Chai', 'Kiwi', 'Boop', 'Pixel', 'Sunny', 'Coco', 'Jelly', 'Tinku', 'Bubbles', 'Captain', 'Doctor', 'Super', 'Little', 'Mister', 'Lady', 'Jumbo', 'Appu', 'Laddu']
const NAME_B = ['Bot', 'Beep', 'Tron', 'Gizmo', 'Whirr', 'Zoom', 'Blip', 'Buzz', 'Widget', 'Dot', 'Bolts', 'Clank', 'Bleep', 'Spark', 'Noodle', 'Wiggles']
export const NAME_MAX = 16
export function cleanName(s: string) {
  return s.replace(/[^\p{L}\p{M} ]/gu, '').replace(/ {2,}/g, ' ').replace(/^ +/, '').slice(0, NAME_MAX)
}
export function randomName(not?: string) {
  for (let i = 0; i < 40; i++) {
    const n = `${pick(NAME_A)} ${pick(NAME_B)}`
    if (n.length <= NAME_MAX && n !== not) return n
  }
  return 'Robo Beep'
}

/* ---------- saving to this device ---------- */
export const SAVE_KEY = 'thinkfirst.mybot.v1'
const ok = <T extends string>(v: unknown, opts: readonly { id: T }[], fb: T): T => (opts.some(o => o.id === v) ? (v as T) : fb)
export function loadBot(): MyBot | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const b = JSON.parse(raw)
    if (!b || typeof b !== 'object' || !b.design) return null
    const d = b.design
    const colors = COLOR_IDS.map(id => ({ id }))
    const design: Design = {
      head: ok(d.head, HEADS, DEFAULT_DESIGN.head), eyes: ok(d.eyes, EYES, DEFAULT_DESIGN.eyes), antenna: ok(d.antenna, ANTENNAS, DEFAULT_DESIGN.antenna),
      body: ok(d.body, BODIES, DEFAULT_DESIGN.body), arms: ok(d.arms, ARMS, DEFAULT_DESIGN.arms), acc: ok(d.acc, ACCS, DEFAULT_DESIGN.acc),
      main: ok(d.main, colors, DEFAULT_DESIGN.main), trim: ok(d.trim, colors, DEFAULT_DESIGN.trim),
    }
    const strs = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : [])
    return {
      v: 1, design, name: cleanName(String(b.name ?? '')) || 'Robo Beep', training: strs(b.training), rules: strs(b.rules),
      creator: cleanName(String(b.creator ?? '')), savedAt: typeof b.savedAt === 'number' ? b.savedAt : undefined,
    }
  } catch { return null }
}
export function saveBot(b: MyBot): boolean {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...b, savedAt: Date.now() })); return true } catch { return false }
}

/** a stable "model number" for the ID card, from the design + name */
export function modelNo(b: { design: Design; name: string }) {
  const s = JSON.stringify(b.design) + b.name
  let h = 7
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return `TF-${1000 + (h % 9000)}`
}
