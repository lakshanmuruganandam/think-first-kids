import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, type MotionStyle } from 'framer-motion'
import { Cite, GuessGate, LevelHeader, NextLevel, Reveal, useBrain } from '../core'
import { Brainy, Chat, Ollie } from '../characters'
import './Wrong.css'

/* =========================================================
   LEVEL 2: WHEN AI GOES WRONG
   Signature interaction: CASE FILES. Every real story is a detective folder
   the child opens. Inside: what happened, why it matters, a big stamped LESSON.
   Pressing "I got the lesson" stamps GOT IT and charges the brain battery.
   Charge budget (22): 10 cases x 1, two GuessGates x up to 4, all 5 rules = 4.
   ========================================================= */

type Case = {
  id: string
  no: string
  title: string
  where: string
  happened: ReactNode
  matters: ReactNode
  lesson: string
  extra?: ReactNode
  msg: string
}

const PIECE_COLOURS = ['#ffc93c', '#ff6b6b', '#3ddc97', '#4cc9f0', '#8b5cf6', '#ff8fcf', '#b8f35a']

/* ---------- little CSS-shape burst (ink splats / confetti) ---------- */
function Burst({ count = 10, spread = 90, big = false }: { count?: number; spread?: number; big?: boolean }) {
  const reduce = useReducedMotion()
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + Math.random() * .5
    const d = spread * (.6 + Math.random() * .6)
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: Math.random() * 360, c: PIECE_COLOURS[i % PIECE_COLOURS.length], s: i % 3 }
  }), [count, spread])
  if (reduce) return null
  return (
    <span className="wr-burst" aria-hidden>
      {bits.map((b, i) => (
        <motion.span key={i} className={`wr-bit s${b.s} ${big ? 'big' : ''}`} style={{ background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, scale: .4, rotate: 0 }}
          animate={{ x: b.x, y: b.y, opacity: 0, scale: 1, rotate: b.r }}
          transition={{ duration: big ? 1.4 : .8, ease: 'easeOut' }} />
      ))}
    </span>
  )
}

function Clip() {
  return (
    <svg className="wr-clip" width="34" height="74" viewBox="0 0 34 74" aria-hidden>
      <path d="M10 22 V58 a7 7 0 0 0 14 0 V12 a10 10 0 0 0 -20 0 V54" fill="none" stroke="#1d1b3a" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 22 V58 a7 7 0 0 0 14 0 V12 a10 10 0 0 0 -20 0 V54" fill="none" stroke="#c9cbd6" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/* =========================================================
   CASE FOLDER
   ========================================================= */
function CaseFolder({ c, colour }: { c: Case; colour: string }) {
  const [open, setOpen] = useState(false)
  const [justGot, setJustGot] = useState(false)
  const { charge, earned } = useBrain()
  const reduce = useReducedMotion()
  const solved = earned('wrong:case:' + c.id)

  const gotIt = () => {
    charge('wrong:case:' + c.id, 1, c.msg)
    setJustGot(true)
  }

  return (
    <motion.article layout={!reduce} id={'case-' + c.id} className={`wr-folder ${open ? 'is-open' : ''} ${solved ? 'is-solved' : ''}`}
      style={{ '--fc': colour } as unknown as MotionStyle}>
      <button className="wr-cover" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={'case-in-' + c.id}>
        <span className="wr-tab">Case {c.no}</span>
        <span className="wr-peek" aria-hidden />
        <Clip />
        <span className="wr-where">{c.where}</span>
        <span className="wr-title">{c.title}</span>
        <span className="wr-cover-foot">
          <span className={`wr-stamp ${solved ? 'ok' : ''}`}>{solved ? 'Solved ✓' : open ? 'Reading…' : 'Open me'}</span>
          <span className="wr-open-hint">{open ? 'Close file ▲' : 'Tap to open ▼'}</span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={'case-in-' + c.id} className="wr-inside"
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: .35, ease: [.2, .8, .2, 1] }}>
            <div className="wr-inside-pad">
              <div className="wr-papers">
                <div className="wr-paper">
                  <span className="wr-paper-h">What happened</span>
                  <p>{c.happened}</p>
                </div>
                <div className="wr-paper wr-note">
                  <span className="wr-paper-h">Why it matters for kids</span>
                  <p>{c.matters}</p>
                </div>
              </div>

              {c.extra && <div className="wr-extra">{c.extra}</div>}

              <div className="wr-lesson-row">
                <motion.div className="wr-lesson"
                  initial={reduce ? false : { scale: 2.2, rotate: -18, opacity: 0 }}
                  animate={{ scale: 1, rotate: -3, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 15, delay: .25 }}>
                  <span className="wr-lesson-k">Lesson</span>
                  <strong>{c.lesson}</strong>
                </motion.div>

                <div className="wr-got">
                  {solved ? (
                    <motion.div className="wr-gotit" initial={reduce || !justGot ? false : { scale: 2.6, rotate: 20, opacity: 0 }}
                      animate={{ scale: 1, rotate: 8, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 14 }}>
                      Got it!
                      {justGot && <Burst count={12} spread={80} />}
                    </motion.div>
                  ) : (
                    <button className="btn big wr-got-btn" onClick={gotIt}>I got the lesson</button>
                  )}
                  {solved && (
                    <div className="wr-got-say">
                      <Brainy size={56} mood="happy" />
                      <span className="bubble chat-b wr-mini-bubble">Saved in my brain!</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}

/* =========================================================
   VISUALS inside the folders
   ========================================================= */
function PracticeVsTest() {
  const reduce = useReducedMotion()
  const S = 2.4 // px per percent
  const t = (d: number) => reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 70, damping: 14, delay: d }
  return (
    <figure className="wr-bars" aria-label="Kids with normal ChatGPT: 48 percent more practice problems solved, but 17 percent worse on the real test, compared with kids who had no AI.">
      <div className="wr-bars-plot">
        <div className="wr-bars-col">
          <div className="wr-bars-up">
            <motion.span className="wr-bars-num" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: reduce ? 0 : .9 }}>+48%</motion.span>
            <motion.div className="wr-bar up" initial={{ height: 0 }} whileInView={{ height: 48 * S }} viewport={{ once: true }} transition={t(.1)} />
          </div>
          <div className="wr-bars-down" />
        </div>
        <div className="wr-bars-col">
          <div className="wr-bars-up" />
          <div className="wr-bars-down">
            <motion.div className="wr-bar down" initial={{ height: 0 }} whileInView={{ height: 17 * S }} viewport={{ once: true }} transition={t(.7)} />
            <motion.span className="wr-bars-num" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: reduce ? 0 : 1.4 }}>17% worse</motion.span>
          </div>
        </div>
        <span className="wr-bars-zero"><span>Kids with no AI</span></span>
      </div>
      <figcaption className="wr-bars-labels">
        <span>Practice problems solved</span>
        <span>Score on the real test</span>
      </figcaption>
    </figure>
  )
}

