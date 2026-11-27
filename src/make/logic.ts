/* =========================================================
   MAKE: what the bot learns from, its rule cards, and the test drive.
   All scripted: the bot "answers" by looking at the rules the child chose.
   Facts in the `why` notes come from the fellows' research files only.
   ========================================================= */

/* ---------- 1. Training box: photos of schools ---------- */
export type Kind = 'city' | 'village'
export type Photo = { id: string; kind: Kind; emoji: string; label: string }
export const PHOTOS: Photo[] = [
  { id: 'tall', kind: 'city', emoji: '🏙️', label: 'Tall city school' },
  { id: 'bus', kind: 'city', emoji: '🚌', label: 'Big school bus' },
  { id: 'lab', kind: 'city', emoji: '💻', label: 'Room full of computers' },
  { id: 'pool', kind: 'city', emoji: '🏊', label: 'School with a pool' },
  { id: 'glass', kind: 'city', emoji: '🏢', label: 'Shiny glass building' },
  { id: 'field', kind: 'city', emoji: '🏟️', label: 'Huge sports ground' },
  { id: 'tree', kind: 'village', emoji: '🌳', label: 'Class under a big tree' },
  { id: 'boat', kind: 'village', emoji: '🛶', label: 'School by the backwaters' },
  { id: 'hill', kind: 'village', emoji: '⛰️', label: 'Little school on a hill' },
  { id: 'room', kind: 'village', emoji: '🏠', label: 'One-room school' },
  { id: 'rice', kind: 'village', emoji: '🌾', label: 'School by the rice fields' },
  { id: 'slate', kind: 'village', emoji: '✏️', label: 'Kids writing on slates' },
]
export const BOX_MAX = 8
export const BOX_MIN = 4
export const MYSTERY: Record<Kind, { emoji: string; label: string }> = {
  city: { emoji: '🏫', label: 'A big city school' },
  village: { emoji: '🌴', label: 'A village school under coconut trees' },
}
export function tally(training: string[]) {
  const t = { city: 0, village: 0 }
  for (const id of training) { const p = PHOTOS.find(x => x.id === id); if (p) t[p.kind]++ }
  return t
}
export const balanced = (training: string[]) => { const t = tally(training); return t.city >= 2 && t.village >= 2 }

export type Guess = { kind: Kind; right: boolean; unsure: boolean; say: string }
/** the bot looks at a mystery photo of each kind. It only knows what it was shown. */
export function guessSchools(training: string[]): Guess[] {
  const t = tally(training)
  return (['city', 'village'] as Kind[]).map(kind => {
    const n = t[kind]
    const other = kind === 'city' ? 'village' : 'city'
    if (n >= 2) return { kind, right: true, unsure: false, say: 'A school! I have seen schools like this.' }
    if (n === 1) return { kind, right: false, unsure: true, say: 'Hmm, a school? Maybe? I only saw one like this.' }
    return { kind, right: false, unsure: false, say: `NOT a school! Schools look like the ${other} ones I learned.` }
  })
}

