import { CONF_INDEX, QUESTIONS, SCORED } from './questions'

/* =========================================================
   BRAIN CHECK storage. Everything lives in this browser only
   (localStorage 'thinkfirst.quiz'). Nothing is sent anywhere.
   ========================================================= */
export type Phase = 'before' | 'after'
export type Mode = 'me' | 'class'
/** a = one answer per question: option index, or stars 1..5 for the confidence question */
export type Attempt = { a: (number | null)[]; score: number; conf: number; at: string }
export type Draft = { mode: Mode; phase: Phase; idx: number; a: (number | null)[]; at: string }
export type QuizData = {
  v: 1
  me: { before?: Attempt; after?: Attempt }
  teacher: boolean
  cls: { phase: Phase; before: Attempt[]; after: Attempt[] }
  draft?: Draft
}

export const STORE_KEY = 'thinkfirst.quiz'

export const empty = (): QuizData => ({ v: 1, me: {}, teacher: false, cls: { phase: 'before', before: [], after: [] } })

export function loadQuiz(): QuizData {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (!raw || raw.v !== 1) return empty()
    const e = empty()
    return {
      ...e, ...raw,
      me: raw.me ?? {},
      cls: { ...e.cls, ...(raw.cls ?? {}), before: raw.cls?.before ?? [], after: raw.cls?.after ?? [] },
    }
  } catch { return empty() }
}

export function saveQuiz(d: QuizData) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(d)) } catch { /* private mode: keep going in memory */ }
}

export const blankAnswers = () => QUESTIONS.map(() => null as number | null)

export const isRight = (qi: number, v: number | null | undefined) => {
  const c = QUESTIONS[qi].correct
  return !!c && v != null && c.includes(v)
}

export function scoreOf(a: (number | null)[]) {
  return SCORED.reduce((s, qi) => s + (isRight(qi, a[qi]) ? 1 : 0), 0)
}

export function finish(a: (number | null)[]): Attempt {
  return { a: [...a], score: scoreOf(a), conf: a[CONF_INDEX] ?? 0, at: new Date().toISOString() }
}

/* ---------- class statistics ---------- */
const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)

export function pctRight(rows: Attempt[], qi: number): number | null {
  const answered = rows.filter(r => r.a[qi] != null)
  if (!answered.length) return null
  return Math.round((answered.filter(r => isRight(qi, r.a[qi])).length / answered.length) * 100)
}

export function classStats(rows: Attempt[]) {
  return {
    n: rows.length,
    score: avg(rows.map(r => r.score)),
    conf: avg(rows.filter(r => r.conf > 0).map(r => r.conf)),
  }
}

/** how many children picked each option of question qi */
export function tally(rows: Attempt[], qi: number) {
  const counts = QUESTIONS[qi].opts.map(() => 0)
  rows.forEach(r => { const v = r.a[qi]; if (v != null && v >= 0 && v < counts.length) counts[v]++ })
  return counts
}

/* ---------- CSV export: child_no, phase, q1..q9, score ---------- */
const cell = (s: string | number) => {
  const t = String(s)
  return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
}

export function toCsv(cls: QuizData['cls']) {
  const head = ['child_no', 'phase', ...QUESTIONS.map(q => q.id), 'score']
  const lines = [head.join(',')]
  for (const phase of ['before', 'after'] as Phase[]) {
    cls[phase].forEach((r, i) => {
      const qs = QUESTIONS.map((q, qi) => {
        const v = r.a[qi]
        if (v == null) return ''
        return q.kind === 'stars' ? v : q.opts[v]?.label ?? ''
      })
      lines.push([i + 1, phase, ...qs, r.score].map(cell).join(','))
    })
  }
  return lines.join('\r\n') + '\r\n'
}

export function downloadCsv(cls: QuizData['cls']) {
  const blob = new Blob([toCsv(cls)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `brain-check-class-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
