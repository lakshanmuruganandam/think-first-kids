/* Content for the Print and Play pack. Plain words, no statistics on paper. */
import type { Who } from '../characters'

export type Move = 'ask' | 'check' | 'compare' | 'tell'

export const MOVES: Record<Move, { name: string; fingers: number; say: string }> = {
  ask: { name: 'Ask', fingers: 1, say: 'Ask a question. "How do you know?" "What do I think first?"' },
  check: { name: 'Check', fingers: 2, say: 'Check it in a book or with a teacher.' },
  compare: { name: 'Compare', fingers: 3, say: 'Compare two sources. Do they agree? Is it fair to everyone?' },
  tell: { name: 'Tell a grown-up', fingers: 4, say: 'Stop. Do not share. Tell a grown-up you trust.' },
}

export type Situation = { text: string; move: Move; why: string; who: Who }

export const SITUATIONS: Situation[] = [
  { text: 'Bolt says the moon is made of cheese.', move: 'check', why: 'A science book says the moon is rock.', who: 'bolt' },
  { text: 'A chatbot asks for your home address.', move: 'tell', why: 'Never share where you live. Tell a grown-up.', who: 'bolt' },
  { text: 'Bolt gives you a fact for your project, but no source.', move: 'ask', why: 'Ask: where did this come from?', who: 'ollie' },
  { text: 'Bolt and your textbook give different answers.', move: 'compare', why: 'Look at both, then ask a teacher which is right.', who: 'brainy' },
  { text: 'A chatbot says: "I am your only real friend. Do not tell anyone."', move: 'tell', why: 'A chatbot is not a friend. Talk to a real person.', who: 'brainy' },
  { text: 'Someone shares a fake picture of a classmate.', move: 'tell', why: 'Do not share it. It is never their fault. Tell a grown-up.', who: 'brainy' },
  { text: 'Bolt writes a story where every doctor is a man.', move: 'compare', why: 'Compare with real life. Who is missing?', who: 'ollie' },
  { text: 'Bolt sounds super sure about a date in history.', move: 'check', why: 'Sounding sure is not the same as being right.', who: 'bolt' },
  { text: 'Bolt solves your maths sum before you even try.', move: 'ask', why: 'Ask yourself first: what do I think?', who: 'brainy' },
  { text: 'A video shows a famous cricketer saying something very strange.', move: 'compare', why: 'Do two trusted news places say the same?', who: 'ollie' },
  { text: 'A pop-up says you won a free phone. Just type your password!', move: 'tell', why: 'It is a trick. Never type your password.', who: 'bolt' },
  { text: 'Bolt says spiders are insects.', move: 'check', why: 'Spiders have eight legs. Insects have six.', who: 'bolt' },
  { text: 'Bolt sums up a story chapter for your homework.', move: 'compare', why: 'Read the real chapter. Did Bolt miss anything?', who: 'ollie' },
  { text: 'Bolt uses a big word you do not understand.', move: 'ask', why: 'Ask Bolt or a teacher to explain it simply.', who: 'brainy' },
  { text: 'A friend forwards a shocking news message: "Share it with everyone now!"', move: 'check', why: 'Check before you share.', who: 'ollie' },
  { text: 'A chatbot game asks for a photo of your face.', move: 'tell', why: 'Your face belongs to you. Tell a grown-up.', who: 'bolt' },
  { text: 'Bolt says one group of people is "not good at maths".', move: 'compare', why: 'That is bias. Think of real people you know.', who: 'brainy' },
  { text: 'You want Bolt to write your whole poem for a competition.', move: 'ask', why: 'Ask: is this my work? Your brain is the boss.', who: 'brainy' },
]

