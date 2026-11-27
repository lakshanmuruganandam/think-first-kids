import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cite, Reveal } from '../core'
import { Brainy, Chat, Ollie } from '../characters'
import './Grownups.css'

/* =========================================================
   GROWN-UPS: for parents and teachers. Calmer, still on-brand.
   Content from the fellows' research: Divya's strategies report (g3)
   and the Understanding AI and Kids brief (g1).
   ========================================================= */

const WHY = [
  { t: 'Developing judgement', d: 'Younger children tend to give fluent, friendly systems feelings and authority. They may over-trust answers and get attached to chatbots.', icon: '🌱' },
  { t: 'Limited privacy awareness', d: 'They may share names, photos, school details or private feelings without knowing how data is stored or reused.', icon: '🔐' },
  { t: 'Learning is the point', d: 'For adults, a tool that does the task is a convenience. For a student, doing the task is the purpose.', icon: '✏️' },
  { t: 'Unequal context', d: 'Devices, adult support and good tools are not shared equally. AI can widen gaps if schools do not plan for equity.', icon: '⚖️' },
]

const STRATEGIES = [
  { t: 'Teach how AI works before rules', line: 'A chatbot predicts likely words from patterns. It does not "know" things.', tryit: 'Play the autocomplete game: guess the next word of a familiar sentence. Or a card-sort "human classifier" where skewed examples make skewed rules.', cite: 'ai4k12', color: 'bg-sky' },
  { t: 'Make checking a habit', line: 'A short routine: Ask, Check, Compare.', tryit: 'Ask the tool for its sources, check them with a book or teacher, compare two sources. Then let children hunt for an AI mistake in a topic they know well.', color: 'bg-lime' },
  { t: 'Keep human thinking first', line: 'Think first, then ask. AI as a coach, not a ghost-writer.', tryit: 'Ask for the process with the product: notes, a first draft and a short reflection on how and why a tool was used.', color: 'bg-pink' },
  { t: 'Teach privacy with reasons', line: 'Give concrete rules and the why behind them.', tryit: 'No full names, addresses, school names, passwords, face photos or family matters in general tools. Explain that deleting a message does not always mean it is gone.', color: 'bg-sun' },
  { t: 'Explore bias by investigating', line: 'Let children discover bias instead of hearing a lecture.', tryit: 'Ask an image tool for "a scientist" or "a nurse" ten times and tally who appears. Then ask: where did this pattern come from, and who is affected?', color: 'bg-mint' },
  { t: 'Build a vocabulary of honesty', line: 'Many children cheat because boundaries are unclear, not out of malice.', tryit: 'Swap vague bans for task-specific rules and a one-line note: "I used an AI tool to suggest an outline. I wrote the text myself."', color: 'bg-coral' },
  { t: 'Model ethical use yourself', line: 'Children learn more from what adults do than from what they say.', tryit: 'Think aloud: "I will check this claim before I trust it." Admit when a tool was wrong. Explore tools together: co-use works better than monitoring alone.', color: 'bg-sky' },
  { t: 'Put safeguards around learning', line: 'Vetted tools, clear policy, and a named adult to turn to.', tryit: 'Co-develop the AI policy with students and parents. Name an adult children can go to if an AI chat upsets them. Plan for fair access.', color: 'bg-lime' },
]

const AGES = [
  { age: '5 to 7', focus: 'AI is a machine made by people. Kindness and sharing. Basic privacy: "keep secrets safe".', try: 'Unplugged sorting games. Talk to a voice assistant together and ask "Is it alive?"', color: 'bg-pink' },
  { age: '8 to 11', focus: 'How machines learn from examples. Checking answers. Fair play and honesty.', try: 'Train-a-classifier demos. Fact-check an AI answer with a book. A class honesty pledge.', color: 'bg-sun' },
  { age: '12 to 14', focus: 'Bias, data and persuasion. Responsible use for schoolwork. Online relationships with chatbots.', try: 'Bias audits of image tools. Disclosure statements on assignments. Debates on AI companions.', color: 'bg-mint' },
  { age: '15 to 18', focus: 'Accountability, copyright, deepfakes, labour and environmental impact. Career and civic questions.', try: 'Case studies, policy-writing projects, analysis of real incidents, peer teaching of younger students.', color: 'bg-sky' },
]

