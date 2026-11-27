/* Deterministic generators: the same seed always gives the same sheet,
   so every printed copy in a class matches the answer key. */

export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(arr: T[], seed: number): T[] {
  const r = rng(seed)
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export type Placed = { word: string; r: number; c: number; dr: number; dc: number }
export type WordSearch = { size: number; grid: string[][]; placed: Placed[]; used: boolean[][] }

/** Kid-friendly word search: words run right, down or diagonally down-right (never backwards). */
export function makeWordSearch(words: string[], size = 13, seed = 2026): WordSearch {
  const dirs = [[0, 1], [1, 0], [1, 1]]
  for (let attempt = 0; attempt < 200; attempt++) {
    const r = rng(seed + attempt)
    const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''))
    const placed: Placed[] = []
    let ok = true
    const sorted = words.slice().sort((a, b) => b.length - a.length)
    for (const word of sorted) {
      let done = false
      for (let t = 0; t < 400 && !done; t++) {
        const [dr, dc] = dirs[Math.floor(r() * dirs.length)]
        const maxR = size - (dr ? word.length : 1)
        const maxC = size - (dc ? word.length : 1)
        const r0 = Math.floor(r() * (maxR + 1))
        const c0 = Math.floor(r() * (maxC + 1))
        let fits = true
        for (let i = 0; i < word.length; i++) {
          const ch = grid[r0 + dr * i][c0 + dc * i]
          if (ch && ch !== word[i]) { fits = false; break }
        }
        if (!fits) continue
        for (let i = 0; i < word.length; i++) grid[r0 + dr * i][c0 + dc * i] = word[i]
        placed.push({ word, r: r0, c: c0, dr, dc })
        done = true
      }
      if (!done) { ok = false; break }
    }
    if (!ok) continue
    const used = grid.map(row => row.map(ch => ch !== ''))
    const A = 'ABCDEFGHIJKLMNOPRSTUVWY'
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!grid[y][x]) grid[y][x] = A[Math.floor(r() * A.length)]
    return { size, grid, placed, used }
  }
  throw new Error('word search could not be built')
}

/** Bingo cards: 24 words + a free square in the middle. */
export function makeBingo<T>(pool: T[], variant: number): (T | null)[] {
  const pick = shuffle(pool, 7001 + variant * 97).slice(0, 24)
  return [...pick.slice(0, 12), null, ...pick.slice(12)]
}
