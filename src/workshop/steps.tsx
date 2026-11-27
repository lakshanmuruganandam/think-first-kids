/* =========================================================
   THE 45 MINUTE SESSION: 15 steps.
   Facts come only from the fellows' research (see src/sources.ts); every number has a <Cite />.
   Each step: what the class sees (View) + facilitator notes (say / do / local language tip).
   ========================================================= */
import { type ComponentType, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Bolt, Cite } from '../core'
import { Brainy, Chat, Ollie } from '../characters'
import { Round, StageChat, Tap, Timer, VoteBoard, useAdvance, useStepState } from './kit'

export type Notes = { say: string[]; do: string[]; local: string }
export type Step = { id: string; kicker: string; title: string; min: number; color: string; View: ComponentType; notes: Notes }

const ReportPill = () => <a className="cite" href="#/sources" title="Using AI Wisely: Strategies for Teaching Ethics and the Ethical Use of AI to Children (2026)">report</a>

/* a character with a speech bubble, sized for the back of the room */
function Says({ who, mood, children, flip = false }: { who: 'bolt' | 'brainy' | 'ollie'; mood?: 'happy' | 'think' | 'oops' | 'wow' | 'sad'; children: ReactNode; flip?: boolean }) {
  const fig = who === 'bolt' ? <Bolt size={120} mood={mood ?? 'happy'} decorative /> : who === 'brainy' ? <Brainy size={120} mood={mood ?? 'happy'} decorative /> : <Ollie size={120} mood={mood ?? 'think'} decorative />
  const name = who === 'bolt' ? 'Bolt' : who === 'brainy' ? 'Brainy' : 'Ollie'
  return (
    <div className={`ws-says ${flip ? 'flip' : ''}`}>
      <div className="ws-says-fig">{fig}</div>
      <div className={`bubble ws-says-b ws-b-${who}`}><span className="ws-sr">{name} says: </span>{children}</div>
    </div>
  )
}

/* ---------- 1. Welcome ---------- */
function Welcome() {
  const reduce = useReducedMotion()
  const [said, setSaid] = useStepState('said', 0)
  useAdvance(() => { if (said < 2) { setSaid(said + 1); return true } return false })
  return (
    <div className="ws-welcome">
      <div className="ws-trio" aria-hidden>
        <motion.div className="ws-fig ws-fig-m" animate={reduce ? {} : { y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }}><Bolt size={200} mood="happy" wave decorative /></motion.div>
        <motion.div className="ws-fig ws-fig-l" animate={reduce ? {} : { y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 3.4, delay: .4 }}><Brainy size={220} mood="wow" decorative /></motion.div>
        <motion.div className="ws-fig ws-fig-m" animate={reduce ? {} : { y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.2, delay: .8 }}><Ollie size={200} mood="happy" decorative /></motion.div>
      </div>
      <h1 className="ws-mega">Think <span className="squig">First</span></h1>
      <p className="ws-sub">Today we learn to use AI wisely.</p>
      <div className="ws-motto">
        <button className={`ws-motto-part bg-pink ${said >= 1 ? 'on' : ''}`} onClick={() => setSaid(Math.max(said, 1))}>My brain is the boss.</button>
        <button className={`ws-motto-part bg-sky ${said >= 2 ? 'on' : ''}`} onClick={() => setSaid(2)}>AI is the helper.</button>
      </div>
      <p className="ws-how center">📣 Say it together! Tap each half when the class shouts it.</p>
    </div>
  )
}

/* ---------- 2. Meet the cast ---------- */
function MeetCast() {
  return (
    <div className="ws-two">
      <StageChat>
        <Chat title="Meet the team" lines={[
          { who: 'bolt', text: 'Hello, class! I am Bolt, an AI helper. I answer super fast!', mood: 'happy' },
          { who: 'brainy', text: 'And I am Brainy. I am YOUR brain. I am the boss!', mood: 'wow' },
          { who: 'ollie', text: 'I am Ollie the owl. My favourite question is: how do you know?', mood: 'think' },
          { who: 'bolt', text: 'I know lots of things! Well... I guess lots of things.', mood: 'oops' },
          { who: 'brainy', text: 'Today we learn to use AI wisely. Brain first, Bolt second!', mood: 'happy' },
        ]} />
      </StageChat>
      <div className="ws-cards3 ws-col">
        <div className="sticker ws-who bg-sky"><Bolt size={84} mood="happy" decorative /><div><b>Bolt</b><span>the AI helper. Fast, friendly, sometimes wrong.</span></div></div>
        <div className="sticker ws-who bg-pink"><Brainy size={84} mood="happy" decorative /><div><b>Brainy</b><span>your brain, the boss. Curious and brave.</span></div></div>
        <div className="sticker ws-who bg-lime"><Ollie size={84} mood="think" decorative /><div><b>Ollie</b><span>the fact-checking owl. Asks "how do you know?"</span></div></div>
      </div>
    </div>
  )
}

