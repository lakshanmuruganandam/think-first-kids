import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Cite, useBrain } from '../core'
import type { Design } from './parts'
import { BOOK_PAGES, RULES, RULES_GOAL, hasBad, ruleById, safetyScore } from './logic'
import { Gauge, Say, type Reaction } from './ui'

/* STEP 3: RULE BOOK. Pick up to 6 rules. Good rules raise the safety score,
   tempting bad rules drop it and make Ollie object. */
export default function RuleBook({ design, name, rules, setRules }: {
  design: Design; name: string; rules: string[]; setRules: (r: string[]) => void
}) {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const score = safetyScore(rules)
  const bad = hasBad(rules)
  const [r, setR] = useState<Reaction>({ who: 'ollie', mood: 'think', text: `Tap a rule card to write it in ${name || 'your bot'}'s rule book. Choose wisely, there are only ${BOOK_PAGES} pages!`, k: 0 })
  const say = (who: Reaction['who'], mood: Reaction['mood'], text: Reaction['text']) => setR(p => ({ who, mood, text, k: p.k + 1 }))
  const first = useRef(true)

  useEffect(() => {
    if (first.current) { first.current = false; if (score >= RULES_GOAL && !bad) charge('make:rules', 4); return }
    if (score >= RULES_GOAL && !bad) charge('make:rules', 4, 'your bot has super safe rules!')
  }, [score, bad, charge])

  const toggle = (id: string) => {
    const rule = ruleById(id)!
    const why = <>{rule.why}{rule.cite && <Cite id={rule.cite.id} n={rule.cite.n} />}</>
    if (rules.includes(id)) {
      setRules(rules.filter(x => x !== id))
      say(rule.good ? 'brainy' : 'ollie', rule.good ? 'think' : 'happy', rule.good ? <>Rule taken out: "{rule.text}". Sure about that?</> : <>Phew, thank you! That rule is gone.</>)
      return
    }
    if (rules.length >= BOOK_PAGES) { say('ollie', 'think', `The book is full: ${BOOK_PAGES} pages. Tap a rule in the book to take it out first.`); return }
    setRules([...rules, id])
    if (rule.good) say(Math.random() < .5 ? 'bolt' : 'brainy', 'happy', <><b>Good rule!</b> {why}</>)
    else say('ollie', 'oops', <><b>Hoo! Wait!</b> {why}</>)
  }

  return (
    <div className="mk-rules">
      <div className="mk-cards" role="group" aria-label="Rule cards">
        {RULES.map(rule => {
          const on = rules.includes(rule.id)
          return (
            <motion.button key={rule.id} type="button" className={`mk-rule ${on ? 'on' : ''} ${rule.good ? 'good' : 'bad'}`} aria-pressed={on}
              onClick={() => toggle(rule.id)} whileTap={reduce ? undefined : { scale: .95, rotate: -1 }}>
              <span className="mk-rule-icon" aria-hidden>{rule.icon}</span>
              <span className="mk-rule-text">{rule.text}</span>
              <span className="mk-rule-tick" aria-hidden>{on ? '✓' : '+'}</span>
            </motion.button>
          )
        })}
      </div>

      <aside className="mk-rules-side">
        <Say r={r} design={design} name={name} />
        <div className="mk-book">
          <div className="mk-book-head">
            <b>{name || 'My bot'}'s rule book</b>
            <span>{rules.length}/{BOOK_PAGES} pages</span>
          </div>
          <ol className="mk-book-pages">
            <AnimatePresence initial={false}>
              {rules.map(id => {
                const rule = ruleById(id)!
                return (
                  <motion.li key={id} className={rule.good ? 'good' : 'bad'} layout={!reduce}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.6, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, x: 30 }}
                    transition={reduce ? { duration: .1 } : { type: 'spring', stiffness: 460, damping: 22 }}>
                    <span aria-hidden>{rule.icon}</span>
                    <span className="mk-book-txt">{rule.text}{!rule.good && <em> (risky!)</em>}</span>
                    <button type="button" className="mk-book-x" aria-label={`Take out the rule: ${rule.text}`} onClick={() => toggle(id)}>✕</button>
                  </motion.li>
                )
              })}
            </AnimatePresence>
            {Array.from({ length: BOOK_PAGES - rules.length }, (_, i) => <li key={'e' + i} className="empty" aria-hidden>Empty page</li>)}
          </ol>
        </div>
        <div className="mk-meter">
          <span className="mk-label">Safety score</span>
          <Gauge score={score} />
          <p className="mk-meter-tip">
            {bad ? 'A risky rule is pulling the score down. Ollie says take it out!'
              : score >= RULES_GOAL ? 'Super safe rules! Next, take your bot for a test drive.'
                : `Aim for ${RULES_GOAL} or more. Which safe rules are missing?`}
          </p>
        </div>
        <div className="sticker bg-sky mk-fact">
          <span className="chip">Kids asked for this</span>
          <p>Children in India, Brazil, Kenya and Thailand asked for AI with better language support, privacy controls and honest information about risks.<Cite id="lse" n="LSE" /> Builders should listen to kids like you!</p>
        </div>
      </aside>
    </div>
  )
}
