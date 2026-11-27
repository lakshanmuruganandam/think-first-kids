import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Bolt, Cite, NextLevel, useBrain } from '../core'
import { Brainy, Cast, Chat, Ollie } from '../characters'
import { SHEETS, type SheetDef } from '../printables/sheets'
import './Printables.css'

/* =========================================================
   PRINT AND PLAY: paper activities for children without devices.
   Each sheet is one A4 page. "Print this" renders only that sheet into
   a body-level portal, adds body.pr-printing, and calls window.print().
   ========================================================= */

const A4_PX = 210 * 96 / 25.4 // 210 mm in CSS px

/** A full-size A4 sheet scaled down to fit its box. */
function Scaled({ children, label }: { children: ReactNode; label: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0.4)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setK(el.clientWidth / A4_PX)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="pr-scaled" ref={box} role="img" aria-label={label}>
      <div className="pr-scaled-in" style={{ transform: `scale(${k})` }} aria-hidden>{children}</div>
    </div>
  )
}

/* A cartoon printer that keeps feeding out a tiny colouring page */
function Printer() {
  const reduce = useReducedMotion()
  return (
    <div className="pr-printer" aria-hidden>
      <motion.div className="pr-paper"
        initial={false}
        animate={reduce ? { y: 0 } : { y: [70, 0, 0, 70] }}
        transition={reduce ? { duration: 0 } : { duration: 3.6, times: [0, .35, .8, 1], repeat: Infinity, ease: 'easeInOut' }}>
        <span className="pr-line"><Brainy size={58} mood="happy" still decorative /></span>
        <i /><i /><i />
      </motion.div>
      <div className="pr-printer-body">
        <span className="pr-printer-slot" />
        <span className="pr-printer-light" />
        <span className="pr-printer-btn" />
      </div>
    </div>
  )
}

