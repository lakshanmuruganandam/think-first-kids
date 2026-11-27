import BotArt from './BotArt'
import { COLORS, modelNo, partName, type MyBot } from './parts'
import { TESTS, balanced, ruleById, runTest, safetyScore, scoreBand } from './logic'

/* STEP 5: the collectible Bot ID card. Used on screen and in the print copy. */
export default function BotCard({ bot, mono = false, print = false }: { bot: MyBot; mono?: boolean; print?: boolean }) {
  const d = bot.design
  const score = safetyScore(bot.rules)
  const band = scoreBand(score)
  const passed = TESTS.filter(t => runTest(t, bot.rules).pass).length
  const fair = balanced(bot.training)
  const name = bot.name.trim() || 'My Bot'
  const parts: [string, string][] = [
    ['Head', partName('head', d.head)], ['Eyes', partName('eyes', d.eyes)], ['Antenna', partName('antenna', d.antenna)],
    ['Body', partName('body', d.body)], ['Arms', partName('arms', d.arms)], ['Extra', partName('acc', d.acc)],
    ['Colours', `${COLORS[d.main].name} and ${COLORS[d.trim].name}`],
  ]
  return (
    <article className={`mk-card ${mono ? 'mono' : ''} ${print ? 'print' : ''}`} style={{ ['--mk-main' as string]: mono ? '#fff' : COLORS[d.main].c, ['--mk-trim' as string]: mono ? '#fff' : COLORS[d.trim].c }}
      aria-label={`Bot ID card for ${name}`}>
      <header className="mk-card-band">
        <span className="mk-card-kicker">Think First · Helper Bot ID</span>
        <span className="mk-card-no">{modelNo(bot)}</span>
      </header>
      <div className="mk-card-body">
        <div className="mk-card-top">
          <div className="mk-card-window">
            <BotArt design={d} size={print ? 170 : 150} still mono={mono} mood="happy" label={`${name}, a helper bot`} />
          </div>
          <div className="mk-card-id">
            <h3 className="mk-card-name">{name}</h3>
            <p className="mk-card-by">{bot.creator.trim() ? <>Built by <b>{bot.creator.trim()}</b></> : 'Built by a brain that is the boss'}</p>
            <div className="mk-card-score">
              <span>Safety score</span>
              <div className="mk-card-bar"><i style={{ width: `${score}%`, background: mono ? '#1d1b3a' : band.color }} /></div>
              <b>{score}/100 · {band.label}</b>
            </div>
            <div className="mk-card-stamps">
              <span className={`mk-card-stamp ${passed === TESTS.length ? 'ok' : ''}`}>Tests {passed}/{TESTS.length}</span>
              <span className={`mk-card-stamp ${fair ? 'ok' : ''}`}>{fair ? 'Fair training ✓' : 'Training: needs a mix'}</span>
            </div>
          </div>
        </div>
        <div className="mk-card-cols">
          <section>
            <h4>Parts</h4>
            <dl className="mk-card-parts">
              {parts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </section>
          <section>
            <h4>My bot's rules</h4>
            {bot.rules.length ? (
              <ul className="mk-card-rules">
                {bot.rules.map(id => {
                  const r = ruleById(id)
                  if (!r) return null
                  return <li key={id} className={r.good ? '' : 'bad'}><span aria-hidden>{r.good ? '✓' : '!'}</span>{r.text}</li>
                })}
              </ul>
            ) : <p className="mk-card-none">No rules yet. Visit the rule book!</p>}
          </section>
        </div>
      </div>
      <footer className="mk-card-motto">Your brain is the boss. AI is the helper.</footer>
    </article>
  )
}