type Light = 'red' | 'amber' | 'green'
const LIGHTS: Record<Light, { name: string; rule: string; why: string }> = {
  red: { name: 'Red', rule: 'AI not permitted', why: 'The task builds or tests a core skill on its own.' },
  amber: { name: 'Amber', rule: 'AI allowed with limits and disclosure', why: 'Students record how they used the tool and can explain the work in their own words.' },
  green: { name: 'Green', rule: 'AI encouraged', why: 'The task studies or critiques AI itself, or the tool is part of the creative goal.' },
}
const TASKS: { t: string; l: Light }[] = [
  { t: 'Mental arithmetic practice', l: 'red' },
  { t: 'Brainstorming ideas for a project', l: 'amber' },
  { t: 'Finding what an AI tool gets wrong', l: 'green' },
  { t: 'A first-draft writing sample', l: 'red' },
  { t: 'Feedback on a draft', l: 'amber' },
  { t: 'An in-class test', l: 'red' },
  { t: 'Practice questions before a test', l: 'amber' },
  { t: 'A creative project where the AI tool is part of the goal', l: 'green' },
]

const PITFALLS = [
  { t: 'Fear-based messaging', d: 'Showing AI only as a threat leads to secrecy. Children use it anyway and stop asking for help.' },
  { t: 'Uncritical enthusiasm', d: 'Treating AI as a magic assistant ignores accuracy, bias and privacy.' },
  { t: 'Rules without reasons', d: 'Bans that are not explained are easily argued away.' },
  { t: 'One-off lessons', d: 'A single assembly will not change habits. Ethics needs repetition across subjects.' },
  { t: 'Ignoring equity', d: 'Assuming every child has equal access or adult help at home can widen gaps.' },
  { t: 'Anthropomorphism', d: 'Letting children believe a chatbot cares about them can build unhealthy dependence. Remind them it is software.' },
]

const STARTERS = [
  { q: 'Did you think first, or did you let the tool think for you?', tag: 'Human thinking', color: 'bg-pink' },
  { q: 'Would you be happy telling your teacher exactly how you used it?', tag: 'Honesty', color: 'bg-sun' },
  { q: 'What are you giving away when you type this, and who else can see it?', tag: 'Privacy', color: 'bg-sky' },
  { q: 'Who might this AI get wrong, and why?', tag: 'Fairness', color: 'bg-lime' },
  { q: 'If this answer is wrong, who is responsible?', tag: 'Accountability', color: 'bg-mint' },
  { q: 'Does using this make you feel better or worse, and who can you talk to?', tag: 'Wellbeing', color: 'bg-coral' },
]

const RESOURCES = [
  { name: 'MIT RAISE and Day of AI', what: 'Free lessons for K-12. Reported in 7,500+ classrooms across 110 countries by 2024.', cite: 'raise', color: 'bg-sky' },
  { name: 'AI4K12: Five Big Ideas', what: 'Perception, representation and reasoning, learning, natural interaction, societal impact. A grade-banded starting structure.', cite: 'ai4k12', color: 'bg-sun' },
  { name: 'UNESCO AI Competency Framework for Students', what: '12 competencies across four dimensions, at three levels: Understand, Apply, Create. Built to adapt to local readiness.', cite: 'unesco', color: 'bg-mint' },
  { name: 'OECD and European Commission AILit Framework', what: 'AI literacy for primary and secondary school, with expectations at basic, intermediate and advanced levels and classroom examples.', cite: 'ailit', color: 'bg-pink' },
  { name: 'UNICEF Guidance on AI and Children 3.0', what: 'Grounded in the UN Convention on the Rights of the Child. Version 3 (Dec 2025) adds generative AI and AI companions.', cite: 'unicefGuidance', color: 'bg-lime' },
]

function StrategyCard({ s, i }: { s: typeof STRATEGIES[number]; i: number }) {
  const [open, setOpen] = useState(false)
  return (
    <button className={`sticker gu-strat ${open ? 'open ' + s.color : ''}`} aria-expanded={open} onClick={() => setOpen(o => !o)}>
      <span className="gu-strat-n">{i + 1}</span>
      <span className="gu-strat-t">{s.t}</span>
      <span className="gu-strat-line">{s.line}</span>
      <AnimatePresence initial={false}>
        {open && (
          <motion.span className="gu-strat-try" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <b>Try this:</b> {s.tryit}
          </motion.span>
        )}
      </AnimatePresence>
      <span className="gu-strat-more" aria-hidden>{open ? 'Close ✕' : 'Try this ↓'}</span>
    </button>
  )
}

