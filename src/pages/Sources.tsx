import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { DIVYA_REFS, SOURCES, type Source } from '../sources'
import { Chat, Ollie } from '../characters'
import './Sources.css'

/* =========================================================
   SOURCES: every source in src/sources.ts, grouped, as stickers.
   ========================================================= */

const GROUPS: { key: string; title: string; emoji: string; color: string; ids: string[] }[] = [
  {
    key: 'research', title: 'Kids and AI research', emoji: '🔬', color: 'bg-sky',
    ids: ['unicefBrief', 'unicefPress', 'unicefDivide', 'unicefFriend', 'unicefBots', 'pew', 'pewDemo', 'commonSense', 'techcrunchCS', 'edsource', 'turing', 'lse', 'brookings', 'johnny', 'pnas', 'popsci', 'mit', 'creativity', 'unplugged', 'middleSchool'],
  },
  {
    key: 'cases', title: 'Case studies', emoji: '📰', color: 'bg-coral',
    ids: ['cbsSettle', 'fortuneSettle', 'engadget', 'wtop', 'cbsOpenAI', 'techcrunchMeta', 'icoSnap', 'ukExam', 'ukExamCnn', 'stanford', 'markup', 'ftcAlexa', 'epicAlexa', 'conversation', 'irishLegal', 'hingham'],
  },
  {
    key: 'guidance', title: 'Guidance and laws', emoji: '📜', color: 'bg-mint',
    ids: ['unicefGuidance', 'unesco', 'ailit', 'ai4k12', 'raise', 'sb243', 'uaeGulf', 'uaeKT'],
  },
]

// Anything added to sources.ts later still shows up (in research) even if not listed above.
function buildGroups() {
  const listed = new Set(GROUPS.flatMap(g => g.ids))
  const extra = Object.keys(SOURCES).filter(id => !listed.has(id))
  return GROUPS.map(g => ({
    ...g,
    items: [...g.ids, ...(g.key === 'research' ? extra : [])].map(id => SOURCES[id]).filter(Boolean) as Source[],
  }))
}

function host(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, '').replace(/^amp\./, '') } catch { return '' }
}