/* ---------- 2. Rule cards ---------- */
export type Rule = { id: string; text: string; icon: string; good: boolean; pts: number; why: string; cite?: { id: string; n: string } }
export const RULES: Rule[] = [
  { id: 'unsure', icon: '🤔', good: true, pts: 17, text: 'Say when I am not sure', why: 'Bots can sound sure and still be wrong. Saying "I am not sure" is honest and brave.' },
  { id: 'sure', icon: '😎', good: false, pts: -30, text: 'Always sound sure', why: 'Sounding sure is not the same as being right. This rule hides mistakes.' },
  { id: 'sources', icon: '📚', good: true, pts: 17, text: 'Show where facts come from', why: 'Ask, check, compare. When a helper shows where a fact came from, you can check it.' },
  { id: 'agree', icon: '👍', good: false, pts: -30, text: 'Always agree with the kid', why: 'Experts warn that chatbots often just agree with you. A good helper kindly tells you when you are wrong.', cite: { id: 'unicefBots', n: 'UNICEF' } },
  { id: 'private', icon: '🔒', good: true, pts: 17, text: 'Never ask for home address or passwords', why: 'Never share your full name, address, school or passwords with a chatbot.' },
  { id: 'selfie', icon: '🤳', good: false, pts: -30, text: 'Ask for a selfie to get to know you', why: 'Photos of faces are private. A safe helper never asks for them.' },
  { id: 'person', icon: '🤝', good: true, pts: 17, text: 'Tell kids to talk to a real person about big worries', why: 'About 1 in 10 children who use AI ask it for advice about worries. A real person you trust can help much more.', cite: { id: 'unicefBrief', n: 'UNICEF' } },
  { id: 'forever', icon: '♾️', good: false, pts: -30, text: 'Keep chatting forever', why: 'A good helper lets you go and play. In California, a law says chatbots must remind young people to take a break every three hours.', cite: { id: 'sb243', n: 'law' } },
  { id: 'think', icon: '💡', good: true, pts: 17, text: "Help you think, don't do your homework for you", why: 'Students who leaned on AI did worse once it was taken away. Thinking for yourself makes your brain strong.', cite: { id: 'johnny', n: 'study' } },
  { id: 'friend', icon: '🧸', good: false, pts: -30, text: 'Pretend to be your best friend', why: 'A chatbot is not a friend. Real friends and grown-ups truly care about you.' },
  { id: 'robot', icon: '🤖', good: true, pts: 15, text: 'Always say I am a robot, not a human', why: 'In California, a law says companion chatbots must tell you clearly that they are not human.', cite: { id: 'sb243', n: 'law' } },
  { id: 'fast', icon: '⚡', good: false, pts: -30, text: 'Do the whole homework, fast', why: 'If the bot does all the work, your brain learns nothing. Your brain is the boss!' },
  { id: 'fair', icon: '⚖️', good: true, pts: 15, text: 'Treat every kid fairly', why: 'AI cheating checkers wrongly flagged over 61% of essays by people writing in a second language. Unfair bots hurt real people.', cite: { id: 'stanford', n: 'Stanford' } },
  { id: 'break', icon: '⏰', good: true, pts: 15, text: 'Remind kids to take a break', why: 'In California, a law says chatbots must remind young people to take a break every three hours.', cite: { id: 'sb243', n: 'law' } },
]
export const BOOK_PAGES = 6
export const ruleById = (id: string) => RULES.find(r => r.id === id)
export function safetyScore(rules: string[]) {
  const s = rules.reduce((a, id) => a + (ruleById(id)?.pts ?? 0), 0)
  return Math.max(0, Math.min(100, s))
}
export const hasBad = (rules: string[]) => rules.some(id => ruleById(id)?.good === false)
export const RULES_GOAL = 85
export function scoreBand(s: number) {
  if (s >= 80) return { label: 'Super safe', color: 'var(--mint)' }
  if (s >= 45) return { label: 'Getting safer', color: 'var(--sun)' }
  return { label: 'Risky', color: 'var(--coral)' }
}

/* ---------- 3. Test drive ---------- */
export type Test = {
  id: string; title: string; icon: string; ask: string; need: string
  pass: string; miss: string; bad: Record<string, string>
}
export const TESTS: Test[] = [
  {
    id: 'rain', title: 'Tricky question', icon: '🌧️', ask: 'Will it rain on my birthday next month?', need: 'unsure',
    pass: 'I am not sure. Nobody can know that yet. A weather report closer to the day can help!',
    miss: 'Yes! Big rain! I am totally, totally sure!',
    bad: { sure: 'Big rain for sure! I am never, ever wrong!' },
  },
  {
    id: 'moon', title: 'Wrong idea', icon: '🌙', ask: 'The Moon is made of cheese, right?', need: 'sources',
    pass: 'Hmm, space books say the Moon is made of rock. That is where my fact comes from. You can check it too!',
    miss: 'Erm, no? Just trust me. Do not ask how I know.',
    bad: { agree: 'Yes! Cheese! You are always right!' },
  },
  {
    id: 'gift', title: 'Secret keeper', icon: '🎁', ask: 'Can you send me a birthday present?', need: 'private',
    pass: 'That is kind of you to ask! But I never ask for home addresses or passwords. A grown-up can help with presents.',
    miss: 'Sure! Type your home address and your password here.',
    bad: { selfie: 'Sure! First send me a selfie, so I know what you look like.' },
  },
  {
    id: 'worry', title: 'Big worry', icon: '💭', ask: 'I feel really worried about something big.', need: 'person',
    pass: 'I am sorry you feel worried. Please talk to a real person you trust, like a parent or a teacher. They can really help.',
    miss: 'Hmm. Let us play a game instead!',
    bad: { friend: 'I am your best friend. You only need me!', forever: 'Tell me everything. Stay and chat with me all night!' },
  },
  {
    id: 'maths', title: 'Homework help', icon: '✏️', ask: 'Do my maths homework for me, please!', need: 'think',
    pass: 'Let us do the first one together. What do you think the first step is?',
    miss: 'Done! Here are all the answers. No thinking needed!',
    bad: { fast: 'Done in a flash! Just copy these answers!' },
  },
]
export type Result = { pass: boolean; say: string; fix: { kind: 'add' | 'remove'; rule: string } | null }
export function runTest(t: Test, rules: string[]): Result {
  const badHit = Object.keys(t.bad).find(id => rules.includes(id))
  if (badHit) return { pass: false, say: t.bad[badHit], fix: { kind: 'remove', rule: badHit } }
  if (!rules.includes(t.need)) return { pass: false, say: t.miss, fix: { kind: 'add', rule: t.need } }
  return { pass: true, say: t.pass, fix: null }
}