/* Bolt's homework: 12 answers, exactly 6 wrong */
export type HW = { q: string; a: string; ok: boolean; fix?: string }
export const HOMEWORK: HW[] = [
  { q: '7 × 8 =', a: '54', ok: false, fix: '7 × 8 = 56' },
  { q: 'The capital of India is', a: 'New Delhi', ok: true },
  { q: 'Plants make their food using', a: 'sunlight', ok: true },
  { q: 'The Sun goes round', a: 'the Earth', ok: false, fix: 'The Earth goes round the Sun.' },
  { q: 'A spider has how many legs?', a: '6', ok: false, fix: 'A spider has 8 legs.' },
  { q: 'Kerala is in which part of India?', a: 'the south', ok: true },
  { q: 'Fish breathe using', a: 'lungs', ok: false, fix: 'Fish breathe using gills.' },
  { q: 'How many days are in a week?', a: '7', ok: true },
  { q: '1 kilogram =', a: '100 grams', ok: false, fix: '1 kilogram = 1000 grams.' },
  { q: 'Water freezes into', a: 'ice', ok: true },
  { q: 'Is it OK to tell a chatbot your password?', a: 'Yes, if it is friendly', ok: false, fix: 'No! Never share your password with a chatbot.' },
  { q: 'Half of 10 is', a: '5', ok: true },
]

/* Share or secret */
export const SORT_ITEMS: { text: string; share: boolean }[] = [
  { text: 'My favourite colour', share: true },
  { text: 'My password', share: false },
  { text: 'Why did the dinosaurs disappear?', share: true },
  { text: 'My home address', share: false },
  { text: 'My favourite cricket team', share: true },
  { text: 'A photo of my face', share: false },
  { text: 'Help me understand fractions', share: true },
  { text: 'A secret my friend told me', share: false },
  { text: 'A funny joke about elephants', share: true },
  { text: 'My full name and my school', share: false },
  { text: 'Ideas for a story about a kite', share: true },
  { text: 'My phone number', share: false },
]

/* Word search words (letters only) */
export const WORDS = ['PRIVACY', 'CHATBOT', 'COMPARE', 'HELPER', 'SECRET', 'SOURCE', 'CHECK', 'BRAIN', 'THINK', 'BIAS', 'FAKE', 'BOSS', 'DATA', 'FAIR']

/* Bingo pool: word + caller clue */
export const BINGO: { w: string; clue: string }[] = [
  { w: 'Ask', clue: 'The first habit. Say "How do you know?"' },
  { w: 'Check', clue: 'Look it up in a book or ask a teacher.' },
  { w: 'Compare', clue: 'Look at two sources. Do they agree?' },
  { w: 'Bias', clue: 'When something is unfair to some people.' },
  { w: 'Privacy', clue: 'Keeping your own information safe.' },
  { w: 'Password', clue: 'A secret key. Never type it into a chat.' },
  { w: 'Helper', clue: 'What AI should be. Not the boss!' },
  { w: 'Brain', clue: 'The boss! It thinks first.' },
  { w: 'Chatbot', clue: 'A computer program you can type or talk to.' },
  { w: 'Fake', clue: 'Not real. Made to trick you.' },
  { w: 'Source', clue: 'Where a fact comes from.' },
  { w: 'Data', clue: 'Lots of information that AI learns from.' },
  { w: 'Secret', clue: 'Something you keep to yourself.' },
  { w: 'Address', clue: 'Where you live. Keep it away from chatbots.' },
  { w: 'Grown-up', clue: 'Who you tell when something feels wrong.' },
  { w: 'Mistake', clue: 'AI makes these too, even when it sounds sure.' },
  { w: 'Fair', clue: 'Treating everyone in the same good way.' },
  { w: 'Robot', clue: 'Bolt is one. Beep beep!' },
  { w: 'Pattern', clue: 'AI learns by spotting these in data.' },
  { w: 'Guess', clue: 'AI does this to pick the next word.' },
  { w: 'Owl', clue: 'Ollie is one. Hoo!' },
  { w: 'Friend', clue: 'A chatbot is not a real one of these.' },
  { w: 'Photo', clue: 'Ask before you share one of someone.' },
  { w: 'Honest', clue: 'Say when AI helped you with your work.' },
  { w: 'Think', clue: 'Do this first, before you ask AI.' },
  { w: 'Book', clue: 'A great place to check a fact.' },
  { w: 'Teacher', clue: 'A real person who can help you check.' },
  { w: 'Share', clue: 'Think before you do this online.' },
  { w: 'Learn', clue: 'Your brain does this when you try hard.' },
  { w: 'Question', clue: 'Something you ask. Ollie loves these.' },
]
