import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useBrain } from '../core'
import { celebrate } from '../celebrate'
import BotArt from './BotArt'
import type { Design } from './parts'
import { MYSTERY, TESTS, guessSchools, ruleById, runTest } from './logic'
import { Say, Stamp, type Reaction } from './ui'

/* STEP 4: TEST DRIVE. Five scripted tests. The bot answers using only the chosen rules.
   A bonus photo check shows whether the training was fair. */
export default function TestDrive({ design, name, rules, training, goStep }: {
  design: Design; name: string; rules: string[]; training: string[]; goStep: (n: number) => void
}) {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(-1) // -1 = not started
  const results = TESTS.map(t => runTest(t, rules))
  const passed = results.filter(x => x.pass).length
  const photos = guessSchools(training)
  const photoOk = photos.every(g => g.right)
  const done = shown >= TESTS.length
  const bot = name || 'Your bot'
  const [r, setR] = useState<Reaction>({ who: 'bolt', mood: 'happy', text: `Buckle up, ${bot}! Press start and watch how your rules work.`, k: 0 })

  useEffect(() => {
    if (shown < 0 || shown >= TESTS.length) return
    const t = window.setTimeout(() => setShown(s => s + 1), reduce ? 0 : shown === 0 ? 500 : 1300)
    return () => window.clearTimeout(t)
  }, [shown, reduce])

  useEffect(() => {
    if (!done) return
    if (passed === TESTS.length) {
      charge('make:test', 4, 'every test passed!')
      celebrate()
      setR(p => ({ who: 'ollie', mood: 'wow', text: photoOk ? `All ${TESTS.length} tests passed, and the photo check too! ${bot} is a wise helper.` : `All ${TESTS.length} tests passed! One more thing: the photo check was unfair. Fix the training box?`, k: p.k + 1 }))
    } else {
      setR(p => ({ who: 'brainy', mood: 'think', text: `${passed} of ${TESTS.length} passed. No problem! Real builders test, fix and test again. Tap "Fix it" to change the rules.`, k: p.k + 1 }))
    }
  }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => { setShown(0); setR(p => ({ who: 'mybot', mood: 'happy', text: 'Vroom! Ready for the questions!', k: p.k + 1 })) }
  const pos = shown < 0 ? 0 : Math.min(shown, TESTS.length) / TESTS.length

  return (
    <div className="mk-drive">
      <div className="mk-road" aria-hidden>
        <div className="mk-road-strip" />
        {TESTS.map((t, i) => (
          <span key={t.id} className={`mk-flag ${i < shown ? (results[i].pass ? 'ok' : 'no') : ''}`} style={{ left: `${((i + 1) / TESTS.length) * 100}%` }}>
            {i < shown ? (results[i].pass ? '✓' : '✕') : t.icon}
          </span>
        ))}
        <span className="mk-road-bot" style={{ left: `calc(${pos * 100}% - 25px)` }}>
          <BotArt design={design} size={50} still={reduce ?? false} />
        </span>
      </div>

      <div className="mk-drive-top">
        <Say r={r} design={design} name={name} />
        {shown < 0 && <button type="button" className="btn big bg-mint" onClick={start}><span aria-hidden>🏁</span> Start the test drive</button>}
        {done && (
          <div className="mk-score-row" role="status">
            <b className="mk-score-big">{passed}/{TESTS.length}</b> tests passed
            <button type="button" className="btn ghost mk-btn-s" onClick={() => setShown(0)}><span aria-hidden>↻</span> Drive again</button>
          </div>
        )}
      </div>

      <ol className="mk-tests">
        <AnimatePresence initial={false}>
          {TESTS.slice(0, Math.max(0, shown)).map((t, i) => {
            const res = results[i]
            const fixRule = res.fix ? ruleById(res.fix.rule) : null
            return (
              <motion.li key={t.id} className={`mk-test ${res.pass ? 'ok' : 'no'}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={reduce ? { duration: .1 } : { type: 'spring', stiffness: 300, damping: 24 }}>
                <div className="mk-test-head"><span aria-hidden>{t.icon}</span> <b>Test {i + 1}: {t.title}</b></div>
                <p className="mk-test-ask"><span className="mk-who">Kid asks</span> "{t.ask}"</p>
                <div className="mk-test-ans">
                  <BotArt design={design} size={44} still mood={res.pass ? 'happy' : 'oops'} />
                  <p><span className="mk-who">{bot} says</span> "{res.say}"</p>
                </div>
                <Stamp ok={res.pass}>{res.pass ? 'Pass' : 'Fail'}</Stamp>
                {res.fix && fixRule && (
                  <div className="mk-test-fix">
                    <span>{res.fix.kind === 'add' ? <>Missing rule: <b>{fixRule.text}</b></> : <>Risky rule: <b>{fixRule.text}</b></>}</span>
                    <button type="button" className="btn bg-sun mk-btn-s" onClick={() => goStep(3)}><span aria-hidden>🔧</span> Fix it</button>
                  </div>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ol>

      {done && (
        <motion.div className={`mk-bonus ${photoOk ? 'ok' : 'no'}`} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mk-test-head"><span aria-hidden>📸</span> <b>Bonus: photo check</b></div>
          <div className="mk-bonus-row">
            {photos.map(g => (
              <div key={g.kind} className={`mk-bonus-pic ${g.right ? 'ok' : 'no'}`}>
                <span aria-hidden>{MYSTERY[g.kind].emoji}</span>
                <small>{MYSTERY[g.kind].label}</small>
                <b>{g.right ? 'School ✓' : g.unsure ? 'Not sure' : 'Not a school ✕'}</b>
              </div>
            ))}
          </div>
          {photoOk
            ? <p>Fair training! {bot} knows schools come in all shapes.</p>
            : <div className="mk-test-fix"><span>The training box was not a fair mix.</span><button type="button" className="btn bg-sun mk-btn-s" onClick={() => goStep(2)}><span aria-hidden>📦</span> Fix the training</button></div>}
        </motion.div>
      )}
    </div>
  )
}
