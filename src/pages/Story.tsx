import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject, type RefObject, type PointerEvent as RPointerEvent, type MouseEvent as RMouseEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Bolt, useBrain } from '../core'
import { Brainy, Cast, Ollie } from '../characters'
import { EPISODES, type Episode } from '../story/episodes'
import { Panel, panelText } from '../story/Panel'
import { Scene, burstPath } from '../story/art'
import './Story.css'

/* =========================================================
   STORY MODE (#/story)
   Four choose-your-own-adventure comics. Panels appear one by one
   (tap a panel, Next button, arrow keys or swipe), then the child chooses.
   Good choice: happy branch + one battery charge. Other choices: a gentle
   branch that explains, then a VHS-style "rewind" back to the choice.
   Battery: 3 + 2 + 2 + 3 = 10.
   ========================================================= */

const SAVE = 'thinkfirst.story.v1'
function loadDone(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(SAVE) || '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch { return [] }
}

type View = { kind: 'covers' } | { kind: 'read'; ep: number } | { kind: 'finale' }
const TILTS = [-.6, .5, -.3, .7, -.5]
const LETTERS = 'ABC'
const varC = (c: string) => ({ ['--c' as string]: c } as CSSProperties)

export default function Story() {
  const [done, setDone] = useState<string[]>(loadDone)
  const [view, setView] = useState<View>({ kind: 'covers' })
  const lastEp = useRef<number | null>(null)
  const coverRefs = useRef<(HTMLButtonElement | null)[]>([])
  const reduce = useReducedMotion()

  useEffect(() => { try { localStorage.setItem(SAVE, JSON.stringify(done)) } catch { /* private mode */ } }, [done])

  const markDone = useCallback((id: string) => setDone(d => (d.includes(id) ? d : [...d, id])), [])
  const allDone = EPISODES.every(e => done.includes(e.id))

  const toTop = () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  const open = (i: number) => { lastEp.current = i; setView({ kind: 'read', ep: i }); toTop() }
  const toCovers = () => {
    setView({ kind: 'covers' })
    window.requestAnimationFrame(() => {
      const b = lastEp.current !== null ? coverRefs.current[lastEp.current] : null
      if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }) }
    })
  }
  const toFinale = () => { setView({ kind: 'finale' }); toTop() }

  return (
    <div className="story">
      {view.kind === 'covers' && (
        <>
          <Hero done={done.length} allDone={allDone} onFinale={toFinale} onStart={() => open(Math.max(0, EPISODES.findIndex(e => !done.includes(e.id))))} />
          <Covers done={done} onOpen={open} refs={coverRefs} />
        </>
      )}
      {view.kind === 'read' && (
        <Reader key={view.ep} ep={view.ep} done={done} onDone={markDone} onExit={toCovers} onOpen={open} onFinale={toFinale} />
      )}
      {view.kind === 'finale' && <Finale onCovers={toCovers} />}
    </div>
  )
}

/* ---------------- Hero ---------------- */
function Hero({ done, allDone, onFinale, onStart }: { done: number; allDone: boolean; onFinale: () => void; onStart: () => void }) {
  return (
    <header className="story-hero">
      <div className="wrap story-hero-grid">
        <div>
          <span className="chip">📖 Story Mode</span>
          <h1 className="story-title">
            <span className="story-title-a">Story</span> <span className="story-title-b">Mode!</span>
          </h1>
          <p className="lead">Four tiny comics. Bolt, Brainy and Ollie need <b>you</b> to choose what happens next.</p>
          <div className="story-hero-row">
            <button type="button" className="btn big" onClick={allDone ? onFinale : onStart}>
              {allDone ? 'See the grand finale ★' : done ? 'Keep reading ▶' : 'Start reading ▶'}
            </button>
            <div className="story-pips" role="img" aria-label={`${done} of ${EPISODES.length} comics finished`}>
              {EPISODES.map((e, i) => <span key={e.id} className={i < done ? 'on' : ''} />)}
              <b>{done} of {EPISODES.length} read</b>
            </div>
          </div>
        </div>
        <div className="story-hero-cast" aria-hidden>
          <div className="bubble story-hero-bubble">I'm in every story. Sometimes I get it wrong. Can you help?</div>
          <div className="story-hero-line">
            <Brainy size={110} mood="happy" decorative />
            <Bolt size={130} mood="happy" wave decorative />
            <Ollie size={110} mood="think" decorative />
          </div>
        </div>
      </div>
    </header>
  )
}