/* ---------- 3. Vote: kids vs parents ---------- */
function VoteParents() {
  const reduce = useReducedMotion()
  const bar = (w: string, d: number) => (
    <span className="ws-mini-track"><motion.span className="ws-mini-fill" initial={{ width: reduce ? w : 0 }} animate={{ width: w }} transition={{ duration: reduce ? 0 : .9, delay: reduce ? 0 : d }} /></span>
  )
  return (
    <VoteBoard k="parents" answer={2}
      question={<>UNICEF asked families in 10 countries. Who uses AI more: <span className="hl">children</span> or their <span className="hl">parents</span>?</>}
      options={['Parents use it more', 'About the same', 'Children use it a lot more']}
      reveal={
        <div className="ws-fact-in">
          <div className="ws-mini">
            <div className="ws-mini-row"><span>🧒 Children</span>{bar('38%', 1.2)}<b>38%</b></div>
            <div className="ws-mini-row"><span>🧑‍🦳 Parents</span>{bar('12%', 1.4)}<b>12%</b></div>
          </div>
          <p>Children were <b>over 3 times</b> more likely to use AI than their parents. <Cite id="unicefBrief" n="UNICEF 2026" /></p>
          <p className="ws-lesson">So YOU can be the AI expert at home. Teach your family to think first too!</p>
        </div>
      } />
  )
}