function TaskSorter() {
  const [picks, setPicks] = useState<Record<number, Light>>({})
  const right = Object.entries(picks).filter(([i, l]) => TASKS[+i].l === l).length
  const total = Object.keys(picks).length
  return (
    <div className="gu-sorter">
      <div className="gu-sorter-head">
        <b>Try it: which light fits each task?</b>
        <span className="chip">{right} of {total} match the report</span>
      </div>
      <ul className="gu-tasks">
        {TASKS.map((task, i) => {
          const p = picks[i]
          return (
            <li key={i} className={`gu-task ${p ? 'picked gu-' + task.l : ''}`}>
              <span className="gu-task-t">{task.t}</span>
              <span className="gu-task-btns" role="group" aria-label={`Choose a light for: ${task.t}`}>
                {(['red', 'amber', 'green'] as Light[]).map(l => (
                  <button key={l} className={`gu-dot gu-dot-${l} ${p === l ? 'on' : ''}`} aria-pressed={p === l} aria-label={LIGHTS[l].name}
                    onClick={() => setPicks(v => ({ ...v, [i]: l }))} disabled={!!p} />
                ))}
              </span>
              {p && <span className="gu-task-ans">{p === task.l ? '✓ ' : 'The report says '}{LIGHTS[task.l].name}: {LIGHTS[task.l].why}</span>}
            </li>
          )
        })}
      </ul>
      {total > 0 && <button className="btn ghost gu-small-btn" onClick={() => setPicks({})}>↻ Start again</button>}
    </div>
  )
}