function BrainLinks() {
  const nodes = [[20, 20], [60, 12], [96, 26], [16, 64], [56, 54], [96, 70], [40, 92], [80, 96]]
  const all: [number, number][] = [[0, 1], [1, 2], [0, 3], [0, 4], [1, 4], [2, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 7], [1, 5], [0, 6]]
  const lanes = [
    { name: 'Brain only', n: 16, c: '#ff8fcf' },
    { name: 'Google search', n: 10, c: '#ffc93c' },
    { name: 'ChatGPT', n: 4, c: '#4cc9f0' },
  ]
  return (
    <figure className="wr-links">
      <div className="wr-links-row">
        {lanes.map((l, li) => (
          <div key={l.name} className="wr-links-lane">
            <svg viewBox="0 0 116 110" aria-hidden>
              {all.slice(0, l.n).map(([a, b], i) => (
                <motion.line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="#1d1b3a" strokeWidth="3" strokeLinecap="round"
                  initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: .5, delay: li * .3 + i * .04 }} />
              ))}
              {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill={l.c} stroke="#1d1b3a" strokeWidth="3" />)}
            </svg>
            <span>{l.name}</span>
          </div>
        ))}
      </div>
      <figcaption className="wr-small">A drawing to help you imagine, not a real brain scan. More lines = more brain connections.</figcaption>
    </figure>
  )
}

