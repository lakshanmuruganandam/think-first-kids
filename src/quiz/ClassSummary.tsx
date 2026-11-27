import { useState } from 'react'
import { MAX_SCORE, QUESTIONS, SCORED } from './questions'
import { classStats, pctRight, tally, type QuizData } from './store'
import { BeforeAfterBars } from './Results'

/* =========================================================
   TEACHER CLASS SUMMARY: simple SVG bar charts, numbers always written
   next to the bars, a table view, CSV download, clear with confirm.
   Before = yellow, After = purple. Every bar has an ink outline.
   ========================================================= */
const fmt = (v: number | null, d = 1) => (v == null ? 'n/a' : v.toFixed(d))
const signed = (v: number | null, d = 1) => (v == null ? 'n/a' : `${v > 0 ? '+' : ''}${v.toFixed(d)}`)

function PairBar({ b, a, label }: { b: number | null; a: number | null; label: string }) {
  const bar = (v: number | null, y: number, cls: string, who: string) => (
    <g>
      <title>{`${label}, ${who}: ${v == null ? 'no answers yet' : v + '% right'}`}</title>
      <rect x="0.5" y={y} width="99" height="12" rx="3" className="qz-ba-track" />
      {v != null && v > 0 && <rect x="0.5" y={y} width={Math.max(1.5, v * .99)} height="12" rx="3" className={cls} />}
    </g>
  )
  return (
    <div className="qz-pair">
      <div className="qz-pair-label">{label}</div>
      <div className="qz-pair-bars">
        <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="qz-pair-svg" role="img" aria-label={`${label}: before ${b ?? 'n/a'}% right, after ${a ?? 'n/a'}% right`}>
          {bar(b, 1.5, 'qz-fill-before', 'before')}
          {bar(a, 16.5, 'qz-fill-after', 'after')}
        </svg>
        <div className="qz-pair-vals" aria-hidden>
          <span>{b == null ? 'n/a' : `${b}%`}</span>
          <span>{a == null ? 'n/a' : `${a}%`}</span>
        </div>
      </div>
    </div>
  )
}

function Tally({ qi, rows }: { qi: number; rows: QuizData['cls']['before'] }) {
  const q = QUESTIONS[qi]
  const counts = tally(rows, qi)
  const total = counts.reduce((s, c) => s + c, 0)
  return (
    <figure className="qz-tally">
      <figcaption>{q.text.replace(/^Hi! /, '')}</figcaption>
      {q.opts.map((o, i) => {
        const p = total ? Math.round((counts[i] / total) * 100) : 0
        return (
          <div key={i} className="qz-tally-row">
            <span className="qz-tally-name"><span aria-hidden>{o.emoji}</span> {o.label}</span>
            <svg viewBox="0 0 100 14" preserveAspectRatio="none" className="qz-tally-svg" aria-hidden>
              <title>{`${o.label}: ${counts[i]} children (${p}%)`}</title>
              <rect x="0.5" y="1" width="99" height="12" rx="3" className="qz-ba-track" />
              {p > 0 && <rect x="0.5" y="1" width={Math.max(1.5, p * .99)} height="12" rx="3" className="qz-fill-one" />}
            </svg>
            <span className="qz-tally-val">{counts[i]} ({p}%)</span>
          </div>
        )
      })}
    </figure>
  )
}