export default function Grownups() {
  const [guess, setGuess] = useState<number | null>(null)
  const [tonight, setTonight] = useState<number | null>(null)
  const [talked, setTalked] = useState<number[]>([])
  const pickTonight = () => {
    const pool = STARTERS.map((_, i) => i).filter(i => i !== tonight && !talked.includes(i))
    const list = pool.length ? pool : STARTERS.map((_, i) => i).filter(i => i !== tonight)
    setTonight(list[Math.floor(Math.random() * list.length)])
  }

  return (
    <div className="gu">
      {/* ---------- HERO ---------- */}
      <header className="section gu-hero">
        <div className="wrap gu-hero-grid">
          <div>
            <span className="chip">👪 For parents and teachers</span>
            <h1 style={{ marginTop: 14 }}>Helping children use AI <span className="hl">wisely</span></h1>
            <p className="lead" style={{ color: 'var(--ink)' }}>Children are meeting AI at home and at school. The question is whether they meet it with judgement, values and good habits. This page is a calm, practical guide.</p>
            <div className="gu-jump">
              {[['gu-strategies', '8 strategies'], ['gu-ages', 'By age'], ['gu-lights', 'Traffic lights'], ['gu-home', 'Talk at home']].map(([id, label]) => (
                <button key={id} className="btn ghost" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{label}</button>
              ))}
            </div>
          </div>
          <div className="gu-hero-cast" aria-hidden>
            <div className="bubble gu-hero-bubble">Habits, not just bans. Understanding, not fear.</div>
            <div className="gu-hero-chars"><Ollie size={150} mood="happy" /><Brainy size={120} mood="happy" /></div>
          </div>
        </div>
      </header>

      {/* ---------- THE FAMILY AI GAP ---------- */}
      <section className="section">
        <div className="wrap grid g2 gu-gap">
          <div className="sticker bg-sun">
            <div className="chip" style={{ marginBottom: 12 }}>Guess first</div>
            <h2 className="h3-size">In UNICEF's 10-country survey, how many parents had never used AI?</h2>
            <div className="gu-guess">
              {['1 in 4', '1 in 2', '3 in 4'].map((o, i) => (
                <button key={o} className={`btn ghost ${guess === null ? '' : i === 2 ? 'bg-mint' : i === guess ? 'bg-coral' : ''}`} disabled={guess !== null && i !== 2 && i !== guess}
                  aria-pressed={guess === i} onClick={() => guess === null && setGuess(i)}>{o}{guess !== null && i === 2 ? ' ✓' : ''}</button>
              ))}
            </div>
            <AnimatePresence>
              {guess !== null && (
                <motion.div className="sticker gu-reveal" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                  <div className="big-num">3 in 4</div>
                  <p style={{ margin: 0, fontWeight: 700 }}>At least 3 in 4 parents had never used AI. Children were over three times more likely to use it than their parents (38% vs 12% on average).<Cite id="unicefBrief" n="UNICEF 2026" /></p>
                </motion.div>
              )}
            </AnimatePresence>
            {guess === null && <p className="muted" style={{ margin: '12px 0 0', fontWeight: 700, fontSize: '.92rem' }}>The answer unlocks after you guess. Yes, we ask grown-ups to think first too.</p>}
          </div>
          <div className="gu-gap-text">
            <h2>Learn it <span className="squig">alongside</span> them</h2>
            <p>You do not need to be an expert. Most parents are new to AI too. UNICEF recommends AI literacy for children, caregivers and teachers together.<Cite id="unicefBrief" n="UNICEF" /></p>
            <p>Around 60% of child AI users use it for homework, and about 1 in 10 ask it for advice about things that worry them.<Cite id="unicefBrief" n="UNICEF" /> That second number is a reason to keep talking.</p>
            <div className="sticker bg-paper gu-note">
              <b>Avoid pure bans.</b> UNICEF found children whose parents restrict online activity were less likely to have used AI, which may reduce their chances to build digital skills.<Cite id="unicefBrief" n="UNICEF" /> Guidance plus conversation works better than panic.
            </div>
          </div>
        </div>
      </section>

      <section className="section gu-tight">
        <div className="wrap gu-narrow">
          <Chat title="A word from the cast" lines={[
            { who: 'ollie', text: 'Hello, grown-ups! Most of you are new to AI too. That is okay.', mood: 'happy' },
            { who: 'brainy', text: 'We can learn it together!', mood: 'happy' },
            { who: 'bolt', text: 'I am fast. But I can be wrong, very confidently.', mood: 'oops' },
            { who: 'ollie', text: 'So children need you for the questions, not the answers.', mood: 'think' },
          ]} />
          <div className="grid g2" style={{ marginTop: 22 }}>
            <a href="#/workshop" className="sticker tap bg-mint" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
              <span className="chip">For teachers and volunteers</span>
              <h3 style={{ margin: '10px 0 6px' }}>🎬 Run a 45-minute class workshop</h3>
              <p style={{ margin: 0 }}>A projector-ready game show with hands-up votes, a timer and notes on what to say. Works offline.</p>
            </a>
            <a href="#/printables" className="sticker tap bg-sun" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
              <span className="chip">No device needed</span>
              <h3 style={{ margin: '10px 0 6px' }}>🖨️ Print and play</h3>
              <p style={{ margin: 0 }}>Colouring, a card game, bingo, a word search and more. Black-and-white A4 sheets.</p>
            </a>
          </div>
        </div>
      </section>

      {/* ---------- WHY A DISTINCT APPROACH ---------- */}
      <section className="section gu-band">
        <div className="wrap">
          <Reveal>
            <span className="chip">Why children are different</span>
            <h2 style={{ marginTop: 12 }}>Children are not small adults online</h2>
            <p className="lead">These four differences are why children need age-appropriate tools, adult guidance and explicit teaching, not being left to work it out alone.</p>
          </Reveal>
          <div className="grid g4" style={{ marginTop: 24 }}>
            {WHY.map((w, i) => (
              <Reveal key={w.t} delay={i * .06}>
                <div className="sticker gu-why">
                  <span className="gu-why-icon" aria-hidden>{w.icon}</span>
                  <h3>{w.t}</h3>
                  <p>{w.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 8 STRATEGIES ---------- */}
      <section className="section" id="gu-strategies">
        <div className="wrap">
          <span className="chip">Eight teaching strategies</span>
          <h2 style={{ marginTop: 12 }}>What actually works</h2>
          <p className="lead">The big idea: teach understanding and habits of mind, not lists of prohibitions. Tap a card for a classroom or kitchen-table activity.</p>
          <div className="grid g4 gu-strats">
            {STRATEGIES.map((s, i) => <StrategyCard key={s.t} s={s} i={i} />)}
          </div>
          <p className="muted gu-src-note">Strategy 1 builds on the AI4K12 Five Big Ideas.<Cite id="ai4k12" n="AI4K12" /></p>
        </div>
      </section>

      {/* ---------- UNPLUGGED ---------- */}
      <section className="section gu-tight">
        <div className="wrap">
          <div className="sticker bg-lime gu-unplugged">
            <div className="gu-unplugged-icon" aria-hidden>✂️🃏🗣️</div>
            <div>
              <h3>No computers? No problem.</h3>
              <p>Unplugged activities (card games, role-play, discussion) improved students' understanding of recognising AI, its strengths and limits, and reasoning about ethics, and teachers found them easy to fit into existing classes.<Cite id="unplugged" n="CHI 2025" /> Research on middle-school curricula points to three design principles: active learning, embedded ethics and low barriers to access.<Cite id="middleSchool" n="Williams 2022" /></p>
              <p style={{ margin: 0, fontWeight: 800 }}>Do not make coding the entry ticket. This matters most in classrooms with few devices.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- AGE BANDS ---------- */}
      <section className="section" id="gu-ages">
        <div className="wrap">
          <span className="chip">Age-banded progression</span>
          <h2 style={{ marginTop: 12 }}>What to focus on, by age</h2>
          <p className="lead">Ages are a guide. Adapt to your children and your setting.</p>
          <div className="gu-table" role="table" aria-label="Suggested emphasis by age group">
            <div className="gu-row gu-row-head" role="row">
              <span role="columnheader">Age</span><span role="columnheader">Focus</span><span role="columnheader">Example activities</span>
            </div>
            {AGES.map(a => (
              <div className="gu-row" role="row" key={a.age}>
                <span role="cell" className={`gu-age ${a.color}`}>{a.age}</span>
                <span role="cell"><em className="gu-cell-label">Focus</em>{a.focus}</span>
                <span role="cell"><em className="gu-cell-label">Try</em>{a.try}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- TRAFFIC LIGHTS ---------- */}
      <section className="section gu-band" id="gu-lights">
        <div className="wrap">
          <span className="chip">A simple classroom policy</span>
          <h2 style={{ marginTop: 12 }}>The traffic-light policy</h2>
          <p className="lead">Classify tasks, not tools. Tools change quickly, but principles do not.</p>
          <div className="grid g3 gu-lights">
            {(['red', 'amber', 'green'] as Light[]).map(l => (
              <div key={l} className={`sticker gu-light gu-light-${l}`}>
                <span className="gu-bulb" aria-hidden />
                <h3>{LIGHTS[l].name}: {LIGHTS[l].rule}</h3>
                <p>{l === 'red' ? 'Handwriting, mental arithmetic, a first-draft writing sample, an in-class test.' : l === 'amber' ? 'Brainstorming, feedback on a draft, explaining a concept, practice questions.' : 'Projects that study or critique AI, or creative work where the tool is part of the learning goal.'}</p>
              </div>
            ))}
          </div>
          <TaskSorter />
          <p className="gu-src-note"><b>Bonus:</b> asking students <em>why</em> a task is red or green is itself an ethics lesson. Co-create the policy with students and families.</p>
        </div>
      </section>

      {/* ---------- PITFALLS + ASSESSMENT ---------- */}
      <section className="section">
        <div className="wrap grid g2 gu-two">
          <div>
            <span className="chip">Common pitfalls</span>
            <h2 style={{ marginTop: 12 }}>Six traps to avoid</h2>
            <ul className="gu-pitfalls">
              {PITFALLS.map(p => <li key={p.t} className="sticker"><b>{p.t}.</b> {p.d}</li>)}
            </ul>
          </div>
          <div>
            <span className="chip">Assessment tips</span>
            <h2 style={{ marginTop: 12 }}>Grade the thinking</h2>
            <p>Ethical growth is hard to grade, but you can see it. Assess the quality of reasoning rather than policing outcomes, and treat mistakes as chances to teach, not to punish.</p>
            <ul className="gu-checks">
              <li>Learning journals: a decision to use, or not use, AI</li>
              <li>Short spoken explanations of their own work</li>
              <li>Portfolios that show drafts and process</li>
              <li>Scenario talks where students justify a choice</li>
            </ul>
            <div className="sticker bg-coral gu-detector">
              <h3>Do not rely on AI detectors</h3>
              <p>They produce false positives, and accusations based on them damage trust. In a Stanford test of 7 detectors, over 61% of essays by non-native English speakers were wrongly flagged as AI-written.<Cite id="stanford" n="Stanford HAI" /> International students reported being falsely accused.<Cite id="markup" n="The Markup" /></p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- RESOURCES ---------- */}
      <section className="section gu-band">
        <div className="wrap">
          <span className="chip">Free resources</span>
          <h2 style={{ marginTop: 12 }}>Ready-made help, free to use</h2>
          <div className="grid g3 gu-res">
            {RESOURCES.map(r => (
              <div key={r.name} className={`sticker gu-res-card ${r.color}`}>
                <h3>{r.name}</h3>
                <p>{r.what}<Cite id={r.cite} n="open" /></p>
              </div>
            ))}
            <div className="sticker gu-res-card gu-uae">
              <span className="chip">🇦🇪 Example: the UAE</span>
              <h3 style={{ marginTop: 10 }}>AI as a school subject</h3>
              <p>From the 2025 to 2026 school year, the UAE made AI an official subject in public schools from kindergarten to Grade 12, reaching close to one million students. Reports say ethics makes up about a quarter of the content.<Cite id="uaeGulf" n="Gulf News" /><Cite id="uaeKT" n="Khaleej Times" /></p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- TALK AT HOME ---------- */}
      <section className="section" id="gu-home">
        <div className="wrap">
          <div className="gu-home-head">
            <div>
              <span className="chip">Talk about it at home</span>
              <h2 style={{ marginTop: 12 }}>Six conversation starters</h2>
              <p className="lead">One question at dinner beats one big lecture. Tap a card when you have talked about it.</p>
            </div>
            <button className="btn big" onClick={pickTonight}>🎲 Pick one for tonight</button>
          </div>
          <div className="grid g3 gu-starters">
            {STARTERS.map((s, i) => {
              const done = talked.includes(i)
              return (
                <button key={i} className={`sticker gu-starter ${s.color} ${tonight === i ? 'tonight' : ''} ${done ? 'done' : ''}`} aria-pressed={done}
                  onClick={() => setTalked(t => t.includes(i) ? t.filter(x => x !== i) : [...t, i])}>
                  {tonight === i && <span className="gu-tonight">Tonight!</span>}
                  <span className="chip">{s.tag}</span>
                  <span className="gu-starter-q">"{s.q}"</span>
                  <span className="gu-starter-tick">{done ? '✓ We talked about it' : 'Tap when done'}</span>
                </button>
              )
            })}
          </div>
          <div className="gu-narrow" style={{ marginTop: 34 }}>
            <Chat title="At the kitchen table" lines={[
              { who: 'brainy', text: 'At home, I learn best when we just talk.', mood: 'happy' },
              { who: 'bolt', text: 'Ask me something together, then check my answer!', mood: 'happy' },
              { who: 'ollie', text: 'And if something online upsets a child, they should feel safe telling you.', mood: 'think' },
              { who: 'brainy', text: 'Stay calm and listen. Then we work it out together.', mood: 'happy' },
            ]} />
          </div>
        </div>
      </section>

      {/* ---------- CAVEATS ---------- */}
      <section className="section gu-tight">
        <div className="wrap">
          <div className="sticker bg-paper gu-caveats">
            <h3>🦉 Honest caveats</h3>
            <ul>
              <li>The evidence is new. UNICEF stresses it is patchy and lags behind how fast children are adopting AI.<Cite id="unicefPress" n="UNICEF" /></li>
              <li>Most surveys cover older children (12 to 17), and some only include children who already use the internet, so the youngest and most excluded are under-represented.</li>
              <li>Many figures are self-reported, and studies define "AI use" differently. Few look at long-term effects.</li>
              <li>Very little research covers truly underprivileged groups, such as children in rural areas or with no devices.</li>
            </ul>
            <p style={{ margin: 0 }}><a href="#/sources" className="btn ghost gu-small-btn">See every source →</a></p>
          </div>
        </div>
      </section>
    </div>
  )
}
