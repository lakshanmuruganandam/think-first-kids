import type { Who } from '../characters'
import type { Mood } from '../core'

/* =========================================================
   BRAIN CHECK questions. The same 9 screens are used BEFORE and AFTER.
   q1, q2 = about the child (not scored). q3 to q8 = scored. q9 = confidence stars.
   Order and option order must never change: stored answers and CSV exports
   use these indexes.
   ========================================================= */
export type Opt = { label: string; emoji: string }
export type Question = {
  id: string
  who: Who
  mood: Mood
  text: string
  kind: 'choice' | 'stars'
  opts: Opt[]
  /** indexes of correct options; null = not scored */
  correct: number[] | null
  /** short topic name for teacher charts */
  short: string
  explain?: { right: string; why: string; link: string; linkLabel: string }
}

const YES: Opt = { label: 'Yes', emoji: '👍' }
const NO: Opt = { label: 'No', emoji: '👎' }
const UNSURE: Opt = { label: 'Not sure', emoji: '🤔' }
const AGREE: Opt = { label: 'Agree', emoji: '🙋' }
const DISAGREE: Opt = { label: 'Disagree', emoji: '🙅' }

export const QUESTIONS: Question[] = [
  {
    id: 'q1', who: 'bolt', mood: 'happy', kind: 'choice', short: 'Used AI before',
    text: 'Hi! Have you ever used an AI chatbot or an AI app?',
    opts: [YES, NO, UNSURE], correct: null,
  },
  {
    id: 'q2', who: 'brainy', mood: 'think', kind: 'choice', short: 'Where they meet AI',
    text: 'Where do you meet AI the most?',
    opts: [
      { label: 'Phone apps', emoji: '📱' }, { label: 'Videos', emoji: '📺' }, { label: 'Games', emoji: '🎮' },
      { label: 'School work', emoji: '📚' }, { label: 'Other', emoji: '✨' },
    ],
    correct: null,
  },
  {
    id: 'q3', who: 'bolt', mood: 'oops', kind: 'choice', short: 'AI is always right?',
    text: 'True or not? "AI answers are always correct."',
    opts: [AGREE, UNSURE, DISAGREE], correct: [2],
    explain: {
      right: 'Disagree is right.',
      why: 'AI guesses the next words from patterns. It can sound very sure and still be wrong. So your brain checks.',
      link: '/meet', linkLabel: 'Level 1: Meet the Machine',
    },
  },
  {
    id: 'q4', who: 'brainy', mood: 'think', kind: 'choice', short: 'Copy homework from AI?',
    text: 'True or not? "It is fine to copy homework answers from AI."',
    opts: [AGREE, UNSURE, DISAGREE], correct: [2],
    explain: {
      right: 'Disagree is right.',
      why: 'Homework is gym for your brain. Think first, then use AI like a coach, not a copy machine. If you use it, tell your teacher how.',
      link: '/wise', linkLabel: 'Level 3: Be AI Wise',
    },
  },
  {
    id: 'q5', who: 'ollie', mood: 'think', kind: 'choice', short: 'Share name, address, school?',
    text: 'Should you tell an AI app your name, your address or your school?',
    opts: [YES, NO, UNSURE], correct: [1],
    explain: {
      right: 'No is right.',
      why: 'Keep your name, address, school, passwords and face photos private. Deleting a chat does not always mean it is gone.',
      link: '/wise', linkLabel: 'Level 3: Be AI Wise',
    },
  },
  {
    id: 'q6', who: 'ollie', mood: 'think', kind: 'choice', short: 'Strange answer: check or ask',
    text: 'An AI answer looks strange. What would you do?',
    opts: [
      { label: 'Trust it', emoji: '🙈' }, { label: 'Check another source', emoji: '🔍' }, { label: 'Ask a grown-up', emoji: '🧑‍🏫' },
    ],
    correct: [1, 2],
    explain: {
      right: 'Checking and asking a grown-up are both right.',
      why: 'Ask, check, compare. Look in a book, a trusted website or ask a teacher before you believe it.',
      link: '/wise', linkLabel: 'Level 3: Be AI Wise',
    },
  },
  {
    id: 'q7', who: 'bolt', mood: 'wow', kind: 'choice', short: 'AI pictures can look real?',
    text: 'Can a picture or a video made by AI look real?',
    opts: [YES, NO, UNSURE], correct: [0],
    explain: {
      right: 'Yes is right.',
      why: 'AI can make fake pictures, videos and voices that look real. Stop and check before you share. Fake pictures hurt real people, so tell a grown-up if you see one.',
      link: '/wrong', linkLabel: 'Level 2: When AI Goes Wrong',
    },
  },
  {
    id: 'q8', who: 'brainy', mood: 'think', kind: 'choice', short: 'Chatbot a real friend?',
    text: 'Is a chatbot a real friend who cares about you?',
    opts: [YES, NO, UNSURE], correct: [1],
    explain: {
      right: 'No is right.',
      why: 'A chatbot is a computer program. It can sound kind, but it cannot care like a person. When you feel worried, talk to a real person you trust.',
      link: '/wrong', linkLabel: 'Level 2: When AI Goes Wrong',
    },
  },
  {
    id: 'q9', who: 'brainy', mood: 'happy', kind: 'stars', short: 'Confidence',
    text: 'Last one! How sure do you feel about using AI safely?',
    opts: [
      { label: 'Not yet', emoji: '⭐' }, { label: 'A little', emoji: '⭐' }, { label: 'Sort of', emoji: '⭐' },
      { label: 'Quite sure', emoji: '⭐' }, { label: 'Super sure', emoji: '⭐' },
    ],
    correct: null,
  },
]

export const SCORED = QUESTIONS.map((q, i) => (q.correct ? i : -1)).filter(i => i >= 0)
export const MAX_SCORE = SCORED.length
export const CONF_INDEX = QUESTIONS.findIndex(q => q.kind === 'stars')