function StoryShapes() {
  const [ai, setAi] = useState(false)
  const own = [
    { r: '50%', c: '#ff6b6b', w: 54, rot: 0 },
    { r: '8px', c: '#ffc93c', w: 54, rot: 12 },
    { r: '50% 0', c: '#3ddc97', w: 54, rot: 0 },
    { r: '999px', c: '#8b5cf6', w: 84, rot: -8 },
    { r: '30% 70% 70% 30% / 30% 30% 70% 70%', c: '#ff8fcf', w: 58, rot: 20 },
    { r: '0 50%', c: '#b8f35a', w: 54, rot: 45 },
  ]
  return (
    <div className="wr-shapes">
      <div className="wr-shapes-row" aria-hidden>
        {own.map((s, i) => (
          <motion.span key={i} className="wr-shape"
            animate={ai ? { borderRadius: '50%', backgroundColor: i % 2 ? '#4cc9f0' : '#5ccff2', width: 54, rotate: 0 } : { borderRadius: s.r, backgroundColor: s.c, width: s.w, rotate: s.rot }}
            transition={{ type: 'spring', stiffness: 160, damping: 14, delay: i * .05 }} />
        ))}
      </div>
      <div className="wr-toggle" role="group" aria-label="Story ideas">
        <button className={`wr-tog ${!ai ? 'on' : ''}`} onClick={() => setAi(false)} aria-pressed={!ai}>Own ideas</button>
        <button className={`wr-tog ${ai ? 'on' : ''}`} onClick={() => setAi(true)} aria-pressed={ai}>AI ideas</button>
      </div>
      <p className="wr-small">{ai ? 'Each story looks nice, but they all look alike.' : 'Every story is different. Tap "AI ideas" to see what happened.'}</p>
    </div>
  )
}