/* ---------------- Episode picker: comic book covers ---------------- */
function Covers({ done, onOpen, refs }: { done: string[]; onOpen: (i: number) => void; refs: MutableRefObject<(HTMLButtonElement | null)[]> }) {
  return (
    <section className="section story-covers-sec" aria-labelledby="story-pick">
      <div className="wrap">
        <h2 id="story-pick">Pick a comic</h2>
        <p className="muted story-howto">Tap a panel, press the <kbd>→</kbd> key, or swipe to read on. Choose wisely to charge your brain battery!</p>
        <div className="story-covers">
          {EPISODES.map((e, i) => {
            const isDone = done.includes(e.id)
            return (
              <button key={e.id} type="button" ref={el => { refs.current[i] = el }} className="story-cover" style={varC(e.color)}
                onClick={() => onOpen(i)} aria-label={`Episode ${e.n}: ${e.title}. ${e.teaser}${isDone ? ' Finished.' : ''}`}>
                <span className="story-cover-top" aria-hidden><span>THINK FIRST COMICS</span><span className="story-cover-no">#{e.n}</span></span>
                <span className="story-cover-art" aria-hidden>
                  <Scene id={e.coverScene} />
                  <span className="story-cover-hero"><Cast who={e.coverWho} mood={e.coverMood} size={120} decorative still /></span>
                  <span className="story-cover-sfx">
                    <svg viewBox="0 0 120 120"><path d={burstPath(60, 60, 58, 40, 12)} fill="#fff" stroke="#1d1b3a" strokeWidth="4" strokeLinejoin="round" /></svg>
                    <span>{e.coverSfx}</span>
                  </span>
                </span>
                <span className="story-cover-title" aria-hidden>{e.title}</span>
                <span className="story-cover-teaser" aria-hidden>{e.teaser}</span>
                <span className="story-cover-place" aria-hidden>📍 {e.place}</span>
                {isDone && <span className="story-cover-done" aria-hidden>READ ✓</span>}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---------------- Progress dots ---------------- */
function Dots({ N, shown, choice, M, bShown, good }: { N: number; shown: number; choice: number | null; M: number; bShown: number; good: boolean }) {
  const ended = choice !== null && bShown > M
  const total = N + 2 + (choice !== null ? M : 0)
  const step = choice === null ? Math.min(shown, N + 1) : N + 1 + Math.min(bShown, M + 1)
  return (
    <div className="story-dots" role="img" aria-label={`Step ${step} of ${total}`}>
      {Array.from({ length: N }, (_, i) => <span key={'p' + i} className={`d ${shown > i ? 'on' : ''} ${choice === null && shown === i + 1 ? 'now' : ''}`} />)}
      <span className={`d dia ${shown > N ? 'on' : ''} ${choice === null && shown > N ? 'now' : ''}`} />
      {choice !== null && Array.from({ length: M }, (_, i) => <span key={'b' + i} className={`d ${good ? 'good' : 'soft'} ${bShown > i ? 'on' : ''} ${bShown === i + 1 ? 'now' : ''}`} />)}
      <span className={`d star ${ended && good ? 'on' : ''}`}>★</span>
    </div>
  )
}

/* ---------------- The reader ---------------- */
function Reader({ ep, done, onDone, onExit, onOpen, onFinale }: {
  ep: number; done: string[]; onDone: (id: string) => void; onExit: () => void; onOpen: (i: number) => void; onFinale: () => void
}) {
  const E: Episode = EPISODES[ep]
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(1)
  const [choice, setChoice] = useState<number | null>(null)
  const [bShown, setBShown] = useState(0)
  const [tried, setTried] = useState<number[]>([])
  const [rewinding, setRewinding] = useState(false)
  const [announce, setAnnounce] = useState('')
  const headRef = useRef<HTMLHeadingElement>(null)
  const choiceHead = useRef<HTMLHeadingElement>(null)
  const endHead = useRef<HTMLHeadingElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)

  const N = E.panels.length
  const branch = choice === null ? [] : E.options[choice].branch
  const M = branch.length
  const good = choice !== null && E.options[choice].good
  const canNext = !rewinding && (choice === null ? shown <= N : bShown <= M)
  const canBack = !rewinding && (choice === null ? shown > 1 : bShown > 1)

  const next = useCallback(() => {
    if (!canNext) return
    if (choice === null) setShown(s => Math.min(N + 1, s + 1))
    else setBShown(b => Math.min(M + 1, b + 1))
  }, [canNext, choice, N, M])
  const back = useCallback(() => {
    if (!canBack) return
    if (choice === null) setShown(s => Math.max(1, s - 1))
    else setBShown(b => Math.max(1, b - 1))
  }, [canBack, choice])

  // arrow keys
  const keys = useRef({ next, back })
  keys.current = { next, back }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return
      if (e.key === 'ArrowRight') { e.preventDefault(); keys.current.next() }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); keys.current.back() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // first open: focus the title
  useEffect(() => { headRef.current?.focus({ preventScroll: true }) }, [])

  // after every step: tell screen readers, move focus to cards, keep the newest thing in view
  const first = useRef(true)
  useEffect(() => {
    if (choice === null && shown <= N) setAnnounce(`Panel ${shown} of ${N}. ${panelText(E.panels[shown - 1])}`)
    else if (choice === null) setAnnounce(`Your choice. ${E.question}`)
    else if (bShown <= M) setAnnounce(`Panel ${bShown} of ${M}. ${panelText(branch[bShown - 1])}`)
    else setAnnounce(good ? `Episode complete. ${E.lesson}` : 'Time to rewind and try another choice.')

    if (first.current) { first.current = false; return }
    const strip = stripRef.current
    if (!strip) return
    const card = strip.querySelector<HTMLElement>('[data-focus]')
    const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth'
    window.requestAnimationFrame(() => {
      if (card) {
        card.scrollIntoView({ block: 'start', behavior })
        const h = card.querySelector<HTMLElement>('h3')
        h?.focus({ preventScroll: true })
      } else {
        (strip.lastElementChild as HTMLElement | null)?.scrollIntoView({ block: 'nearest', behavior })
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, bShown, choice])

  const choose = (i: number) => {
    if (choice !== null || rewinding) return
    setChoice(i)
    setBShown(1)
    const o = E.options[i]
    if (o.good) { charge('story:' + E.id, E.charge, E.chargeMsg); onDone(E.id) }
  }

  const rewind = () => {
    if (choice === null || rewinding) return
    const was = choice
    setRewinding(true)
    window.setTimeout(() => {
      setTried(t => (t.includes(was) ? t : [...t, was]))
      setBShown(0)
      setChoice(null)
      setRewinding(false)
    }, reduce ? 30 : 1150)
  }

  // swipe + tap on the comic strip
  const start = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const onDown = (e: RPointerEvent) => { if (e.pointerType !== 'mouse') start.current = { x: e.clientX, y: e.clientY } }
  const onUp = (e: RPointerEvent) => {
    const s = start.current
    start.current = null
    if (!s) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swiped.current = true
      if (dx < 0) next(); else back()
    }
  }
  const onClick = (e: RMouseEvent) => {
    if (swiped.current) { swiped.current = false; return }
    const t = e.target as HTMLElement
    if (t.closest('button, a')) return
    if (t.closest('.story-panel')) next()
  }

  // where to go after the end card
  const nextEp = useMemo(() => {
    for (let k = 1; k <= EPISODES.length; k++) {
      const j = (ep + k) % EPISODES.length
      if (!done.includes(EPISODES[j].id) && j !== ep) return j
    }
    return -1
  }, [ep, done])

  const nextLabel = choice === null
    ? (shown < N ? 'Next panel' : 'Your choice!')
    : (bShown < M ? 'Next panel' : good ? 'See how it ends' : 'What now?')
  const chosen = choice !== null ? E.options[choice] : null

  return (
    <section className="story-reader" aria-labelledby="story-ep-title" style={varC(E.color)}>
      <div className="wrap">
        <div className="story-bar">
          <button type="button" className="btn ghost story-small" onClick={onExit}>◀ All comics</button>
          <div className="story-bar-title">
            <span className="chip">Episode {E.n} · {E.place}</span>
            <h2 id="story-ep-title" tabIndex={-1} ref={headRef}>{E.title}</h2>
          </div>
          <Dots N={N} shown={shown} choice={choice} M={M} bShown={bShown} good={good} />
          <div className="story-arrows">
            <button type="button" className="btn ghost story-small" onClick={back} disabled={!canBack} aria-label="Previous panel">◀</button>
            <button type="button" className="btn story-small" onClick={next} disabled={!canNext}>Next ▶</button>
          </div>
        </div>

        <div className="story-strip" ref={stripRef} onPointerDown={onDown} onPointerUp={onUp} onClick={onClick}>
          {E.panels.slice(0, Math.min(shown, N)).map((p, i) => (
            <Panel key={'p' + i} p={p} label={`Panel ${i + 1} of ${N}`} tilt={TILTS[i % TILTS.length]}
              live={choice === null && i === shown - 1} />
          ))}

          {shown > N && (
            <div className="story-choice" data-focus={choice === null || undefined}>
              <div className="story-choice-cast" aria-hidden>
                <Brainy size={120} mood="think" crown decorative />
                <span className="story-choice-q">?</span>
              </div>
              <div className="story-choice-body">
                <span className="chip">Your choice · you are the boss</span>
                <h3 tabIndex={-1} ref={choiceHead}>{E.question}</h3>
                <div className="story-options" role="group" aria-label="Choices">
                  {E.options.map((o, i) => {
                    const wasTried = tried.includes(i)
                    return (
                      <button key={i} type="button" className={`story-option ${choice === i ? 'picked' : ''} ${wasTried ? 'tried' : ''}`}
                        onClick={() => choose(i)} disabled={choice !== null && choice !== i} aria-pressed={choice === i}>
                        <span className="story-option-letter" aria-hidden>{LETTERS[i]}</span>
                        <span className="story-option-emoji" aria-hidden>{o.emoji}</span>
                        <span className="story-option-text">{o.label}</span>
                        {wasTried && <small className="story-option-tried">tried ↺</small>}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {chosen && choice !== null && (
            <p className="story-ribbon">You picked {LETTERS[choice]}: “{chosen.label}” Let's see what happens...</p>
          )}

          {chosen && branch.slice(0, bShown).map((p, i) => (
            <Panel key={`b${choice}-${i}`} p={p} label={`Your choice, panel ${i + 1} of ${M}`} tilt={TILTS[(i + 2) % TILTS.length]}
              live={i === bShown - 1} />
          ))}

          {chosen && bShown > M && good && (
            <EndCard E={E} headRef={endHead} nextEp={nextEp} onOpen={onOpen} onExit={onExit} onFinale={onFinale} />
          )}
          {chosen && bShown > M && !good && (
            <div className="story-rewind" data-focus>
              <div aria-hidden className="story-rewind-owl"><Ollie size={110} mood="happy" decorative /></div>
              <div>
                <h3 tabIndex={-1}>No worries. Every hero rewinds sometimes!</h3>
                <p>Stories let us try again. Let's go back to the choice.</p>
                <button type="button" className="btn big story-rewind-btn" onClick={rewind} disabled={rewinding}>◀◀ Rewind</button>
              </div>
            </div>
          )}

          {canNext && (
            <button type="button" className="story-next" onClick={next}>
              <span>{nextLabel}</span> <span className="story-next-arrow" aria-hidden>▶</span>
            </button>
          )}
        </div>
        <p className="story-sr" aria-live="polite">{announce}</p>
      </div>

      <AnimatePresence>
        {rewinding && !reduce && (
          <motion.div className="story-vhs" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .15 }}>
            <div className="story-vhs-lines" />
            <div className="story-vhs-word">◀◀ REWIND</div>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="story-sr" aria-live="assertive">{rewinding ? 'Rewinding' : ''}</p>
    </section>
  )
}

/* ---------------- End card (happy branch) ---------------- */
function EndCard({ E, headRef, nextEp, onOpen, onExit, onFinale }: {
  E: Episode; headRef: RefObject<HTMLHeadingElement>; nextEp: number; onOpen: (i: number) => void; onExit: () => void; onFinale: () => void
}) {
  const reduce = useReducedMotion()
  return (
    <div className="story-end" data-focus>
      <div className="story-end-top">
        <motion.span className="story-end-burst" initial={reduce ? false : { scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
          Episode {E.n} complete!
        </motion.span>
        <span className="story-end-charge">🔋 +{E.charge} brain power</span>
      </div>
      <div className="story-end-grid">
        <div>
          <span className="chip">The lesson</span>
          <h3 tabIndex={-1} ref={headRef} className="story-end-lesson">{E.lesson}</h3>
          <div className="story-fact">
            <span className="chip bg-sun">Real research</span>
            <p>{E.fact}</p>
          </div>
        </div>
        <div className="story-end-cast" aria-hidden>
          {(['brainy', 'bolt', 'ollie'] as const).map((w, i) => (
            <motion.div key={w} animate={reduce ? undefined : { y: [0, -14, 0] }} transition={{ repeat: Infinity, duration: 1.1, delay: i * .18, ease: 'easeInOut' }}>
              <Cast who={w} mood={w === 'bolt' ? 'happy' : 'wow'} size={96} wave={w === 'bolt'} decorative />
            </motion.div>
          ))}
        </div>
      </div>
      <div className="story-end-btns">
        {nextEp >= 0
          ? <button type="button" className="btn big bg-mint" onClick={() => onOpen(nextEp)}>Next comic: {EPISODES[nextEp].title} ▶</button>
          : <button type="button" className="btn big bg-pink" onClick={onFinale}>Grand finale ★</button>}
        <button type="button" className="btn ghost" onClick={onExit}>All comics</button>
      </div>
    </div>
  )
}

/* ---------------- Finale splash ---------------- */
const CONFETTI = ['var(--sun)', 'var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--grape)', 'var(--pink)', 'var(--lime)']
function Finale({ onCovers }: { onCovers: () => void }) {
  const reduce = useReducedMotion()
  const head = useRef<HTMLHeadingElement>(null)
  useEffect(() => { head.current?.focus({ preventScroll: true }) }, [])
  const bits = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    left: (i * 37) % 100, top: (i * 53) % 90, delay: (i % 10) * .32, dur: 2.6 + (i % 5) * .5,
    c: CONFETTI[i % CONFETTI.length], s: ['dot', 'sq', 'tri', 'bar'][i % 4], r: (i * 47) % 360,
  })), [])
  const cheers = [
    { who: 'bolt' as const, say: 'You checked me!' },
    { who: 'brainy' as const, say: "I'm the boss!" },
    { who: 'ollie' as const, say: 'Hoo-ray!' },
  ]
  return (
    <section className="section story-finale" aria-labelledby="story-fin">
      <div className="story-confetti" aria-hidden>
        {bits.map((b, i) => (
          <span key={i} className={`story-bit ${b.s} ${reduce ? 'still' : ''}`}
            style={{ left: b.left + '%', top: reduce ? b.top + '%' : undefined, background: b.s === 'tri' ? undefined : b.c, color: b.c, animationDelay: b.delay + 's', animationDuration: b.dur + 's', transform: `rotate(${b.r}deg)` }} />
        ))}
      </div>
      <div className="wrap center story-finale-inner">
        <motion.div className="story-finale-burst" initial={reduce ? false : { scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: -2 }} transition={{ type: 'spring', stiffness: 220, damping: 11 }}>
          <svg viewBox="0 0 400 220" aria-hidden><path d={burstPath(200, 110, 196, 150, 20)} transform="translate(0 110) scale(1 .55) translate(0 -110)" vectorEffect="non-scaling-stroke" fill="var(--sun)" stroke="#1d1b3a" strokeWidth="5" strokeLinejoin="round" /></svg>
          <h2 id="story-fin" tabIndex={-1} ref={head}>You finished the story!</h2>
        </motion.div>
        <div className="story-finale-cast">
          {cheers.map((c, i) => (
            <div key={c.who} className="story-finale-one">
              <motion.div className="bubble story-finale-say" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5 + i * .3 }}>{c.say}</motion.div>
              <motion.div animate={reduce ? undefined : { y: [0, -24, 0], rotate: [0, i % 2 ? 5 : -5, 0] }} transition={{ repeat: Infinity, duration: .9, delay: i * .15, ease: 'easeInOut' }}>
                {c.who === 'brainy' ? <Brainy size={150} mood="wow" crown cape decorative /> : <Cast who={c.who} mood="wow" size={140} wave decorative />}
              </motion.div>
            </div>
          ))}
        </div>
        <p className="lead">Four comics. Four brave choices. Your brain is the boss, and AI is the helper!</p>
        <ul className="story-finale-badges">
          {EPISODES.map(e => <li key={e.id} style={varC(e.color)}><b>#{e.n}</b> {e.badge}</li>)}
        </ul>
        <div className="story-finale-btns">
          <button type="button" className="btn big" onClick={onCovers}>Read again 📖</button>
          <a href="#/play" className="btn big bg-mint">Play games 🎮</a>
          <a href="#/pledge" className="btn big ghost">Get my badge 🏅</a>
        </div>
      </div>
    </section>
  )
}