export default function Sources() {
  const groups = useMemo(buildGroups, [])
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  const [filter, setFilter] = useState<string>('all')
  const [q, setQ] = useState('')
  const [spot, setSpot] = useState<string | null>(null)

  const query = q.trim().toLowerCase()
  const visible = groups
    .filter(g => filter === 'all' || g.key === filter)
    .map(g => ({ ...g, items: g.items.filter(s => !query || s.label.toLowerCase().includes(query) || host(s.url).includes(query)) }))
  const shownCount = visible.reduce((n, g) => n + g.items.length, 0)

  const randomCheck = () => {
    setFilter('all'); setQ('')
    const all = groups.flatMap(g => g.items).filter(s => s.url)
    const pick = all[Math.floor(Math.random() * all.length)]
    setSpot(pick.id)
    window.setTimeout(() => document.getElementById('src-' + pick.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
  }

  return (
    <div className="so">
      <header className="section so-hero">
        <div className="wrap so-hero-grid">
          <div>
            <span className="chip">📚 Where our facts come from</span>
            <h1 style={{ marginTop: 14 }}>Our sources</h1>
            <p className="so-promise sticker bg-sun">Every number on this site comes from these pages.</p>
            <p className="lead" style={{ color: 'var(--ink)' }}>{total} sources, sorted into three piles. Tap any sticker to open the real page.</p>
          </div>
          <div className="so-hero-owl">
            <div className="bubble">How do you know? Let's check!</div>
            <Ollie size={170} mood="happy" />
          </div>
        </div>
      </header>

      <section className="section so-tight">
        <div className="wrap so-narrow">
          <Chat title="Ollie's favourite question" lines={[
            { who: 'ollie', text: 'How do you know? That is my favourite question.', mood: 'think' },
            { who: 'brainy', text: 'Every number on this site has a little source pill. I can tap it!', mood: 'happy' },
            { who: 'bolt', text: 'Even I need checking. Especially me!', mood: 'oops' },
          ]} />
        </div>
      </section>

      <section className="section so-list-sec">
        <div className="wrap">
          <div className="so-tools">
            <div className="so-filters" role="group" aria-label="Show sources">
              <button className={`btn ghost ${filter === 'all' ? 'on' : ''}`} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All · {total}</button>
              {groups.map(g => (
                <button key={g.key} className={`btn ghost ${filter === g.key ? 'on ' + g.color : ''}`} aria-pressed={filter === g.key} onClick={() => setFilter(g.key)}>
                  <span aria-hidden>{g.emoji}</span> {g.title} · {g.items.length}
                </button>
              ))}
            </div>
            <div className="so-search-row">
              <label className="so-search">
                <span aria-hidden>🔍</span>
                <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search: UNICEF, Pew, exam…" aria-label="Search sources" />
              </label>
              <button className="btn bg-lime" onClick={randomCheck}>🦉 Ollie's random check</button>
            </div>
            {query && <p className="muted so-count">{shownCount} found</p>}
          </div>

          {visible.map(g => g.items.length > 0 && (
            <div key={g.key} className="so-group">
              <h2 className="so-group-h"><span className={`so-group-badge ${g.color}`} aria-hidden>{g.emoji}</span>{g.title}<span className="chip">{g.items.length}</span></h2>
              <ol className="so-items">
                <AnimatePresence initial={false}>
                  {g.items.map((s, i) => (
                    <motion.li key={s.id} id={'src-' + s.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className={`so-item ${spot === s.id ? 'spot' : ''}`}>
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noreferrer" className={`sticker so-card ${i % 2 ? 'so-tr' : 'so-tl'}`}>
                          <span className={`so-dot ${g.color}`} aria-hidden>{i + 1}</span>
                          <span className="so-text">
                            <span className="so-label">{s.label}</span>
                            <span className="so-host">{host(s.url)}</span>
                          </span>
                          <span className="so-out" aria-hidden>↗</span>
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        <div className={`sticker so-card so-nolink ${i % 2 ? 'so-tr' : 'so-tl'}`}>
                          <span className={`so-dot ${g.color}`} aria-hidden>{i + 1}</span>
                          <span className="so-text">
                            <span className="so-label">{s.label}</span>
                            <span className="so-host">No single link: search the title to read it</span>
                          </span>
                        </div>
                      )}
                      {spot === s.id && <span className="so-spot-tag">Ollie picked this one!</span>}
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ol>
            </div>
          ))}
          {shownCount === 0 && (
            <div className="sticker bg-paper so-empty">
              <Ollie size={70} mood="sad" />
              <p style={{ margin: 0, fontWeight: 700 }}>Hoo, nothing matches "{q}". Try a shorter word.</p>
            </div>
          )}

          <div className="so-refs sticker bg-paper">
            <h3>Also used in our teaching guide</h3>
            <p className="muted" style={{ fontWeight: 700 }}>The grown-ups page draws on these classic references too.</p>
            <ul>
              {DIVYA_REFS.map(r => <li key={r}>{r}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="section so-tight">
        <div className="wrap so-narrow">
          <Chat title="If a link breaks" lines={[
            { who: 'ollie', text: 'Websites move sometimes. A link might stop working one day.', mood: 'think' },
            { who: 'brainy', text: 'Then I will ask a grown-up or a librarian to help me find it.', mood: 'happy' },
            { who: 'bolt', text: 'And never trust a number just because a robot said it!', mood: 'happy' },
          ]} />
          <p className="center" style={{ marginTop: 28 }}><a href="#/grownups" className="btn big">For parents and teachers →</a></p>
        </div>
      </section>
    </div>
  )
}