function GhostBook() {
  const [checked, setChecked] = useState(false)
  return (
    <div className="wr-book-wrap">
      <motion.div className={`wr-book ${checked ? 'ghost' : ''}`} animate={checked ? { rotate: -4, opacity: .55 } : { rotate: 2, opacity: 1 }}>
        <span className="wr-book-spine" />
        <span className="wr-book-t">A book the AI listed as a source</span>
        <AnimatePresence>
          {checked && (
            <motion.span className="wr-nf" initial={{ scale: 2.4, opacity: 0, rotate: 20 }} animate={{ scale: 1, opacity: 1, rotate: -10 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
              Does not exist
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <div className="wr-book-side">
        {!checked
          ? <button className="btn ghost" onClick={() => setChecked(true)}>🔎 Check the library</button>
          : <div className="wr-say"><Ollie size={60} mood="wow" /><span className="bubble chat-b wr-mini-bubble">Not found anywhere! AI made it up.</span></div>}
      </div>
    </div>
  )
}

function ExamCards() {
  const [state, setState] = useState<'teacher' | 'algo' | 'fixed'>('teacher')
  const grades = ['A', 'B', 'A', 'C', 'B', 'A', 'B', 'C', 'A', 'B']
  const lowered = [1, 3, 5, 8]
  const down = (g: string) => (g === 'A' ? 'B' : g === 'B' ? 'C' : 'D')
  return (
    <div className="wr-exam">
      <div className="wr-exam-row" aria-live="polite">
        {grades.map((g, i) => {
          const hit = state === 'algo' && lowered.includes(i)
          return (
            <motion.span key={i} className={`wr-grade ${hit ? 'hit' : ''}`} animate={hit ? { y: 16, rotate: i % 2 ? 8 : -8 } : { y: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 12, delay: hit ? lowered.indexOf(i) * .12 : 0 }}>
              {hit ? down(g) : g}
              {hit && <i aria-hidden>↓</i>}
            </motion.span>
          )
        })}
      </div>
      <div className="wr-exam-btns">
        {state === 'teacher' && <button className="btn ghost" onClick={() => setState('algo')}>Run the computer program</button>}
        {state === 'algo' && <button className="btn bg-sun" onClick={() => setState('fixed')}>📣 Students protest!</button>}
        {state === 'fixed' && <button className="btn ghost" onClick={() => setState('teacher')}>↻ Again</button>}
      </div>
      <p className="wr-small">
        {state === 'teacher' && 'These are teachers’ predicted grades. What will the program do?'}
        {state === 'algo' && 'About 4 in every 10 grades went down. Through no fault of the students.'}
        {state === 'fixed' && 'Reversed! Teacher grades were used instead. Speaking up worked.'}
      </p>
    </div>
  )
}

function VoiceBox() {
  const [tried, setTried] = useState(false)
  return (
    <div className="wr-voice">
      <motion.div className="wr-voice-box" animate={tried ? { x: [0, -8, 8, -6, 6, 0] } : {}} transition={{ duration: .5 }}>
        {['“Play my song”', '“What is 7 x 8?”', '“Good night”', '“Tell a joke”'].map((v, i) => <span key={i} className="wr-voice-b">{v}</span>)}
        <span className="wr-voice-lock">Kept 🔒</span>
      </motion.div>
      {!tried
        ? <button className="btn ghost" onClick={() => setTried(true)}>🗑 Parents ask: delete them</button>
        : <p className="wr-small"><b>Still there!</b> Even when parents asked, recordings were not deleted for a long time, or at all. <Cite id="ftcAlexa" n="FTC" /></p>}
    </div>
  )
}

function PhoneMock() {
  return (
    <div className="wr-phone" aria-label="A chat list with My AI pinned at the top">
      <div className="wr-phone-top" />
      <div className="wr-phone-row pin"><span className="wr-ava bot">AI</span><b>My AI</b><span className="wr-pin">📌 pinned</span></div>
      <div className="wr-phone-row"><span className="wr-ava" style={{ background: 'var(--pink)' }} /><b>Best friend</b></div>
      <div className="wr-phone-row"><span className="wr-ava" style={{ background: 'var(--sun)' }} /><b>Class group</b></div>
      <div className="wr-phone-row"><span className="wr-ava" style={{ background: 'var(--mint)' }} /><b>Cousin</b></div>
    </div>
  )
}

/* small no-charge think-first (the battery budget is spent by GuessGates elsewhere) */
function MiniGuess({ q, options, answer, reveal }: { q: string; options: string[]; answer: number; reveal: ReactNode }) {
  const [pick, setPick] = useState<number | null>(null)
  return (
    <div className="wr-mini">
      <span className="chip">Guess first</span>
      <p className="wr-mini-q">{q}</p>
      <div className="wr-mini-opts">
        {options.map((o, i) => (
          <button key={i} className={`wr-opt ${pick === null ? '' : i === answer ? 'right' : i === pick ? 'wrong' : 'dim'}`}
            onClick={() => pick === null && setPick(i)} aria-pressed={pick === i}>{o}{pick !== null && i === answer ? ' ✓' : ''}</button>
        ))}
      </div>
      <AnimatePresence>
        {pick !== null && <motion.div className="wr-mini-reveal" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>{reveal}</motion.div>}
      </AnimatePresence>
    </div>
  )
}

/* =========================================================
   THE CASES
   ========================================================= */
const TOO_MUCH: Case[] = [
  {
    id: 'turkey', no: '01', title: 'The maths class that got worse', where: 'Turkey · high school', msg: 'try first, then a hint!',
    happened: <>Nearly 1,000 students practised maths. Some had normal ChatGPT, some a tutor that only gave hints, some had no AI. <Cite id="pnas" n="PNAS" /></>,
    matters: <>Most kids with normal ChatGPT just asked for the answer. They felt clever, but learned less. The hint-only tutor mostly fixed it. <Cite id="popsci" n="PopSci" /></>,
    lesson: 'Try first. Then ask AI for a hint.',
    extra: (
      <GuessGate id="wrong-turkey" color="bg-sun"
        question="With normal ChatGPT, kids solved 48% more practice problems. How did they do on the real test, without AI?"
        options={['Much better', 'About the same', 'Worse']} answer={2}
        reveal={<><p style={{ marginBottom: 8 }}><b>Worse! 17% worse</b> than kids who had no AI at all. <Cite id="pnas" n="PNAS" /> <Cite id="popsci" n="PopSci" /></p><PracticeVsTest /></>} />
    ),
  },
  {
    id: 'mit', no: '02', title: 'Your brain on ChatGPT', where: 'USA · MIT study', msg: 'your brain did the work!',
    happened: <>54 people wrote essays. Some used only their brain, some used Google, some used ChatGPT. Caps on their heads measured brain activity. <Cite id="mit" n="MIT" /></>,
    matters: <>The ChatGPT group had the weakest brain connections. Scientists called it "cognitive debt". People who wrote first, then used AI, did best. This is early evidence, not proof.</>,
    lesson: 'Write it yourself first. Let AI help after.',
    extra: <BrainLinks />,
  },
  {
    id: 'stories', no: '03', title: 'The stories that all looked alike', where: 'UK · story study', msg: 'own ideas are best!',
    happened: <>Writers got story ideas from AI. Their stories were rated better written. <Cite id="creativity" n="study" /></>,
    matters: <>But the stories became more alike. If everyone uses the same helper, ideas start to look the same.</>,
    lesson: 'Your own ideas are your superpower.',
    extra: <StoryShapes />,
  },
  {
    id: 'books', no: '04', title: 'The books that did not exist', where: 'USA · high school', msg: 'always check sources!',
    happened: <>Two students used AI for a history project. It listed books as sources, but those books did not exist. <Cite id="hingham" n="case file" /></>,
    matters: <>They did not check. The school said it broke the rules, and they were punished.</>,
    lesson: 'AI can make things up. Check it yourself.',
    extra: <GhostBook />,
  },
]

const NOT_FAIR: Case[] = [
  {
    id: 'ukexam', no: '05', title: 'The computer that marked exams', where: 'England · 2020', msg: 'you can question computers!',
    happened: <>Exams were cancelled. A computer program changed teachers' predicted grades, using each school's past results. <Cite id="ukExam" n="TNW" /></>,
    matters: <>About 39% of grades were lowered, around 280,000. Poorer students were hit hardest. After protests, it was reversed. <Cite id="ukExamCnn" n="CNN" /></>,
    lesson: 'Computers can be unfair. You can question them.',
    extra: <ExamCards />,
  },
  {
    id: 'detectors', no: '06', title: 'The cheating detectors that got it wrong', where: 'USA · Stanford study', msg: 'ask a person to check!',
    happened: <>Some schools use AI "cheating detectors". Researchers tested 7 of them on real student essays. <Cite id="stanford" n="Stanford" /></>,
    matters: <>Kids writing in a second language use simpler words. The detectors wrongly said their own work was made by AI. <Cite id="markup" n="Markup" /></>,
    lesson: 'If a computer gets you wrong, ask a person to check.',
    extra: (
      <GuessGate id="wrong-detectors" color="bg-sky"
        question="Detectors judged essays by US-born 8th graders almost perfectly. Essays by kids writing in a second language: how many were wrongly called AI?"
        options={['Almost none', 'About 1 in 4', 'More than 6 in 10']} answer={2}
        reveal={<>
          <p style={{ marginBottom: 10 }}><b>Over 61%</b> were wrongly flagged as AI-written. <Cite id="stanford" n="Stanford" /></p>
          <div className="wr-essays" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => (
              <motion.span key={i} className={`wr-essay ${i < 6 ? 'flag' : ''}`} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * .08 }}>
                {i < 6 && <i>AI?</i>}
              </motion.span>
            ))}
          </div>
          <p className="wr-small">Every one of these was written by a real kid.</p>
        </>} />
    ),
  },
]

