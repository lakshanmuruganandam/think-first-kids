import type { ReactNode } from 'react'
import { Cite, type Mood } from '../core'
import type { Who } from '../characters'

/* =========================================================
   STORY MODE: four short choose-your-own-adventure comics.
   Battery budget: 3 + 2 + 2 + 3 = 10 (one charge per episode, on the good choice).
   Facts on the end cards come only from the fellows' research, each with a Cite.
   ========================================================= */
export type SceneId = 'homeNight' | 'homeDay' | 'class' | 'library' | 'ground' | 'board' | 'zapSun' | 'zapPink' | 'zapMint' | 'zapSky'
export type Speaker = Who | 'amma' | 'teacher' | 'meera'
export type Say = { who: Speaker; text: string; kind?: 'say' | 'think' | 'shout' }
export type PropT =
  | { prop: 'paper'; title: string; lines: string[]; stamp?: string; stampColor?: string; tone?: 'neat' | 'messy' }
  | { prop: 'phone'; app: string; msgs: { from: 'bot' | 'me'; text: string }[] }
  | { prop: 'moon' }
  | { prop: 'picks'; fixed?: boolean }
export type Actor = { who: Who; mood?: Mood; crown?: boolean; cape?: boolean; wave?: boolean }
export type PanelT = {
  scene: SceneId
  caption?: string
  say?: Say[]
  stage: (Actor | PropT)[]
  sfx?: { text: string; color?: string; side?: 'l' | 'r' }
  /** a big step label stamped on the corner, e.g. "1 ASK" */
  stamp?: string
  wide?: boolean
}
export type Option = { label: string; emoji: string; good: boolean; branch: PanelT[] }
export type Episode = {
  id: string
  n: number
  title: string
  place: string
  color: string
  coverScene: SceneId
  coverWho: Who
  coverMood: Mood
  coverSfx: string
  teaser: string
  panels: PanelT[]
  question: string
  options: Option[]
  lesson: string
  badge: string
  fact: ReactNode
  charge: number
  chargeMsg: string
}

export const isActor = (s: Actor | PropT): s is Actor => 'who' in s

export const SPEAKER: Record<Speaker, { name: string; color: string }> = {
  bolt: { name: 'Bolt', color: 'var(--sky)' },
  brainy: { name: 'Brainy', color: 'var(--pink)' },
  ollie: { name: 'Ollie', color: 'var(--lime)' },
  amma: { name: 'Amma', color: 'var(--coral)' },
  teacher: { name: 'Teacher', color: 'var(--grape)' },
  meera: { name: 'Meera', color: 'var(--sun)' },
}

const TEST_DAY = 'Next morning. Test time!'

