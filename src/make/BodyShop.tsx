import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { Mood } from '../core'
import BotArt from './BotArt'
import { COLORS, COLOR_IDS, NAME_MAX, SHELVES, cleanName, partName, randomDesign, randomName, type ColorId, type Design, type PartKey } from './parts'
import { Say, type Reaction } from './ui'

/* STEP 1: BODY SHOP. Build the bot from parts on a big stage, then name it. */
const CHEERS = ['Ooh, nice!', 'Looking good!', 'Wow, stylish!', 'I love it!', 'So cool!', 'Beep boop, yes!']
const COLOR_SAY: Partial<Record<ColorId, string>> = { sun: 'Bright like sunshine!', grape: 'Purple power!', pink: 'Bubblegum bot!', mint: 'Fresh and minty!', lime: 'Zesty lime!', silver: 'Shiny silver, very robot!', sky: 'Blue like the sky!', coral: 'Hot coral, so bold!' }

export default function BodyShop({ design, setDesign, name, setName }: {
  design: Design; setDesign: (d: Design) => void; name: string; setName: (n: string) => void
}) {
  const reduce = useReducedMotion()
  const [shelf, setShelf] = useState<PartKey>('head')
  const [pop, setPop] = useState(0)
  const [mood, setMood] = useState<Mood>('happy')
  const [r, setR] = useState<Reaction>({ who: 'bolt', mood: 'happy', text: 'Tap the parts to build your bot. Watch it change on the stage!', k: 0 })
  const moodT = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(moodT.current), [])

  const react = (who: Reaction['who'], m: Mood, text: string) => {
    setR(p => ({ who, mood: m, text, k: p.k + 1 }))
    setPop(p => p + 1)
    setMood('wow')
    window.clearTimeout(moodT.current)
    moodT.current = window.setTimeout(() => setMood('happy'), 900)
  }
  const setPart = (key: PartKey, id: string) => {
    setDesign({ ...design, [key]: id })
    const n = partName(key, id)
    react('mybot', 'wow', id === 'none' ? 'Nice and simple!' : `${n}! ${CHEERS[(pop + n.length) % CHEERS.length]}`)
  }
  const setColor = (slot: 'main' | 'trim', id: ColorId) => {
    setDesign({ ...design, [slot]: id })
    react('mybot', 'happy', COLOR_SAY[id] ?? 'Great colour!')
  }
  const surprise = () => {
    setDesign(randomDesign())
    react('brainy', 'wow', 'Surprise! A brand new bot. Keep it, or change any part you like.')
  }
  const newName = () => {
    const n = randomName(name)
    setName(n)
    react('mybot', 'wow', `${n}? I love that name!`)
  }
  const current = SHELVES.find(s => s.key === shelf)!

  return (
    <div className="mk-shop">
      <div className="mk-stage-col">
        <div className="mk-stage">
          <div className="mk-stage-lights" aria-hidden><i /><i /><i /><i /><i /></div>
          <motion.div key={pop} className="mk-stage-bot" initial={reduce ? false : { scale: .9, y: 6 }} animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 14 }}>
            <BotArt design={design} mood={mood} size={230} label={`${name || 'Your bot'}: ${partName('head', design.head)} head, ${partName('eyes', design.eyes)}, ${COLORS[design.main].name}`} />
          </motion.div>
          <div className="mk-stage-floor" aria-hidden />
          <div className="mk-plate" aria-hidden>{name || 'No name yet'}</div>
        </div>
        <div className="mk-name">
          <label htmlFor="mk-name-in" className="mk-label">Name your bot</label>
          <div className="mk-name-row">
            <input id="mk-name-in" className="mk-input" value={name} maxLength={NAME_MAX} autoComplete="off" spellCheck={false}
              placeholder="Type a name" aria-describedby="mk-name-help"
              onChange={e => setName(cleanName(e.target.value))} onBlur={() => setName(name.trim())} />
            <button type="button" className="btn bg-pink mk-btn-s" onClick={newName}><span aria-hidden>🎲</span> Name idea</button>
          </div>
          <small id="mk-name-help" className="mk-help">Letters and spaces only. {name.length}/{NAME_MAX}</small>
        </div>
      </div>

      <div className="mk-shelves">
        <Say r={r} design={design} name={name} />
        <div className="mk-tabs" role="tablist" aria-label="Parts">
          {SHELVES.map(s => (
            <button key={s.key} type="button" role="tab" id={`mk-tab-${s.key}`} aria-selected={shelf === s.key} aria-controls="mk-parts"
              className={`mk-tab ${shelf === s.key ? 'on' : ''}`} onClick={() => setShelf(s.key)}>
              <span aria-hidden>{s.icon}</span> {s.label}
            </button>
          ))}
        </div>
        <div id="mk-parts" className="mk-parts" role="tabpanel" aria-labelledby={`mk-tab-${shelf}`}>
          {current.opts.map(o => {
            const on = design[shelf] === o.id
            return (
              <button key={o.id} type="button" className={`mk-part ${on ? 'on' : ''}`} aria-pressed={on} aria-label={`${current.label}: ${o.name}`}
                onClick={() => setPart(shelf, o.id)}>
                <span className="mk-part-pic" aria-hidden><BotArt design={{ ...design, [shelf]: o.id }} size={62} still /></span>
                <span className="mk-part-name">{o.name}</span>
              </button>
            )
          })}
        </div>
        {(['main', 'trim'] as const).map(slot => (
          <div key={slot} className="mk-swatches" role="group" aria-label={slot === 'main' ? 'Main colour' : 'Trim colour'}>
            <span className="mk-label">{slot === 'main' ? 'Main colour' : 'Trim colour'}</span>
            <div className="mk-sw-row">
              {COLOR_IDS.map(id => (
                <button key={id} type="button" className={`mk-sw ${design[slot] === id ? 'on' : ''}`} style={{ background: COLORS[id].c }}
                  aria-pressed={design[slot] === id} aria-label={`${slot === 'main' ? 'Main' : 'Trim'} colour: ${COLORS[id].name}`} onClick={() => setColor(slot, id)} />
              ))}
            </div>
          </div>
        ))}
        <button type="button" className="btn bg-sky mk-surprise" onClick={surprise}><span aria-hidden>🎲</span> Surprise me!</button>
      </div>
    </div>
  )
}