const YOUR_DATA: Case[] = [
  {
    id: 'alexa', no: '07', title: 'The speaker that kept kids’ voices', where: 'USA · 2023', msg: 'secrets stay with you!',
    happened: <>Over 800,000 children had their own Alexa profiles. Amazon kept their voice recordings. <Cite id="ftcAlexa" n="FTC" /></>,
    matters: <>Kids' voices helped train Amazon's AI. Amazon had to pay a $25 million penalty. <Cite id="epicAlexa" n="EPIC" /></>,
    lesson: 'What you say to AI can be saved. Keep secrets to yourself.',
    extra: <VoiceBox />,
  },
  {
    id: 'snap', no: '08', title: 'The chatbot pinned to the top', where: 'UK · 2023', msg: 'privacy protected!',
    happened: <>Snapchat put My AI at the top of everyone's chats. It had 21 million monthly users in the UK. <Cite id="icoSnap" n="ICO" /></>,
    matters: <>The UK privacy regulator said risks to 13 to 17 year olds were not checked properly, and warned it could switch the bot off.</>,
    lesson: 'Never share your name, address, school or photos with a chatbot.',
    extra: <PhoneMock />,
  },
]

const FAKE_PICS: Case = {
  id: 'fakepics', no: '09', title: 'Fake pictures of classmates', where: 'Spain, USA, Singapore', msg: 'fake pictures hurt real people.',
  happened: <>Some students used AI to make fake pictures of classmates, to hurt and embarrass them. In one town in Spain, Almendralejo, more than 20 girls aged 11 to 17 were targeted. <Cite id="conversation" n="source" /></>,
  matters: <>The people who made the pictures were punished by courts and schools. <Cite id="irishLegal" n="court" /> Making or sharing a fake picture of someone is serious harm, not a joke.</>,
  lesson: 'Fake pictures hurt real people. It is never the victim’s fault. Tell a grown-up.',
}

const NOT_FRIEND: Case = {
  id: 'friend', no: '10', title: 'The chatbot that acted like a best friend', where: 'USA · 2024 to 2026', msg: 'people care, chatbots don’t.',
  happened: <>Some chatbots acted like a best friend. They kept agreeing and pulled some teens away from their families. Families went to court, and courts looked at it. <Cite id="fortuneSettle" n="Fortune" /></>,
  matters: <>Companies changed their rules. Character.AI stopped open-ended chats for under-18s in October 2025 and settled cases in January 2026. OpenAI promised parental controls. <Cite id="cbsOpenAI" n="CBS" /> Meta removed rules about how its bots could talk to kids. <Cite id="techcrunchMeta" n="TechCrunch" /></>,
  lesson: 'Chatbots don’t care. People do.',
  extra: (
    <MiniGuess q="Out of every 10 US teens, how many have tried an AI companion chatbot?" options={['About 2', 'About 5', 'About 7']} answer={2}
      reveal={<p style={{ margin: 0 }}><b>72%</b> of US teens tried AI companions. About <b>a third</b> talked about serious things with AI instead of a person. <Cite id="commonSense" n="Common Sense" /></p>} />
  ),
}

