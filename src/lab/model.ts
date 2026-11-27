/* =========================================================
   BOLT'S TINY BRAIN: a real (very small) learning model.
   Every card has 3 simple features: colour, shape, size.
   Bolt counts how often each feature showed up in "fruit" vs "not fruit"
   (a feature-count / naive Bayes model with +1 smoothing) and adds up the votes.
   It ONLY knows what the child shows it, so skewed examples make skewed rules.
   ========================================================= */
export type Label = 'fruit' | 'not'
export type Feat = 'colour' | 'shape' | 'size' | 'grows'
export type Card = { id: string; emoji: string; name: string; colour: string; shape: string; size: string; grows: string; truth: Label }

export const FEATS: Feat[] = ['colour', 'shape', 'size', 'grows']
export const VALUES: Record<Feat, string[]> = {
  colour: ['red', 'green', 'yellow', 'orange', 'purple', 'brown', 'blue', 'white'],
  shape: ['round', 'pointy', 'long', 'flat', 'bumpy'],
  size: ['tiny', 'small', 'big'],
  grows: ['on a plant', 'not on a plant'],
}
export const SWATCH: Record<string, string> = {
  red: '#ff6b6b', green: '#3ddc97', yellow: '#ffc93c', orange: '#ff9f43', purple: '#8b5cf6', brown: '#a0703c', blue: '#4cc9f0', white: '#ffffff',
}

const c = (id: string, emoji: string, name: string, colour: string, shape: string, size: string, truth: Label, plant = truth === 'fruit'): Card =>
  ({ id, emoji, name, colour, shape, size, grows: plant ? 'on a plant' : 'not on a plant', truth })

/** Box 1: the "starter box". Only red fruit, only green non-fruit. Skewed on purpose. */
export const STARTER: Card[] = [
  c('apple', '🍎', 'Red apple', 'red', 'round', 'small', 'fruit'),
  c('frog', '🐸', 'Frog', 'green', 'round', 'small', 'not'),
  c('strawberry', '🍓', 'Strawberry', 'red', 'pointy', 'small', 'fruit'),
  c('leaf', '🍃', 'Leaf', 'green', 'flat', 'small', 'not', true),
  c('cherries', '🍒', 'Cherries', 'red', 'round', 'tiny', 'fruit'),
  c('broccoli', '🥦', 'Broccoli', 'green', 'bumpy', 'small', 'not', true),
]

/** Bolt's exam: brand new cards it has never seen. */
export const EXAM: Card[] = [
  c('greenapple', '🍏', 'Green apple', 'green', 'round', 'small', 'fruit'),
  c('firetruck', '🚒', 'Fire engine', 'red', 'long', 'big', 'not'),
  c('banana', '🍌', 'Banana', 'yellow', 'long', 'small', 'fruit'),
  c('grapes', '🍇', 'Grapes', 'purple', 'round', 'tiny', 'fruit'),
  c('balloon', '🎈', 'Balloon', 'red', 'round', 'big', 'not'),
  c('watermelon', '🍉', 'Watermelon', 'green', 'round', 'big', 'fruit'),
]

/** Box 2: lots of different examples to fix Bolt's rules. */
export const VARIETY: Card[] = [
  c('pear', '🍐', 'Pear', 'green', 'round', 'small', 'fruit'),
  c('car', '🚗', 'Red car', 'red', 'long', 'big', 'not'),
  c('lemon', '🍋', 'Lemon', 'yellow', 'round', 'small', 'fruit'),
  c('rose', '🌹', 'Rose', 'red', 'pointy', 'small', 'not', true),
  c('melon', '🍈', 'Melon', 'green', 'round', 'big', 'fruit'),
  c('ball', '⚽', 'Football', 'white', 'round', 'small', 'not'),
  c('mango', '🥭', 'Mango', 'orange', 'round', 'small', 'fruit'),
  c('ladybird', '🐞', 'Ladybird', 'red', 'round', 'tiny', 'not'),
  c('pineapple', '🍍', 'Pineapple', 'yellow', 'bumpy', 'big', 'fruit'),
  c('cactus', '🌵', 'Cactus', 'green', 'long', 'big', 'not', true),
  c('blueberry', '🫐', 'Blueberries', 'blue', 'round', 'tiny', 'fruit'),
  c('rocket', '🚀', 'Rocket', 'white', 'long', 'big', 'not'),
  c('coconut', '🥥', 'Coconut', 'brown', 'round', 'big', 'fruit'),
  c('teddy', '🧸', 'Teddy bear', 'brown', 'round', 'small', 'not'),
]

export type Example = { card: Card; label: Label }
export type Counts = Record<Feat, Record<string, { fruit: number; not: number }>>

export function count(examples: Example[]): Counts {
  const out = { colour: {}, shape: {}, size: {}, grows: {} } as Counts
  for (const { card, label } of examples) {
    for (const f of FEATS) {
      const v = card[f]
      const slot = out[f][v] ?? (out[f][v] = { fruit: 0, not: 0 })
      slot[label]++
    }
  }
  return out
}

export type Vote = { feat: Feat; value: string; weight: number; fruit: number; not: number }
export type Guess = { label: Label | 'unsure'; score: number; sure: number; votes: Vote[] }

/** Naive Bayes style vote: each feature pushes towards fruit (+) or not fruit (-). */
export function predict(examples: Example[], card: Card): Guess {
  const nF = examples.filter(e => e.label === 'fruit').length
  const nN = examples.length - nF
  const k = count(examples)
  const votes: Vote[] = FEATS.map(f => {
    const v = card[f]
    const s = k[f][v] ?? { fruit: 0, not: 0 }
    const V = VALUES[f].length
    const pF = (s.fruit + 1) / (nF + V)
    const pN = (s.not + 1) / (nN + V)
    return { feat: f, value: v, weight: Math.log(pF / pN), fruit: s.fruit, not: s.not }
  })
  const score = votes.reduce((a, b) => a + b.weight, 0)
  const p = 1 / (1 + Math.exp(-score * 1.6))
  const label: Guess['label'] = examples.length === 0 || Math.abs(score) < 0.12 ? 'unsure' : score > 0 ? 'fruit' : 'not'
  return { label, score, sure: Math.round(Math.max(p, 1 - p) * 100), votes }
}

/** Plain-words rules Bolt "believes", for the live panel. */
export function rules(examples: Example[]): { text: string; label: Label; n: number; feat: Feat; value: string }[] {
  const k = count(examples)
  const out: { text: string; label: Label; n: number; feat: Feat; value: string }[] = []
  for (const f of FEATS) {
    for (const [v, s] of Object.entries(k[f])) {
      const n = s.fruit + s.not
      if (n < 2) continue
      if (s.fruit === n) out.push({ text: `${cap(v)} things are fruit`, label: 'fruit', n, feat: f, value: v })
      else if (s.not === n) out.push({ text: `${cap(v)} things are NOT fruit`, label: 'not', n, feat: f, value: v })
    }
  }
  return out.sort((a, b) => b.n - a.n)
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