export default function Printables() {
  const { charge } = useBrain()
  const reduce = useReducedMotion()
  const [printing, setPrinting] = useState<string[] | null>(null)
  const [pack, setPack] = useState<string[]>([])
  const [peek, setPeek] = useState<SheetDef | null>(null)
  const [sent, setSent] = useState<string | null>(null)

  const doPrint = (ids: string[], key: string) => {
    charge('print:open', 2, 'Paper power! Your brain works without a screen.')
    setSent(key)
    setPrinting(ids)
  }

  // once the print copy is in the DOM: mark the body, open the print dialog, tidy up after
  useEffect(() => {
    if (!printing) return
    document.body.classList.add('pr-printing')
    let done = false
    const end = () => {
      if (done) return
      done = true
      document.body.classList.remove('pr-printing')
      setPrinting(null)
    }
    window.addEventListener('afterprint', end)
    const t = window.setTimeout(() => {
      window.print()
    }, reduce ? 60 : 420)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('afterprint', end)
      document.body.classList.remove('pr-printing')
    }
  }, [printing, reduce])

  useEffect(() => {
    if (!sent) return
    const t = window.setTimeout(() => setSent(null), 1800)
    return () => window.clearTimeout(t)
  }, [sent])

  // peek: Escape closes
  useEffect(() => {
    if (!peek) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setPeek(null) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [peek])

  const toggle = (id: string) => setPack(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])
  const packOrdered = SHEETS.filter(s => pack.includes(s.id)).map(s => s.id)

  return (
    <div className="pr-page">
      <header className="section bg-sun pr-hero">
        <div className="wrap pr-hero-in">
          <div>
            <span className="chip">No screen needed</span>
            <h1>Print and <span className="squig">Play</span></h1>
            <p className="lead" style={{ color: 'var(--ink)' }}>Paper games for thinking first. Print, cut, colour and play with friends. All you need is paper and a pencil.</p>
            <div className="pr-hero-btns">
              <button className="btn big bg-mint" onClick={() => doPrint(SHEETS.map(s => s.id), 'all')}>🖨️ Print all {SHEETS.length} sheets</button>
              <a className="btn ghost" href="#pr-grid" onClick={e => { e.preventDefault(); document.getElementById('pr-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>Pick sheets ↓</a>
            </div>
          </div>
          <div className="pr-hero-art">
            <Printer />
            <div className="pr-hero-cast"><Bolt size={96} mood="wow" wave decorative /><Ollie size={84} mood="happy" decorative /></div>
          </div>
        </div>
      </header>

      <section className="section pr-intro">
        <div className="wrap pr-intro-in">
          <Chat title="Who needs a screen?" lines={[
            { who: 'bolt', text: 'No screen? No problem! These games work on paper.', mood: 'happy' },
            { who: 'brainy', text: 'Good. My brain works without a battery or a charger!', mood: 'happy' },
            { who: 'ollie', text: 'Hoo! And on paper you can still ask: how do you know?', mood: 'think' },
            { who: 'bolt', text: 'Print in black and white. It saves ink, and you get to colour me in!', mood: 'wow' },
          ]} />
        </div>
      </section>

      <section className="section pr-grid-sec" id="pr-grid">
        <div className="wrap">
          <div className="pr-bar sticker">
            <div>
              <h2 className="pr-bar-h">Pick your sheets</h2>
              <p className="muted pr-bar-p">Every sheet fits on one A4 page. Tap <b>Add to pack</b> to print a few at once.</p>
            </div>
            <div className="pr-bar-btns">
              <button className="btn bg-sky" disabled={!pack.length} onClick={() => doPrint(packOrdered, 'pack')}>
                🖨️ Print my pack{pack.length ? ` (${pack.length})` : ''}
              </button>
              {pack.length > 0 && <button className="btn ghost pr-clear" onClick={() => setPack([])}>Clear</button>}
            </div>
          </div>

          <div className="pr-grid">
            {SHEETS.map((s, i) => {
              const inPack = pack.includes(s.id)
              return (
                <motion.article key={s.id} className={`pr-card-s sticker ${inPack ? 'pr-in' : ''}`}
                  initial={reduce ? false : { opacity: 0, y: 24, rotate: i % 2 ? 1.5 : -1.5 }}
                  whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? .6 : -.6 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18, delay: reduce ? 0 : (i % 3) * .06 }}>
                  <div className={`pr-tab ${s.color}`}>
                    <span className="pr-tab-n">{s.n}</span>
                    <span className="pr-tab-face"><Cast who={s.who} size={44} still decorative /></span>
                  </div>
                  <button className="pr-thumb-btn" onClick={() => setPeek(s)} aria-label={`Look closer at ${s.title}`}>
                    <Scaled label={`Preview of the ${s.title} sheet`}><s.Comp /></Scaled>
                    <span className="pr-peek-chip">🔍 Look closer</span>
                  </button>
                  <h3>{s.title}</h3>
                  <p className="pr-blurb">{s.blurb}</p>
                  <div className="pr-tags">{s.tags.map(t => <span key={t} className="chip">{t}</span>)}</div>
                  <div className="pr-acts">
                    <button className={`btn ${s.color}`} onClick={() => doPrint([s.id], s.id)}>
                      {sent === s.id ? '✨ Printing…' : '🖨️ Print this'}
                    </button>
                    <button className={`btn ghost pr-add ${inPack ? 'on' : ''}`} aria-pressed={inPack} onClick={() => toggle(s.id)}>
                      {inPack ? '✓ In pack' : '+ Add to pack'}
                    </button>
                  </div>
                  <AnimatePresence>
                    {sent === s.id && (
                      <motion.span className="pr-stamp" initial={{ scale: reduce ? 1 : 2.2, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} exit={{ opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 14 }}>Off to print!</motion.span>
                    )}
                  </AnimatePresence>
                </motion.article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section bg-paper pr-tips-sec">
        <div className="wrap">
          <details className="pr-tips sticker">
            <summary><span className="pr-tips-face"><Cast who="ollie" size={64} mood="happy" still decorative /></span><span><b>Teacher tips</b><small>How to run these in a class with no devices</small></span><span className="pr-tips-plus" aria-hidden>+</span></summary>
            <div className="pr-tips-body">
              <p><b>Why paper works.</b> Research on AI lessons for children says hands-on, unplugged activities (no computer needed), discussion and role-play are good ways to teach AI ethics, and they fit classrooms without devices. <Cite id="unplugged" n="Unplugged study" /> <Cite id="middleSchool" n="Middle school curricula" /></p>
              <ul>
                <li><b>Print once, share a lot.</b> One copy of the cards and the rules is enough for a group. Print in black and white to save ink.</li>
                <li><b>No printer?</b> Copy the card sentences onto a board. Children answer with fingers: 1 Ask, 2 Check, 3 Compare, 4 Tell a grown-up.</li>
                <li><b>Talk, do not just score.</b> When children pick a different move, ask them to explain. A good reason counts.</li>
                <li><b>Bingo with the whole class.</b> Each child or pair gets a different card from sheets 8 and 9. You read the clues from sheet 10.</li>
                <li><b>Bolt's homework.</b> Fold the answer strip back before handing it out. Afterwards, ask: "Bolt sounded sure. Was Bolt right?"</li>
                <li><b>Gentle topics.</b> Card 5 and card 6 talk about chatbots that act like friends and fake pictures. Keep it calm: a chatbot is not a friend, talk to a real person. Fake pictures hurt real people, and it is never the victim's fault.</li>
                <li><b>Finish with the poster.</b> Children write their own AI rules and stick them on the wall.</li>
              </ul>
              <p className="muted">Printing tip: choose A4, portrait, and turn off "headers and footers" in the print box.</p>
            </div>
          </details>
          <div className="pr-outro">
            <Chat title="Before you print" lines={[
              { who: 'brainy', text: 'Share one copy with a whole group. More friends, more brains!', mood: 'happy' },
              { who: 'ollie', text: 'And if Bolt says something odd on paper, you know what to do.', mood: 'think' },
              { who: 'bolt', text: 'Check me! Ha, I am getting used to it.', mood: 'oops' },
            ]} />
          </div>
        </div>
      </section>

      <NextLevel to="/play" label="Play the screen games too" color="bg-sky" />

      <AnimatePresence>
        {peek && (
          <motion.div className="pr-peek" role="dialog" aria-modal="true" aria-label={`${peek.title}, full sheet`}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPeek(null)}>
            <motion.div className="pr-peek-box" onClick={e => e.stopPropagation()}
              initial={reduce ? false : { y: 40, scale: .94 }} animate={{ y: 0, scale: 1 }} exit={reduce ? undefined : { y: 30, scale: .96 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
              <div className="pr-peek-bar">
                <b>{peek.n}. {peek.title}</b>
                <button className="btn bg-mint" onClick={() => doPrint([peek.id], peek.id)}>🖨️ Print this</button>
                <button className="btn ghost" autoFocus onClick={() => setPeek(null)}>Close ✕</button>
              </div>
              <div className="pr-peek-sheet"><Scaled label={`The ${peek.title} sheet`}><peek.Comp /></Scaled></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {printing && createPortal(
        <div className="pr-print-root" aria-hidden>
          <style>{'@media print { @page { size: A4 portrait; margin: 0; } }'}</style>
          {SHEETS.filter(s => printing.includes(s.id)).map(s => <s.Comp key={s.id} />)}
        </div>,
        document.body,
      )}
    </div>
  )
}