export function ClassSummary({ cls, onDownload, onClear, onBack }: { cls: QuizData['cls']; onDownload: () => void; onClear: () => void; onBack: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const B = classStats(cls.before)
  const A = classStats(cls.after)
  const scoreChange = B.score != null && A.score != null ? A.score - B.score : null
  const confChange = B.conf != null && A.conf != null ? A.conf - B.conf : null
  const total = B.n + A.n
  const aboutRows = cls.before.length ? cls.before : cls.after

  return (
    <div className="qz-sum">
      <div className="qz-sum-head">
        <div>
          <span className="chip">👩‍🏫 Class summary</span>
          <h2 style={{ margin: '10px 0 4px' }}>How the class did</h2>
          <p className="muted" style={{ margin: 0 }}>Children are anonymous. Before and after groups are compared as a whole.</p>
        </div>
        <button type="button" className="btn ghost" onClick={onBack}>← Teacher panel</button>
      </div>

      <div className="qz-tiles">
        <div className="sticker qz-tile bg-paper"><span className="qz-tile-k">Children</span><span className="qz-tile-v">{total}</span><span className="qz-tile-s">{B.n} before · {A.n} after</span></div>
        <div className="sticker qz-tile bg-paper"><span className="qz-tile-k">Average score (of {MAX_SCORE})</span><span className="qz-tile-v">{fmt(B.score)} → {fmt(A.score)}</span><span className="qz-tile-s">Change: <b>{signed(scoreChange)}</b></span></div>
        <div className="sticker qz-tile bg-paper"><span className="qz-tile-k">Confidence (of 5 stars)</span><span className="qz-tile-v">{fmt(B.conf)} → {fmt(A.conf)}</span><span className="qz-tile-s">Change: <b>{signed(confChange)}</b></span></div>
      </div>

      {total === 0 ? (
        <div className="sticker center" style={{ marginTop: 20 }}><p style={{ margin: 0 }}>No answers yet. Run the quiz with a few children first.</p></div>
      ) : (
        <>
          <section className="sticker qz-chart">
            <div className="qz-chart-head">
              <h3>% of children right, per question</h3>
              <div className="qz-legend" aria-label="Legend">
                <span><i className="qz-sw qz-fill-before" /> Before</span>
                <span><i className="qz-sw qz-fill-after" /> After</span>
              </div>
            </div>
            {SCORED.map(qi => (
              <PairBar key={qi} label={`${QUESTIONS[qi].id.toUpperCase()} · ${QUESTIONS[qi].short}`} b={pctRight(cls.before, qi)} a={pctRight(cls.after, qi)} />
            ))}
          </section>

          <div className="qz-two">
            <section className="sticker qz-chart">
              <BeforeAfterBars before={B.score ?? 0} after={A.score ?? 0} max={MAX_SCORE} unit={v => `${v.toFixed(1)} / ${MAX_SCORE}`} label="Average score" />
              <p className="qz-chart-note">Change: <b>{signed(scoreChange)}</b> points</p>
            </section>
            <section className="sticker qz-chart">
              <BeforeAfterBars before={B.conf ?? 0} after={A.conf ?? 0} max={5} unit={v => `${v.toFixed(1)} ★`} label="Average confidence" />
              <p className="qz-chart-note">Change: <b>{signed(confChange)}</b> stars</p>
            </section>
          </div>

          <section className="sticker qz-chart">
            <h3>About the class <span className="muted qz-small">({cls.before.length ? 'before answers' : 'after answers'}, not scored)</span></h3>
            <div className="qz-two qz-two-flat">
              <Tally qi={0} rows={aboutRows} />
              <Tally qi={1} rows={aboutRows} />
            </div>
          </section>

          <details className="sticker qz-table-wrap">
            <summary>Show the numbers as a table</summary>
            <div className="qz-table-scroll">
              <table className="qz-table">
                <thead><tr><th>Question</th><th>Before % right</th><th>After % right</th><th>Change</th></tr></thead>
                <tbody>
                  {SCORED.map(qi => {
                    const b = pctRight(cls.before, qi), a = pctRight(cls.after, qi)
                    return <tr key={qi}><td>{QUESTIONS[qi].id.toUpperCase()} {QUESTIONS[qi].short}</td><td>{b ?? 'n/a'}</td><td>{a ?? 'n/a'}</td><td>{b != null && a != null ? signed(a - b, 0) : 'n/a'}</td></tr>
                  })}
                  <tr><td>Average score (of {MAX_SCORE})</td><td>{fmt(B.score, 2)}</td><td>{fmt(A.score, 2)}</td><td>{signed(scoreChange, 2)}</td></tr>
                  <tr><td>Average confidence (of 5)</td><td>{fmt(B.conf, 2)}</td><td>{fmt(A.conf, 2)}</td><td>{signed(confChange, 2)}</td></tr>
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}

      <div className="qz-data-row">
        <button type="button" className="btn bg-sky" onClick={onDownload} disabled={total === 0}>⬇ Download results (CSV)</button>
        {!confirm ? (
          <button type="button" className="btn ghost" onClick={() => setConfirm(true)} disabled={total === 0}>🗑 Clear class data</button>
        ) : (
          <div className="qz-confirm" role="alert">
            <span>Delete all {total} answer sets on this device? This cannot be undone. Download the CSV first if you need it.</span>
            <span className="qz-confirm-btns">
              <button type="button" className="btn bg-coral" onClick={() => { setConfirm(false); onClear() }}>Yes, clear</button>
              <button type="button" className="btn ghost" onClick={() => setConfirm(false)} autoFocus>Keep it</button>
            </span>
          </div>
        )}
      </div>
      <p className="qz-device">🔒 All answers stay on this device, in this browser. Nothing is uploaded or sent anywhere. No names are asked.</p>
    </div>
  )
}