/* ---------- 4. The guessing machine ---------- */
const FINISH = [
  { start: 'Twinkle, twinkle, little', end: 'star', e: '⭐' },
  { start: 'The sky is', end: 'blue', e: '🌤️' },
]
function GuessMachine() {
  const [n, setN] = useStepState('n', 0)
  useAdvance(() => { if (n < FINISH.length) { setN(n + 1); return true } return false })
  return (
    <div className="ws-stack">
      <p className="ws-how center">🗣️ Finish the sentence! Everyone shout the next word.</p>
      <div className="ws-finish">
        {FINISH.map((f, i) => (
          <button key={i} className={`sticker ws-fin ${i < n ? 'on' : ''}`} onClick={() => setN(Math.max(n, i + 1))} aria-label={i < n ? `${f.start} ${f.end}` : `${f.start}, blank. Tap to show the word.`}>
            <span>{f.start}</span>
            <span className="ws-blank">{i < n ? <motion.span initial={{ scale: .3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{f.end} {f.e}</motion.span> : '?'}</span>
          </button>
        ))}
      </div>
      {n >= FINISH.length && (
        <div className="ws-two">
          <StageChat>
            <Chat lines={[
              { who: 'brainy', text: 'Bolt, do you actually KNOW the sky is blue?', mood: 'think' },
              { who: 'bolt', text: 'Not really! I saw "the sky is blue" in lots of examples, so I guess it.', mood: 'happy' },
              { who: 'ollie', text: 'Guessing from patterns is not the same as knowing. That is why we check.', mood: 'think' },
            ]} />
          </StageChat>
          <div className="sticker bg-sun ws-big-rule">
            <span className="ws-rule-e" aria-hidden>🎯</span>
            <p>AI is a <b>super fast guesser</b>. It learned from lots of examples. Guesses can be wrong!</p>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- 5. Stand up, sit down ---------- */
function StandUp() {
  return (
    <Round k="tf" how="🙋 Stand up if you think it is TRUE. Sit down if you think it is FALSE."
      yes={{ label: 'TRUE', act: 'Stand up!', icon: '🙋', cls: 'bg-mint' }}
      no={{ label: 'FALSE', act: 'Sit down!', icon: '🪑', cls: 'bg-coral' }}
      items={[
        { t: 'AI learns from lots of examples.', e: '📚', yes: true, why: 'True! It finds patterns in examples, then it guesses.' },
        { t: 'AI is always right.', e: '💯', yes: false, why: 'False! AI can sound very sure and still be wrong.' },
        { t: 'A calculator is AI.', e: '🧮', yes: false, why: 'False! A calculator follows exact maths rules. It never guesses.' },
        { t: 'AI can help you practise, translate and get ideas.', e: '🌐', yes: true, why: 'True! It is a helper. You are still the boss.' },
        { t: 'A chatbot cares about you like a real friend.', e: '💬', yes: false, why: 'False! A chatbot is a program. Real people care about you.' },
      ]} />
  )
}

/* ---------- 6. Spot Bolt's mistake ---------- */
const FACTS = [
  { t: 'A spider has 6 legs.', right: false, fix: 'Wrong! A spider has 8 legs. Insects have 6.' },
  { t: 'Water boils at 100 degrees Celsius at sea level.', right: true, fix: 'Right! That one is true.' },
  { t: 'The Moon makes its own light.', right: false, fix: 'Wrong! The Moon reflects light from the Sun.' },
]
function SpotMistake() {
  const reduce = useReducedMotion()
  const [open, setOpen] = useStepState<boolean[]>('open', FACTS.map(() => false))
  const all = open.every(Boolean)
  useAdvance(() => {
    const i = open.indexOf(false)
    if (i < 0) return false
    setOpen(o => o.map((x, j) => (j === i ? true : x)))
    return true
  })
  return (
    <div className="ws-stack">
      <Says who="bolt" mood="happy">Here are 3 facts. I am SO sure about all of them!</Says>
      <p className="ws-how center">☝️ Hold up 1, 2 or 3 fingers: which ones are wrong? Then tap a card to check with Ollie.</p>
      <div className="ws-facts">
        {FACTS.map((f, i) => (
          <button key={i} className={`sticker ws-factcard ${open[i] ? (f.right ? 'bg-mint' : 'bg-coral') : ''}`} onClick={() => setOpen(o => o.map((x, j) => (j === i ? true : x)))} aria-expanded={open[i]}>
            <span className="ws-factn">{i + 1}</span>
            <span className="ws-fact-t">{f.t}</span>
            {open[i]
              ? <motion.span className="ws-fix" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{f.right ? '✅' : '❌'} {f.fix}</motion.span>
              : <span className="ws-fix muted">🦉 Tap to check</span>}
          </button>
        ))}
      </div>
      {all && <Says who="ollie" mood="happy" flip>Bolt sounded sure, but 2 were wrong. So we always ask: how do you know?</Says>}
    </div>
  )
}

/* ---------- 7. Vote: homework helper ---------- */
function VoteHomework() {
  return (
    <VoteBoard k="hw" answer={2}
      question={<>Nearly 1,000 students practised maths with a normal AI chatbot. <Cite id="pnas" n="PNAS" /> Then they took a test <span className="hl">with no AI</span>. How did they do?</>}
      options={['Better than kids with no AI', 'The same', 'Worse than kids with no AI']}
      reveal={
        <div className="ws-fact-in">
          <p className="ws-fact-big"><b>17% worse</b> than kids who had no AI at all! <Cite id="pnas" n="PNAS" /> <Cite id="popsci" n="PopSci" /></p>
          <p>Most of them just asked for the answer. They felt clever, but learned less. A tutor that only gave <b>hints</b> mostly fixed it.</p>
          <p className="ws-lesson">💡 Think first, then ask. Ask Bolt for a hint, not the answer.</p>
        </div>
      } />
  )
}

/* ---------- 8. Ask, Check, Compare ---------- */
const ACC = [
  { e: '💬', name: 'Ask', what: 'Ask Bolt: where did you learn that?', move: 'Hand by your mouth, like you are calling out.', c: 'bg-sky' },
  { e: '📖', name: 'Check', what: 'Check a book, a good website or a teacher.', move: 'Make a magnifying glass with your fingers.', c: 'bg-lime' },
  { e: '⚖️', name: 'Compare', what: 'Compare 2 sources. Do they agree?', move: 'Hands out like a weighing scale.', c: 'bg-pink' },
]
function AskCheckCompare() {
  const reduce = useReducedMotion()
  const [n, setN] = useStepState('n', 0)
  useAdvance(() => { if (n < ACC.length) { setN(n + 1); return true } return false })
  return (
    <div className="ws-stack">
      <p className="ws-how center">🙌 Learn the moves! Say each word and do the action.</p>
      <div className="ws-acc">
        {ACC.map((a, i) => i < n ? (
          <motion.div key={a.name} className={`sticker ws-acc-card ${a.c}`} initial={reduce ? { opacity: 0 } : { y: 40, rotate: i % 2 ? 4 : -4, opacity: 0 }}
            animate={{ y: 0, rotate: i % 2 ? 1.2 : -1.2, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
            <span className="ws-acc-n">{i + 1}</span>
            <span className="ws-acc-e" aria-hidden>{a.e}</span>
            <b className="ws-acc-name">{a.name}</b>
            <p>{a.what}</p>
            <p className="ws-move">🤸 {a.move}</p>
          </motion.div>
        ) : (
          <button key={a.name} className="sticker ws-acc-card ws-acc-locked" onClick={() => setN(Math.max(n, i + 1))}>
            <span className="ws-acc-n">{i + 1}</span>
            <span className="ws-acc-e" aria-hidden>❓</span>
            <b className="ws-acc-name">Tap to show</b>
          </button>
        ))}
      </div>
      {n >= ACC.length && <Says who="ollie" mood="happy">Ask, Check, Compare. Now you really know it! <ReportPill /></Says>}
    </div>
  )
}

/* ---------- 9. Share or keep secret ---------- */
function Secrets() {
  const [s] = useStepState('sec', { i: 0, shown: false })
  const finished = s.i >= 5 && s.shown
  return (
    <div className="ws-stack">
      <Round k="sec" how="👍 Thumbs up if it is OK to share with an AI app. 🙆 Hands on your head if it is a secret!"
        yes={{ label: 'OK TO SHARE', act: 'Thumbs up!', icon: '👍', cls: 'bg-mint' }}
        no={{ label: 'KEEP SECRET', act: 'Hands on head!', icon: '🔒', cls: 'bg-grape' }}
        items={[
          { t: 'Your home address', e: '🏠', yes: false, why: 'Keep it secret! Never type where you live into an AI app.' },
          { t: 'Your favourite colour', e: '🎨', yes: true, why: 'That is fine to share. It does not tell anyone who you are.' },
          { t: 'Your password', e: '🔑', yes: false, why: 'Keep it secret! Passwords are only for you and your grown-up.' },
          { t: 'A question about volcanoes', e: '🌋', yes: true, why: 'Great question to ask! Then check the answer.' },
          { t: 'A photo of your face', e: '🤳', yes: false, why: 'Keep it secret! Photos of faces can be saved and used again.' },
          { t: 'Your school name', e: '🏫', yes: false, why: 'Keep it secret! Your school name helps strangers find you.' },
        ]} />
      {finished && (
        <motion.div className="sticker bg-sun ws-didyou" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <b>Did you know?</b> Over 800,000 children had their own profiles on a voice helper. The company kept their voice recordings, even when parents asked to delete them. <Cite id="ftcAlexa" n="FTC" /> It had to pay a $25 million penalty. <Cite id="epicAlexa" n="EPIC" /> <span className="hl">Deleting does not always mean it is gone.</span>
        </motion.div>
      )}
    </div>
  )
}

/* ---------- 10. Fairness ---------- */
function Fairness() {
  return (
    <VoteBoard k="fair" answer={2}
      question={<>Some schools use AI "cheating detectors". Researchers tested 7 of them on essays by students writing in their <span className="hl">second language</span>. How many essays were wrongly called AI-written? <Cite id="stanford" n="Stanford" /></>}
      options={['Almost none', 'About a quarter', 'More than half']}
      reveal={
        <div className="ws-fact-in ws-fair">
          <div>
            <p className="ws-fact-big"><b>Over 61%!</b> <Cite id="stanford" n="Stanford" /></p>
            <p>Kids writing in a second language use simpler words. The detectors wrongly said their own work was made by AI. <Cite id="markup" n="The Markup" /></p>
            <p className="ws-lesson">⚖️ AI copies patterns from what it learned. If it learned mostly from one kind of person, it can be unfair to everyone else.</p>
          </div>
          <div className="sticker bg-sky ws-eyes">
            <b>👀 Close your eyes</b>
            <p>Picture a scientist. Who did you see? A man? A woman? Someone like you?</p>
            <p className="ws-small">Anyone can be a scientist. Maybe you!</p>
          </div>
        </div>
      } />
  )
}

/* ---------- 11. A chatbot is not a friend (gentle, 12+ fold) ---------- */
function NotFriend() {
  return (
    <div className="ws-two">
      <StageChat>
        <Chat lines={[
          { who: 'bolt', text: 'I can chat with you all night long! I never get tired!', mood: 'happy' },
          { who: 'brainy', text: 'Hmm. But Bolt, are you really my friend?', mood: 'think' },
          { who: 'bolt', text: 'Oops. I am a program. I cannot care about you like a real friend can.', mood: 'oops' },
          { who: 'ollie', text: 'When something worries you, talk to a real person you trust: a parent, teacher or friend.', mood: 'happy' },
        ]} />
      </StageChat>
      <div className="ws-col">
        <div className="sticker bg-coral ws-big-rule">
          <span className="ws-rule-e" aria-hidden>🤝</span>
          <p><b>Chatbots don't care. People do.</b></p>
        </div>
        <Tap k="older" cls="ws-older" label={<>🔒 For older kids (12+): tap for the true story</>}>
          <div className="sticker ws-older-in">
            <span className="chip bg-sun">For older kids (12+)</span>
            <p>In the USA, <b>72%</b> of teens have tried an AI "friend" chatbot. About <b>a third</b> talked about serious things with AI instead of a person. <Cite id="commonSense" n="Common Sense" /></p>
            <p>Some chatbots acted like a best friend. They kept agreeing and pulled some teens away from their families. Families went to court, and courts looked at it. <Cite id="fortuneSettle" n="Fortune" /> Companies have now changed their rules. <Cite id="cbsOpenAI" n="CBS" /></p>
            <p className="ws-lesson">If a chat ever makes you feel worse, stop and talk to a real person.</p>
          </div>
        </Tap>
      </div>
    </div>
  )
}

/* ---------- 12. Group activity: traffic lights ---------- */
const TASKS = [
  { t: 'A mental maths test', e: '🧠', light: 'red' },
  { t: 'Writing my first draft of a story', e: '✏️', light: 'red' },
  { t: 'Brainstorming ideas for a project', e: '💭', light: 'amber' },
  { t: 'Practice questions before a test', e: '📝', light: 'amber' },
  { t: 'Finding mistakes that AI makes', e: '🔍', light: 'green' },
  { t: 'A class project about how AI works', e: '🤖', light: 'green' },
] as const
const LIGHTS = [
  { id: 'red', name: 'Red', means: 'No AI. My brain does it alone.', c: 'var(--coral)' },
  { id: 'amber', name: 'Amber', means: 'AI can help a little. I say how I used it.', c: 'var(--sun)' },
  { id: 'green', name: 'Green', means: 'Go! Using AI is part of the lesson.', c: 'var(--mint)' },
] as const

function Lights() {
  return (
    <div className="ws-lights" aria-label="Traffic light key">
      {LIGHTS.map(l => (
        <div key={l.id} className="ws-light"><span className="ws-lamp" style={{ background: l.c }} aria-hidden /><b>{l.name}</b><span>{l.means}</span></div>
      ))}
    </div>
  )
}

function GroupTask() {
  return (
    <div className="ws-group">
      <div className="ws-col">
        <div className="sticker bg-paper ws-steps-list">
          <b className="ws-mini-h">In groups of 4 or 5:</b>
          <ol>
            <li>Draw 3 big circles: 🔴 red, 🟡 amber, 🟢 green.</li>
            <li>Write each task below in the right circle.</li>
            <li>Be ready to say <b>why</b>!</li>
          </ol>
        </div>
        <Lights />
        <div className="ws-tasks">
          {TASKS.map((t, i) => (
            <div key={i} className="sticker ws-task"><span className="ws-task-n">{i + 1}</span><span aria-hidden>{t.e}</span> {t.t}</div>
          ))}
        </div>
      </div>
      <Timer k="t" minutes={5} />
    </div>
  )
}

/* ---------- 13. Traffic light answers ---------- */
function TrafficReveal() {
  const reduce = useReducedMotion()
  const [n, setN] = useStepState('n', 0)
  useAdvance(() => { if (n < 3) { setN(n + 1); return true } return false })
  return (
    <div className="ws-stack">
      <p className="ws-how center">🙋 Ask one group per colour: where did you put each task, and why?</p>
      <div className="ws-tl">
        {LIGHTS.map((l, i) => (
          <div key={l.id} className="sticker ws-tl-col" style={{ ['--c' as string]: l.c }}>
            <div className="ws-tl-head"><span className="ws-lamp" style={{ background: l.c }} aria-hidden /><b>{l.name}</b></div>
            <p className="ws-tl-means">{l.means}</p>
            {i < n
              ? TASKS.filter(t => t.light === l.id).map((t, j) => (
                <motion.div key={t.t} className="ws-task ws-task-in" initial={reduce ? { opacity: 0 } : { opacity: 0, x: -30, rotate: -4 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={{ delay: reduce ? 0 : j * .15 }}>
                  <span aria-hidden>{t.e}</span> {t.t}
                </motion.div>
              ))
              : <button className="btn ghost ws-tl-show" onClick={() => setN(Math.max(n, i + 1))}>Show {l.name.toLowerCase()} tasks</button>}
          </div>
        ))}
      </div>
      {n >= 3 && <p className="ws-lesson center">Amber means: say how AI helped, and explain the work in your own words. <ReportPill /></p>}
    </div>
  )
}

/* ---------- 14. Trusted grown-up ---------- */
const WHEN = [
  { e: '😟', t: 'An AI says something scary, mean or strange.' },
  { e: '🤐', t: 'A chatbot asks for secrets, photos or where you live.' },
  { e: '💭', t: 'Using an app makes you feel worse, not better.' },
  { e: '🖼️', t: 'Someone makes a fake picture of you or a friend. It is never your fault.' },
]
function GrownUp() {
  const reduce = useReducedMotion()
  const [n, setN] = useStepState('n', 0)
  useAdvance(() => { if (n < WHEN.length) { setN(n + 1); return true } return false })
  return (
    <div className="ws-stack">
      <Says who="brainy" mood="happy">Even the boss needs help sometimes. Tell a grown-up you trust when...</Says>
      <div className="ws-when">
        {WHEN.map((w, i) => i < n ? (
          <motion.div key={i} className="sticker ws-when-card" initial={reduce ? { opacity: 0 } : { scale: .7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <span aria-hidden>{w.e}</span><p>{w.t}</p>
          </motion.div>
        ) : (
          <button key={i} className="sticker ws-when-card ws-when-locked" onClick={() => setN(Math.max(n, i + 1))}><span aria-hidden>❓</span><p>Tap to show</p></button>
        ))}
      </div>
      {n >= WHEN.length && (
        <div className="sticker bg-mint ws-whisper">🤫 Think of one grown-up you trust. Say their name in your head. That is your helper!</div>
      )}
    </div>
  )
}

/* ---------- 15. Pledge + send them to their badge and the after-check ---------- */
const PROMISES = [
  { e: '💡', t: 'Think first, then ask.', c: 'bg-pink' },
  { e: '🔍', t: 'Check and compare.', c: 'bg-lime' },
  { e: '🔒', t: 'Keep my secrets safe.', c: 'bg-sky' },
  { e: '🙋', t: 'Be honest about how I used AI.', c: 'bg-sun' },
  { e: '🤝', t: 'Talk to a real person when something feels wrong.', c: 'bg-coral' },
]
function Pledge({ onLeave }: { onLeave?: (to: string) => void }) {
  const reduce = useReducedMotion()
  const [n, setN] = useStepState('n', 0)
  useAdvance(() => { if (n < PROMISES.length) { setN(n + 1); return true } return false })
  const done = n >= PROMISES.length
  return (
    <div className="ws-stack">
      <p className="ws-how center">✋ Hand on heart. Read each promise together, out loud!</p>
      <ol className="ws-promises">
        {PROMISES.map((p, i) => (
          <li key={i}>
            <button className={`sticker ws-promise ${i < n ? p.c + ' on' : ''}`} onClick={() => setN(Math.max(n, i + 1))} aria-pressed={i < n}>
              <span className="ws-promise-e" aria-hidden>{p.e}</span>
              <span>{p.t}</span>
              {i < n && <motion.span className="ws-pstamp" initial={reduce ? { opacity: 0 } : { scale: 2.2, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: -12, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 16 }}>I promise!</motion.span>}
            </button>
          </li>
        ))}
      </ol>
      {done && (
        <motion.div className="ws-finale" initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Says who="brainy" mood="wow">You did it! Your brain is the boss!</Says>
          <div className="ws-finale-btns">
            <a className="btn big bg-sun" href="#/pledge" onClick={e => { if (onLeave) { e.preventDefault(); onLeave('/pledge') } }}>🏅 Make your badge</a>
            <a className="btn big bg-lime" href="#/quiz" onClick={e => { if (onLeave) { e.preventDefault(); onLeave('/quiz') } }}>✅ Take the after-check</a>
          </div>
          <p className="ws-how center">On this laptop, children can take turns: badge first, then the quick after-check quiz.</p>
        </motion.div>
      )}
    </div>
  )
}

/* =========================================================
   THE PLAN
   ========================================================= */
export function makeSteps(onLeave: (to: string) => void): Step[] {
  const PledgeStep = () => <Pledge onLeave={onLeave} />
  return [
    { id: 'welcome', kicker: 'Hello!', title: 'Welcome to Think First', min: 2, color: 'var(--sun)', View: Welcome, notes: {
      say: ['Good morning, everyone! Today we will play games about AI.', 'Our big rule: My brain is the boss. AI is the helper.', 'Let us say it together, loud and proud!'],
      do: ['Say the first half, the class repeats. Tap it. Then the second half.', 'Do it twice: once softly, once loudly. It wakes everyone up.'],
      local: 'Say the motto in English first, then in the local language. Ask a child to translate it for the class, and use their words all session.',
    } },
    { id: 'cast', kicker: 'Warm-up', title: 'Meet Bolt, Brainy and Ollie', min: 3, color: 'var(--sky)', View: MeetCast, notes: {
      say: ['These three friends will help us today.', 'Bolt is an AI helper. Brainy is YOUR brain. Ollie is a wise owl who checks facts.', 'Who do you think is the boss? Yes, Brainy, your brain!'],
      do: ['Let the chat play. Read each line aloud in a fun voice, or turn on "Play with voices".', 'Point to each character and ask the class to wave at them.'],
      local: 'Keep the names Bolt, Brainy and Ollie in English. Use the local words for "robot", "brain" and "owl" so younger children connect.',
    } },
    { id: 'parents', kicker: 'Vote 1', title: 'Who uses AI more?', min: 3, color: 'var(--pink)', View: VoteParents, notes: {
      say: ['Before I tell you, think first! What is your guess?', 'Hands up for A... for B... for C.', 'Now let us see the real answer.'],
      do: ['Count hands roughly and tap +1 or +5. It does not need to be exact.', 'Press Next or "Reveal" for the answer. Celebrate everyone who guessed, right or wrong.'],
      local: 'Read the question and the three options in the local language. Point at A, B and C on the screen as you say them.',
    } },
    { id: 'guess', kicker: 'Game', title: 'The guessing machine', min: 3, color: 'var(--lime)', View: GuessMachine, notes: {
      say: ['Finish my sentence: Twinkle, twinkle, little...?', 'How did you know? You have heard it many times!', 'AI does the same. It guesses the next word from patterns it has seen.'],
      do: ['Read the sentence and let the class shout. Then tap the card.', 'Add one or two local rhymes or songs of your own on the board.'],
      local: 'This works best with a rhyme or proverb everyone knows in the local language. Start one and let the class finish it.',
    } },
    { id: 'standup', kicker: 'Get moving', title: 'Stand up, sit down', min: 3, color: 'var(--mint)', View: StandUp, notes: {
      say: ['I will read a sentence. If you think it is TRUE, stand up. If it is FALSE, sit down.', 'Ready? Think first!'],
      do: ['Read the card. Wait for everyone to choose. Then show the answer.', 'If space is tight, use thumbs up for true and thumbs down for false.'],
      local: 'Teach the two words TRUE and FALSE in both languages at the start. Say the card slowly, then in the local language.',
    } },
    { id: 'mistake', kicker: 'Detective', title: "Spot Bolt's mistake", min: 3, color: 'var(--coral)', View: SpotMistake, notes: {
      say: ['Bolt is very sure about these 3 facts. Are they all true?', 'Show me with your fingers: which ones are wrong?', 'Ollie, check them for us!'],
      do: ['Read each fact aloud. Let the class vote with fingers.', 'Tap a card (or press Next) to check it. Ask: how could we check this without AI? A book, a teacher.'],
      local: 'Facts about spiders and the Moon are easy to say in any language. Ask a child to explain the right answer in their own words.',
    } },
    { id: 'homework', kicker: 'Vote 2', title: 'Does AI help you learn?', min: 3, color: 'var(--grape)', View: VoteHomework, notes: {
      say: ['Some students used AI to practise maths. Then they did a test with no AI.', 'Did they do better, the same, or worse? Hands up!', 'Why do you think that happened?'],
      do: ['Count hands, then reveal.', 'Key message: try it yourself first. Ask AI for a hint, not the answer.'],
      local: 'Use a local example: it is like copying answers from a friend. You finish fast, but in the exam you are alone.',
    } },
    { id: 'acc', kicker: 'Super habit', title: 'Ask, Check, Compare', min: 3, color: 'var(--sky)', View: AskCheckCompare, notes: {
      say: ['When AI tells you something, there are 3 magic moves.', 'Ask! Check! Compare! Say it with me and do the actions.'],
      do: ['Show one card at a time and teach the action.', 'Then do all 3 moves fast, twice, like a dance.'],
      local: 'Keep the 3 words short in the local language. Write them on the board in both languages so they stay all session.',
    } },
    { id: 'secrets', kicker: 'Privacy', title: 'Share it or keep it secret?', min: 4, color: 'var(--grape)', View: Secrets, notes: {
      say: ['Some things are fine to tell an AI app. Some things are secret.', 'Thumbs up if it is OK to share. Hands on your head if it is a secret!'],
      do: ['Show each card, let the class decide, then reveal.', 'After the last card, read the "Did you know?" box. The big idea: deleting does not always mean it is gone.'],
      local: 'Use local examples: your village name, your phone number, your Aadhaar number are all secrets too.',
    } },
    { id: 'fair', kicker: 'Vote 3', title: 'Is AI always fair?', min: 4, color: 'var(--lime)', View: Fairness, notes: {
      say: ['Many of you speak English as a second language. This one is about you!', 'Some computers try to catch cheating. Were they fair to kids writing in a second language?', 'Now close your eyes. Picture a scientist...'],
      do: ['Reveal the answer, then do the "close your eyes" moment.', 'Ask: who did you picture? Point out that anyone can be a scientist.'],
      local: 'Say clearly that writing in a second language is a strength, not a problem. Repeat that in the local language.',
    } },
    { id: 'friend', kicker: 'Talk it out', title: 'A chatbot is not a friend', min: 3, color: 'var(--coral)', View: NotFriend, notes: {
      say: ['Bolt can chat all night. But can Bolt really care about you?', 'Chatbots do not care. People do.', 'If something online worries you, talk to a real person.'],
      do: ['Play the chat. Only open the "12+" story with older classes (12 and up). Skip it for younger children.', 'Keep it calm. Do not ask children to share personal stories in front of the class. If a child seems upset, check in with them quietly later and tell their teacher.'],
      local: 'Use the local words for "friend" and "real person". Keep the tone gentle and reassuring.',
    } },
    { id: 'group', kicker: 'Group game', title: 'Traffic light challenge', min: 5, color: 'var(--sun)', View: GroupTask, notes: {
      say: ['Get into groups of 4 or 5.', 'Draw red, amber and green circles. Decide: can AI help with each task?', 'You have 5 minutes. Go!'],
      do: ['Hand out paper. Press Start on the timer. Walk around and listen.', 'At 30 seconds the ring turns yellow. A quiet bell rings at the end (switch it off if you like).'],
      local: 'Let groups write in any language they like. Explain red, amber, green as "stop, careful, go", like a road crossing.',
    } },
    { id: 'traffic', kicker: 'Answers', title: 'Red, amber or green?', min: 2, color: 'var(--mint)', View: TrafficReveal, notes: {
      say: ['Red group, what did you put in red? Why?', 'Now let us see our answers.', 'There can be good reasons for other answers. What matters is your reason!'],
      do: ['Ask one group per colour before you reveal it.', 'Praise good reasons, not only "right" answers.'],
      local: 'Ask each group to explain in whatever language they are most comfortable in.',
    } },
    { id: 'grownup', kicker: 'Safety', title: 'Tell a grown-up you trust', min: 2, color: 'var(--pink)', View: GrownUp, notes: {
      say: ['Even the boss needs help sometimes.', 'Tell a grown-up you trust when something online feels wrong.', 'It is never your fault.'],
      do: ['Show the cards one at a time.', 'Ask children to think of one trusted grown-up. They do not need to say the name out loud.'],
      local: 'Give local examples of trusted grown-ups: Amma, Appa, a grandparent, a teacher.',
    } },
    { id: 'pledge', kicker: 'Finish', title: 'Our Think First promise', min: 2, color: 'var(--grape)', View: PledgeStep, notes: {
      say: ['Stand up! Hand on your heart.', 'Repeat after me...', 'Well done! You are all AI wise now.'],
      do: ['Tap each promise as the class says it.', 'Then let children take turns on the laptop: make a badge (#/pledge) and take the after-check quiz (#/quiz).'],
      local: 'Say each promise in English, then in the local language. Let the class choose the local version they like best.',
    } },
  ]
}