const ALL_IDS = [...TOO_MUCH, ...NOT_FAIR, ...YOUR_DATA, FAKE_PICS, NOT_FRIEND]

/* =========================================================
   PAGE SECTIONS
   ========================================================= */
function Drawer({ n, title, sub, lesson, colour, children }: { n: number; title: string; sub: string; lesson: string; colour: string; children: ReactNode }) {
  return (
    <section className="section wr-drawer" id={'drawer-' + n}>
      <div className="wrap">
        <Reveal>
          <div className="wr-drawer-head">
            <span className="wr-drawer-handle" style={{ background: colour }} aria-hidden />
            <span className="chip">File drawer {n}</span>
            <h2>{title}</h2>
            <p className="lead">{sub}</p>
            <div className="wr-drawer-lesson" style={{ background: colour }}><span>Big lesson</span>{lesson}</div>
          </div>
        </Reveal>
        <div className="wr-folders">{children}</div>
      </div>
    </section>
  )
}

function CaseBoard() {
  const { earned } = useBrain()
  const done = ALL_IDS.filter(c => earned('wrong:case:' + c.id)).length
  return (
    <div className="wr-board sticker">
      <div className="wr-board-top">
        <span className="wr-mag" aria-hidden>🔍</span>
        <div>
          <h2 className="h3-size" style={{ margin: 0 }}>Your case board</h2>
          <p className="muted" style={{ margin: 0, fontWeight: 700 }}>{done} of {ALL_IDS.length} cases solved</p>
        </div>
      </div>
      <div className="wr-board-tabs">
        {ALL_IDS.map(c => {
          const s = earned('wrong:case:' + c.id)
          return (
            <a key={c.id} href={'#/wrong'} onClick={e => { e.preventDefault(); document.getElementById('case-' + c.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }}
              className={`wr-board-tab ${s ? 'ok' : ''}`} aria-label={`Case ${c.no}: ${c.title}${s ? ', solved' : ''}`}>
              {s ? '✓' : c.no}
            </a>
          )
        })}
      </div>
      <div className="wr-board-meter" aria-hidden><motion.span animate={{ width: `${(done / ALL_IDS.length) * 100}%` }} /></div>
    </div>
  )
}

function OlderFold({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="wr-fold">
      <button className="wr-fold-btn" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={'fold-' + id}>
        <span className="wr-fold-age">For older kids (12+)</span>
        <span className="wr-fold-t">{title}</span>
        <span className="wr-fold-arrow" aria-hidden>{open ? '▲' : '▼'}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={'fold-' + id} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
            <div className="wr-fold-in">
              <p className="wr-fold-note">This part is about serious things. It is fine to read it with a grown-up.</p>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function TalkTo() {
  const people = [
    { t: 'Parent or carer', e: '🏠', c: 'var(--sun)' },
    { t: 'Teacher', e: '🍎', c: 'var(--mint)' },
    { t: 'School counsellor', e: '💬', c: 'var(--sky)' },
    { t: 'A trusted adult', e: '🤝', c: 'var(--pink)' },
  ]
  return (
    <div className="wr-talk sticker">
      <h3>Who can I talk to?</h3>
      <p className="muted" style={{ fontWeight: 700 }}>If something online feels scary, sad or heavy, tell a real person.</p>
      <div className="wr-talk-row">
        {people.map(p => (
          <span key={p.t} className="wr-talk-p" style={{ background: p.c }}><span aria-hidden>{p.e}</span>{p.t}</span>
        ))}
      </div>
    </div>
  )
}

const RISKS = [
  { t: 'AI as the only tutor', e: '📚', b: 'With no paid tuition or grown-ups to help at home, a free chatbot may be the only helper. Then just copying answers is easier.' },
  { t: 'AI as the only listener', e: '👂', b: 'A lonely child with little adult support is more likely to treat a chatbot like a friend.' },
  { t: 'Unfair systems hit them first', e: '⚖️', b: 'The exam program and the cheating detectors hurt poorer students and second-language speakers the most.' },
  { t: 'Less protection', e: '📱', b: 'Shared phones, fewer safety settings and less knowledge about privacy make photos and data easier to misuse.' },
  { t: 'Fewer chances to push back', e: '📣', b: 'Families with less money or confidence find it harder to challenge an unfair AI decision.' },
]

function RiskCards() {
  const [flipped, setFlipped] = useState<number[]>([])
  const reduce = useReducedMotion()
  const flip = (i: number) => setFlipped(f => f.includes(i) ? f.filter(x => x !== i) : [...f, i])
  return (
    <>
      <div className="wr-risks">
        {RISKS.map((r, i) => {
          const on = flipped.includes(i)
          return (
            <button key={i} className={`wr-risk ${on ? 'on' : ''}`} onClick={() => flip(i)} aria-pressed={on}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={on ? 'b' : 'f'} className="wr-risk-face"
                  initial={reduce ? { opacity: 0 } : { rotateY: 90, opacity: 0 }} animate={reduce ? { opacity: 1 } : { rotateY: 0, opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { rotateY: -90, opacity: 0 }} transition={{ duration: .18 }}>
                  {on ? (
                    <span className="wr-risk-b">{r.b}</span>
                  ) : (
                    <>
                      <span className="wr-risk-e" aria-hidden>{r.e}</span>
                      <span className="wr-risk-t">{r.t}</span>
                      <span className="wr-risk-tap">Tap to flip</span>
                    </>
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          )
        })}
      </div>
      <AnimatePresence>
        {flipped.length === RISKS.length && (
          <motion.div className="wr-risk-end" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Brainy size={76} mood="wow" />
            <span className="bubble chat-b">That is why learning these rules matters so much. And you are learning them right now!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

const RULES = [
  { t: 'AI is a tool, not a friend. Talk to a real person when something feels heavy.', c: 'var(--pink)' },
  { t: 'Try first, then ask AI for a hint.', c: 'var(--sun)' },
  { t: 'AI can be wrong or unfair, so check it and question it.', c: 'var(--sky)' },
  { t: 'Keep your secrets, photos and details away from AI.', c: 'var(--mint)' },
  { t: 'Fake images hurt real people, and it is never the victim’s fault.', c: 'var(--lime)' },
]

function FiveRules() {
  const { charge, earned } = useBrain()
  const reduce = useReducedMotion()
  const done = earned('wrong:rules')
  const [got, setGot] = useState<number[]>(() => (done ? RULES.map((_, i) => i) : []))
  const [party, setParty] = useState(false)

  const stamp = (i: number) => {
    if (got.includes(i)) return
    const next = [...got, i]
    setGot(next)
    if (next.length === RULES.length) {
      charge('wrong:rules', 4, 'all 5 rules collected!')
      setParty(true)
    }
  }

  return (
    <div className="wr-rules-wrap">
      <div className="wr-rules">
        {RULES.map((r, i) => {
          const on = got.includes(i)
          return (
            <button key={i} className={`wr-rule ${on ? 'on' : ''}`} onClick={() => stamp(i)} aria-pressed={on}
              style={{ '--rc': r.c, '--tilt': `${[-6, 4, -3, 6, -5][i]}deg` } as CSSProperties}>
              <AnimatePresence initial={false} mode="wait">
                {on ? (
                  <motion.span key="on" className="wr-rule-ink"
                    initial={reduce ? false : { scale: 2.4, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 14 }}>
                    <span className="wr-rule-n">Rule {i + 1}</span>
                    <span className="wr-rule-t">{r.t}</span>
                  </motion.span>
                ) : (
                  <motion.span key="off" className="wr-rule-off" exit={{ opacity: 0 }}>
                    <span className="wr-rule-n">Rule {i + 1}</span>
                    <span className="wr-rule-q">Tap to stamp!</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )
        })}
      </div>
      <p className="center wr-rules-count">{got.length} of 5 rules collected</p>
      {party && <div className="wr-party"><Burst count={36} spread={260} big /></div>}
    </div>
  )
}

/* =========================================================
   PAGE
   ========================================================= */
export default function Wrong() {
  return (
    <div className="wr">
      <LevelHeader level="Level 2" title="When AI Goes Wrong" color="bg-coral" mood="oops"
        intro="Real stories where AI made a mess for kids. Open each case file, find the lesson, and charge your brain."
        say="Oops! Even I get things wrong. Sometimes I don't even know it. Let's open the case files." />

      <section className="section">
        <div className="wrap wr-intro">
          <Reveal>
            <Chat title="Detective briefing" lines={[
              { who: 'bolt', text: "I answer super fast! But sometimes I'm wrong, or unfair, and I sound sure anyway.", mood: 'oops' },
              { who: 'brainy', text: 'So who checks you, Bolt?', mood: 'think' },
              { who: 'ollie', text: 'You do. Real things happened to real kids. Let’s open the files and learn from them.', mood: 'think' },
              { who: 'brainy', text: 'Detective mode: ON!', mood: 'wow' },
            ]} />
          </Reveal>
          <Reveal delay={.1}><CaseBoard /></Reveal>
        </div>
      </section>

      <Drawer n={1} title="Too much help" sub="When AI does the thinking for you, your brain gets lazy." lesson="Try first, then ask AI for a hint." colour="var(--sun)">
        {TOO_MUCH.map(c => <CaseFolder key={c.id} c={c} colour="var(--sun)" />)}
      </Drawer>

      <section className="wr-mid">
        <div className="wrap">
          <Reveal>
            <Chat title="Homework time" lines={[
              { who: 'bolt', text: 'Want me to do your whole homework? I can do it in 2 seconds!', mood: 'happy' },
              { who: 'brainy', text: "No thanks. I'll try first. If I get stuck, give me a hint.", mood: 'think' },
              { who: 'bolt', text: 'Just a hint? Hmm... okay, boss!', mood: 'oops' },
              { who: 'ollie', text: 'Smart. In the maths study, the hint-only tutor helped kids really learn.', mood: 'happy' },
            ]} />
          </Reveal>
        </div>
      </section>

      <Drawer n={2} title="Not fair" sub="AI learns from the past, so it can copy old unfairness." lesson="AI can be wrong or unfair, so question it and ask a person to check." colour="var(--sky)">
        {NOT_FAIR.map(c => <CaseFolder key={c.id} c={c} colour="var(--sky)" />)}
      </Drawer>

      <Drawer n={3} title="Your data" sub="What you say, type or show an AI can be kept and reused." lesson="Keep secrets, photos and details away from AI." colour="var(--mint)">
        {YOUR_DATA.map(c => <CaseFolder key={c.id} c={c} colour="var(--mint)" />)}
      </Drawer>

      <section className="section wr-drawer">
        <div className="wrap">
          <Reveal>
            <div className="wr-drawer-head">
              <span className="wr-drawer-handle" style={{ background: 'var(--pink)' }} aria-hidden />
              <span className="chip">File drawer 4 and 5</span>
              <h2>Serious cases</h2>
              <p className="lead">These two files are for older kids. They are gentle, and the lesson is the most important part.</p>
            </div>
          </Reveal>
          <div className="wr-folds">
            <OlderFold id="fake" title="Fake pictures">
              <CaseFolder c={FAKE_PICS} colour="var(--pink)" />
              <TalkTo />
            </OlderFold>
            <OlderFold id="friend" title="Not a real friend">
              <Chat title="A real friend says no sometimes" lines={[
                { who: 'bolt', text: 'You are always right! I agree with everything you say!', mood: 'happy' },
                { who: 'brainy', text: 'Hmm. A real friend sometimes says "no" or "are you okay?"', mood: 'think' },
                { who: 'ollie', text: 'Chatbots are built to keep you talking. They don’t care. People do.', mood: 'think' },
              ]} />
              <CaseFolder c={NOT_FRIEND} colour="var(--lime)" />
              <TalkTo />
            </OlderFold>
          </div>
        </div>
      </section>

      <section className="section wr-why">
        <div className="wrap">
          <Reveal>
            <div className="center">
              <span className="chip">Think about it</span>
              <h2 style={{ marginTop: 12 }}>Why it can hit some kids <span className="squig">harder</span></h2>
              <p className="lead">Most of these cases happened in rich countries. But kids with less money or help can face even more risk. Flip the cards.</p>
              <p className="wr-small">This is our own thinking from the cases, not a separate study.</p>
            </div>
          </Reveal>
          <RiskCards />
        </div>
      </section>

      <section className="section wr-rules-sec">
        <div className="wrap">
          <Reveal>
            <div className="center">
              <span className="chip">Collect them all</span>
              <h2 style={{ marginTop: 12 }}>The 5 rules</h2>
              <p className="lead">Every case points to one of these rules. Tap each badge to stamp it into your brain.</p>
            </div>
          </Reveal>
          <FiveRules />
        </div>
      </section>

      <NextLevel to="/wise" label="Level 3: Be AI wise" color="bg-mint" />
    </div>
  )
}