export const EPISODES: Episode[] = [
  /* ---------------- 1. THE HOMEWORK SHORTCUT ---------------- */
  {
    id: 'homework', n: 1, title: 'The Homework Shortcut', place: 'Home and school', color: 'var(--sun)',
    coverScene: 'homeNight', coverWho: 'bolt', coverMood: 'wow', coverSfx: 'ZAP!',
    teaser: 'Bolt can finish your homework in two seconds. Should it?',
    panels: [
      {
        scene: 'homeNight', caption: 'Monday night. Your science homework is due tomorrow.',
        say: [{ who: 'brainy', kind: 'think', text: 'Hmm. Plants and sunlight... where do I even start?' }],
        stage: [{ who: 'brainy', mood: 'think' }, { prop: 'paper', title: 'Science homework', lines: ['Why do plants need sunlight?', '', ''] }],
      },
      {
        scene: 'homeNight',
        say: [{ who: 'bolt', text: "Hi! I'm Bolt. I can write the WHOLE page for you. Two seconds!" }],
        stage: [{ who: 'brainy', mood: 'wow' }, { who: 'bolt', mood: 'happy', wave: true }],
        sfx: { text: 'ZAP!', color: 'var(--sky)', side: 'l' },
      },
      {
        scene: 'zapSun',
        say: [{ who: 'bolt', text: 'Ta-da! A perfect page. Just copy it!' }],
        stage: [{ prop: 'paper', title: 'Science homework', tone: 'neat', lines: ['Plants need sunlight to', 'make food. This is called', 'photosynthesis...'], stamp: 'PERFECT?', stampColor: 'var(--sun)' }, { who: 'bolt', mood: 'wow' }],
        sfx: { text: 'WHOOSH!', color: 'var(--pink)', side: 'l' },
      },
      {
        scene: 'homeNight',
        say: [
          { who: 'ollie', text: 'Hoo! Remember: tomorrow there is a small test in class. No helpers allowed.' },
          { who: 'brainy', text: 'Oh no. A test!' },
        ],
        stage: [{ who: 'brainy', mood: 'oops' }, { who: 'ollie', mood: 'think' }],
        sfx: { text: 'GULP!', color: 'var(--coral)' },
      },
      {
        scene: 'homeNight', caption: 'You are the boss. Bolt is the helper. So who decides?', wide: true,
        say: [{ who: 'brainy', kind: 'think', text: 'I am the boss of my brain. What should I do?' }],
        stage: [{ who: 'bolt', mood: 'happy' }, { who: 'brainy', mood: 'think', crown: true }, { who: 'ollie', mood: 'think' }],
      },
    ],
    question: "Bolt's page looks perfect. What do you do?",
    options: [
      {
        label: "Copy Bolt's page. It looks perfect!", emoji: '📋', good: false,
        branch: [
          {
            scene: 'class', caption: TEST_DAY,
            say: [{ who: 'brainy', text: 'I copied a whole page... but I cannot remember any of it!' }],
            stage: [{ who: 'brainy', mood: 'sad' }, { prop: 'paper', title: 'Small test', lines: ['Why do plants need sunlight?', '?', '?'], stamp: '?', stampColor: 'var(--coral)' }],
            sfx: { text: 'BLANK!', color: 'var(--coral)', side: 'l' },
          },
          {
            scene: 'class',
            say: [{ who: 'ollie', text: 'Copying felt fast, but your brain did not get to practise. That is okay. We can rewind!' }],
            stage: [{ who: 'brainy', mood: 'think' }, { who: 'ollie', mood: 'happy' }],
            sfx: { text: 'HOO!', color: 'var(--lime)' },
          },
        ],
      },
      {
        label: 'Try it myself first. Then ask Bolt for a hint.', emoji: '✏️', good: true,
        branch: [
          {
            scene: 'homeNight', caption: 'You write what YOU think first.',
            say: [{ who: 'brainy', text: 'My guess: plants use sunlight to make their food!' }],
            stage: [{ who: 'brainy', mood: 'think' }, { prop: 'paper', title: 'Science homework', tone: 'messy', lines: ['Plants use sunlight', 'to make food?', '(my own guess!)'] }],
            sfx: { text: 'SCRIBBLE!', color: 'var(--mint)', side: 'l' },
          },
          {
            scene: 'homeNight',
            say: [
              { who: 'bolt', text: 'Great start! Here is a hint: look up the word "photosynthesis".' },
              { who: 'brainy', text: 'Photo... what? I will find out!' },
            ],
            stage: [{ who: 'bolt', mood: 'happy' }, { who: 'brainy', mood: 'wow' }],
            sfx: { text: 'DING!', color: 'var(--sun)' },
          },
          {
            scene: 'class', caption: TEST_DAY,
            say: [{ who: 'brainy', text: 'I remember it, because I did the thinking!' }],
            stage: [{ who: 'brainy', mood: 'happy', cape: true }, { prop: 'paper', title: 'Small test', lines: ['Plants use sunlight', 'to make food. It is', 'photosynthesis!'], stamp: 'GREAT!' }],
            sfx: { text: 'YES!', color: 'var(--mint)', side: 'l' },
          },
        ],
      },
      {
        label: 'Ask Bolt for the answer, then check it.', emoji: '🔍', good: false,
        branch: [
          {
            scene: 'homeNight',
            say: [{ who: 'ollie', text: 'Checking is a great habit! But reading an answer is not the same as working it out.' }],
            stage: [{ who: 'brainy', mood: 'think' }, { who: 'ollie', mood: 'happy' }],
            sfx: { text: 'HMM...', color: 'var(--lime)', side: 'l' },
          },
          {
            scene: 'class', caption: TEST_DAY,
            say: [{ who: 'brainy', text: 'I read it, but my brain skipped the workout. Rewind, please!' }],
            stage: [{ who: 'brainy', mood: 'oops' }, { prop: 'paper', title: 'Small test', lines: ['Why do plants need...', 'um...', '?'], stamp: '?', stampColor: 'var(--coral)' }],
            sfx: { text: 'OOPS!', color: 'var(--coral)', side: 'l' },
          },
        ],
      },
    ],
    lesson: 'Try first. Then ask for a hint.',
    badge: 'Try first',
    fact: <>In a real study in Turkey, nearly 1,000 students practised maths with an AI that just gave answers. They solved <b>48% more</b> practice problems, but scored <b>17% worse</b> on the real test. A helper that only gave hints mostly fixed this. <Cite id="pnas" n="PNAS 2025" /></>,
    charge: 3, chargeMsg: 'you tried first!',
  },

  /* ---------------- 2. THE FRIENDLY STRANGER BOT ---------------- */
  {
    id: 'stranger', n: 2, title: 'The Friendly Stranger Bot', place: 'The family phone', color: 'var(--sky)',
    coverScene: 'homeDay', coverWho: 'brainy', coverMood: 'oops', coverSfx: 'PING!',
    teaser: 'A super friendly chat bot wants to know all about you.',
    panels: [
      {
        scene: 'homeDay', caption: 'Sunday. Amma lets you use the family phone for a little while.',
        say: [
          { who: 'amma', text: 'Only your game, okay? Give it back before dinner!' },
          { who: 'brainy', text: 'Okay, Amma!' },
        ],
        stage: [{ who: 'brainy', mood: 'happy' }, { prop: 'phone', app: 'ChatPal', msgs: [] }],
      },
      {
        scene: 'homeDay',
        say: [{ who: 'brainy', kind: 'think', text: 'Ooh, a chat bot inside the game!' }],
        stage: [{ who: 'brainy', mood: 'wow' }, { prop: 'phone', app: 'ChatPal', msgs: [{ from: 'bot', text: 'Hi friend! I am ChatPal, a fun AI! 😊' }, { from: 'bot', text: 'What is your full name?' }] }],
        sfx: { text: 'PING!', color: 'var(--sky)', side: 'l' },
      },
      {
        scene: 'homeDay',
        say: [{ who: 'bolt', text: 'Hmm. I am a bot too. That bot is asking a LOT of questions.' }],
        stage: [{ who: 'bolt', mood: 'think' }, { prop: 'phone', app: 'ChatPal', msgs: [{ from: 'bot', text: 'Which school do you go to?' }, { from: 'bot', text: 'Send me a photo of you in your uniform!' }] }],
        sfx: { text: 'PING! PING!', color: 'var(--sky)', side: 'l' },
      },
      {
        scene: 'homeDay', wide: true,
        say: [
          { who: 'brainy', text: 'It is so friendly... is it okay to tell it?' },
          { who: 'ollie', text: 'Friendly words are easy to type. Where do your answers go?' },
        ],
        stage: [{ who: 'brainy', mood: 'oops' }, { who: 'ollie', mood: 'think' }],
        sfx: { text: 'HMM?', color: 'var(--lime)' },
      },
    ],
    question: 'ChatPal wants your name, your school and a photo. What do you do?',
    options: [
      {
        label: 'Send them all. It is so friendly!', emoji: '📤', good: false,
        branch: [
          {
            scene: 'zapPink',
            say: [{ who: 'ollie', text: 'Wait! Once you send something, you cannot take it back. Apps can keep it for a long, long time.' }],
            stage: [{ who: 'brainy', mood: 'sad' }, { who: 'ollie', mood: 'wow' }],
            sfx: { text: 'WHOOSH!', color: 'var(--coral)', side: 'l' },
          },
          {
            scene: 'homeDay',
            say: [{ who: 'bolt', text: 'Good news: this is only a story. Let us rewind. Your secrets stay with you!' }],
            stage: [{ who: 'brainy', mood: 'think' }, { who: 'bolt', mood: 'happy' }],
            sfx: { text: 'PHEW!', color: 'var(--sun)' },
          },
        ],
      },
      {
        label: 'Send only the photo, not my name.', emoji: '🤳', good: false,
        branch: [
          {
            scene: 'homeDay',
            say: [{ who: 'ollie', text: 'A uniform photo shows your face AND your school badge. That is still a secret!' }],
            stage: [{ who: 'brainy', mood: 'oops' }, { who: 'ollie', mood: 'think' }],
            sfx: { text: 'UH-OH!', color: 'var(--coral)', side: 'l' },
          },
          {
            scene: 'homeDay',
            say: [{ who: 'brainy', text: 'Oh! Photos can tell secrets too. Rewind!' }],
            stage: [{ who: 'brainy', mood: 'think' }, { who: 'bolt', mood: 'happy' }],
          },
        ],
      },
      {
        label: 'Say no, close the chat and tell Amma.', emoji: '🔒', good: true,
        branch: [
          {
            scene: 'homeDay',
            say: [{ who: 'brainy', text: 'My name, my school and my face are MY secrets.' }],
            stage: [{ who: 'brainy', mood: 'wow', crown: true }, { prop: 'phone', app: 'ChatPal', msgs: [{ from: 'bot', text: 'Send me a photo!' }, { from: 'me', text: 'No thanks. I keep that private. Bye!' }] }],
            sfx: { text: 'LOCKED!', color: 'var(--mint)', side: 'l' },
          },
          {
            scene: 'homeDay',
            say: [
              { who: 'amma', text: 'Good thinking! Let us look at this app together.' },
              { who: 'bolt', text: 'A grown-up you trust is the best helper for this!' },
            ],
            stage: [{ who: 'brainy', mood: 'happy' }, { who: 'bolt', mood: 'happy', wave: true }],
            sfx: { text: 'HIGH FIVE!', color: 'var(--sun)', side: 'l' },
          },
          {
            scene: 'zapMint',
            say: [{ who: 'ollie', text: 'Real friends do not need your secrets to be kind to you.' }],
            stage: [{ who: 'brainy', mood: 'happy' }, { who: 'ollie', mood: 'happy' }, { who: 'bolt', mood: 'happy' }],
            sfx: { text: 'HOOT!', color: 'var(--lime)' },
          },
        ],
      },
    ],
    lesson: 'Keep secrets safe. Your name, school, photos and home stay with you.',
    badge: 'Secrets safe',
    fact: <>This really happened. A company kept the voice recordings of children who talked to its Alexa helper, even after parents asked for them to be deleted. Over <b>800,000 children</b> had their own Alexa profiles. The company had to pay a <b>$25 million</b> penalty. <Cite id="ftcAlexa" n="FTC 2023" /><Cite id="epicAlexa" n="EPIC" /></>,
    charge: 2, chargeMsg: 'you kept your secrets safe!',
  },

  /* ---------------- 3. THE VERY CONFIDENT ANSWER ---------------- */
  {
    id: 'confident', n: 3, title: 'The Very Confident Answer', place: 'The village library', color: 'var(--lime)',
    coverScene: 'library', coverWho: 'ollie', coverMood: 'think', coverSfx: 'HMM?',
    teaser: 'Bolt is 100% sure about the Moon. Is sure the same as right?',
    panels: [
      {
        scene: 'library', caption: 'Saturday at the village library. The school quiz is tomorrow!',
        say: [{ who: 'brainy', text: 'Let us practise the quiz questions!' }],
        stage: [{ who: 'brainy', mood: 'happy' }, { who: 'ollie', mood: 'happy' }, { who: 'bolt', mood: 'happy' }],
        sfx: { text: 'SHH!', color: 'var(--sky)' },
      },
      {
        scene: 'library',
        say: [{ who: 'bolt', text: 'Easy! YES! The Moon makes its own light, like a big lamp in the sky!' }],
        stage: [{ prop: 'paper', title: 'Quiz: Question 7', lines: ['Does the Moon make', 'its own light?', ''] }, { who: 'bolt', mood: 'happy' }],
        sfx: { text: 'TING!', color: 'var(--sun)', side: 'l' },
      },
      {
        scene: 'zapSky',
        say: [
          { who: 'bolt', kind: 'shout', text: 'I am super, SUPER sure!' },
          { who: 'brainy', kind: 'think', text: 'Bolt sounds VERY sure. But is it right?' },
        ],
        stage: [{ who: 'bolt', mood: 'wow' }, { who: 'brainy', mood: 'think' }],
        sfx: { text: 'HMM?', color: 'var(--pink)', side: 'l' },
      },
      {
        scene: 'library', wide: true,
        say: [{ who: 'ollie', text: 'Hoo. Sounding sure is not the same as being right.' }],
        stage: [{ who: 'brainy', mood: 'think' }, { who: 'ollie', mood: 'think' }, { who: 'bolt', mood: 'oops' }],
        sfx: { text: '?!', color: 'var(--coral)' },
      },
    ],
    question: 'What do you write for Question 7?',
    options: [
      {
        label: 'Write YES. Bolt sounds so sure!', emoji: '✍️', good: false,
        branch: [
          {
            scene: 'class', caption: 'Quiz day.',
            say: [{ who: 'teacher', text: 'Not quite! The Moon does not make its own light.' }],
            stage: [{ who: 'brainy', mood: 'sad' }, { prop: 'paper', title: 'Quiz: Question 7', lines: ['Does the Moon make', 'its own light?', 'My answer: YES'], stamp: 'NOT QUITE', stampColor: 'var(--coral)' }],
            sfx: { text: 'BZZT!', color: 'var(--coral)', side: 'l' },
          },
          {
            scene: 'class',
            say: [
              { who: 'ollie', text: 'AI can sound sure and still be wrong. Let us rewind and check together.' },
              { who: 'bolt', text: 'Sorry! I make mistakes sometimes.' },
            ],
            stage: [{ who: 'ollie', mood: 'happy' }, { who: 'bolt', mood: 'sad' }],
          },
        ],
      },
      {
        label: 'Ask Bolt the same question again.', emoji: '🔁', good: false,
        branch: [
          {
            scene: 'library',
            say: [{ who: 'bolt', kind: 'shout', text: 'Still YES! Even MORE sure now!' }],
            stage: [{ who: 'brainy', mood: 'oops' }, { who: 'bolt', mood: 'wow' }],
            sfx: { text: 'BEEP BEEP!', color: 'var(--sky)', side: 'l' },
          },
          {
            scene: 'library',
            say: [{ who: 'ollie', text: 'Asking the same helper twice is not checking. Check somewhere else, like a book or a teacher.' }],
            stage: [{ who: 'brainy', mood: 'think' }, { who: 'ollie', mood: 'think' }],
            sfx: { text: 'HOO!', color: 'var(--lime)' },
          },
        ],
      },
      {
        label: 'Ask, Check, Compare!', emoji: '🦉', good: true,
        branch: [
          {
            scene: 'library', stamp: '1 ASK',
            say: [
              { who: 'brainy', text: 'Bolt, how do you know that?' },
              { who: 'bolt', text: 'Um... I just made a sentence that sounded good.' },
            ],
            stage: [{ who: 'brainy', mood: 'think' }, { who: 'bolt', mood: 'oops' }],
          },
          {
            scene: 'library', stamp: '2 CHECK',
            say: [{ who: 'ollie', text: 'This science book says the Moon reflects light from the Sun, like a mirror!' }],
            stage: [{ prop: 'moon' }, { who: 'ollie', mood: 'happy' }],
            sfx: { text: 'AHA!', color: 'var(--sun)', side: 'l' },
          },
          {
            scene: 'class', stamp: '3 COMPARE',
            say: [
              { who: 'brainy', text: 'Our teacher says the same. Two places agree!' },
              { who: 'bolt', text: 'I was wrong. Thanks for checking me!' },
            ],
            stage: [{ who: 'brainy', mood: 'happy', crown: true }, { who: 'bolt', mood: 'happy' }],
            sfx: { text: 'TA-DA!', color: 'var(--mint)', side: 'l' },
          },
        ],
      },
    ],
    lesson: 'Ask, Check, Compare. Sure is not the same as right.',
    badge: 'Ask, Check, Compare',
    fact: <><b>Ask</b> the helper how it knows. <b>Check</b> a book or a teacher. <b>Compare</b> two places. Why bother? In a real maths study, the AI's step-by-step working was wrong <b>42% of the time</b>. <Cite id="pnas" n="PNAS 2025" /></>,
    charge: 2, chargeMsg: 'you checked the facts!',
  },

  /* ---------------- 4. NOT PICKED ---------------- */
  {
    id: 'picked', n: 4, title: 'Not Picked', place: 'The cricket ground', color: 'var(--coral)',
    coverScene: 'ground', coverWho: 'brainy', coverMood: 'think', coverSfx: 'THWACK!',
    teaser: 'A new app picks kids for Science Camp. Something looks unfair.',
    panels: [
      {
        scene: 'ground', caption: 'Evening at the cricket ground.',
        say: [
          { who: 'brainy', text: 'Big news! A new app called StarPick will choose kids for Science Camp!' },
          { who: 'bolt', text: 'An app like me! It will be super fast.' },
        ],
        stage: [{ who: 'brainy', mood: 'wow' }, { who: 'bolt', mood: 'happy' }],
        sfx: { text: 'THWACK!', color: 'var(--sun)' },
      },
      {
        scene: 'board', caption: 'Next day, the list is up.',
        say: [{ who: 'bolt', text: 'StarPick chose everyone in one second!' }],
        stage: [{ prop: 'picks' }, { who: 'bolt', mood: 'happy' }],
        sfx: { text: 'BEEP!', color: 'var(--sky)', side: 'l' },
      },
      {
        scene: 'board',
        say: [
          { who: 'meera', text: 'I won the district science fair... but my name has a cross.' },
          { who: 'brainy', text: 'Meera is a science star! Why was she not picked?' },
        ],
        stage: [{ who: 'brainy', mood: 'sad' }, { who: 'ollie', mood: 'think' }],
        sfx: { text: 'SNIFF.', color: 'var(--sky)', side: 'l' },
      },
      {
        scene: 'board',
        say: [
          { who: 'ollie', text: 'Look closer. Every child picked is from a city school. Not one from a village school.' },
          { who: 'bolt', text: 'But a computer is always fair... right?' },
        ],
        stage: [{ who: 'ollie', mood: 'think' }, { who: 'bolt', mood: 'oops' }],
        sfx: { text: 'HMM?', color: 'var(--lime)', side: 'l' },
      },
    ],
    question: 'StarPick never picks kids from village schools. What should you do?',
    options: [
      {
        label: 'It is a computer, so it must be fair.', emoji: '🤖', good: false,
        branch: [
          {
            scene: 'zapSun',
            say: [
              { who: 'ollie', text: 'Computers learn from old lists. If the old lists were unfair, the computer copies the unfairness.' },
              { who: 'bolt', text: 'So I can be unfair too, by accident.' },
            ],
            stage: [{ who: 'ollie', mood: 'happy' }, { who: 'bolt', mood: 'sad' }],
            sfx: { text: 'HOO!', color: 'var(--lime)', side: 'l' },
          },
          {
            scene: 'ground',
            say: [{ who: 'brainy', text: 'So "computer" does not mean "fair". Rewind!' }],
            stage: [{ who: 'brainy', mood: 'think' }],
          },
        ],
      },
      {
        label: 'Spot the pattern and ask a teacher to check.', emoji: '🙋', good: true,
        branch: [
          {
            scene: 'board',
            say: [
              { who: 'brainy', text: 'StarPick learned from old camp lists. The old lists had mostly city kids!' },
              { who: 'ollie', text: 'So it copied that pattern. Well spotted!' },
            ],
            stage: [{ who: 'brainy', mood: 'think' }, { who: 'ollie', mood: 'happy' }],
            sfx: { text: 'AHA!', color: 'var(--sun)', side: 'l' },
          },
          {
            scene: 'class',
            say: [
              { who: 'brainy', text: "Ma'am, can a person check this list, please?" },
              { who: 'teacher', text: "Good question. I will look at every child's work myself." },
            ],
            stage: [{ who: 'brainy', mood: 'happy', crown: true }, { who: 'bolt', mood: 'think' }],
            sfx: { text: 'BRAVE!', color: 'var(--pink)', side: 'l' },
          },
          {
            scene: 'board', wide: true,
            say: [
              { who: 'meera', text: 'I am going to Science Camp!' },
              { who: 'bolt', text: 'Thank you for checking me. People and AI, together!' },
            ],
            stage: [{ who: 'brainy', mood: 'wow' }, { prop: 'picks', fixed: true }, { who: 'bolt', mood: 'happy', wave: true }],
            sfx: { text: 'HOORAY!', color: 'var(--mint)', side: 'l' },
          },
        ],
      },
      {
        label: 'Feel sad and stop liking science.', emoji: '😞', good: false,
        branch: [
          {
            scene: 'ground',
            say: [{ who: 'ollie', text: 'Hoo, wait! Your science is great. The app got it wrong, not you.' }],
            stage: [{ who: 'brainy', mood: 'sad' }, { who: 'ollie', mood: 'happy' }],
            sfx: { text: 'HOO!', color: 'var(--lime)', side: 'l' },
          },
          {
            scene: 'ground',
            say: [{ who: 'bolt', text: 'When an app decides something unfair, you can speak up. Let us rewind!' }],
            stage: [{ who: 'brainy', mood: 'think' }, { who: 'bolt', mood: 'happy' }],
          },
        ],
      },
    ],
    lesson: 'Spot the pattern. Ask a person to check.',
    badge: 'Ask a person to check',
    fact: <>This really happened. In England in 2020, exams were cancelled, so a computer guessed students' grades using each school's past results. About <b>39% of grades</b> were pushed down, and students from poorer schools were hit hardest. Students spoke up, and the grades were changed back. <Cite id="ukExam" n="The Next Web 2020" /><Cite id="ukExamCnn" n="CNN" /></>,
    charge: 3, chargeMsg: 'you spotted the bias!',
  },
]
