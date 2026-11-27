import { forwardRef, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Bolt } from '../core'
import { Brainy, Ollie } from '../characters'
import { PropView, Scene, Sfx } from './art'
import { SPEAKER, isActor, type Actor, type PanelT } from './episodes'

/* =========================================================
   One comic panel: scene behind, caption box, speech bubbles, then the
   stage (characters + props) along the bottom, with an SFX burst.
   Bubbles point at their speaker; off-panel voices get a dashed edge.
   ========================================================= */
function ActorView({ a, talk }: { a: Actor; talk: boolean }) {
  if (a.who === 'brainy') return <Brainy size={120} mood={a.mood ?? 'happy'} talking={talk} crown={a.crown} cape={a.cape} decorative />
  if (a.who === 'bolt') return <Bolt size={120} mood={a.mood ?? 'happy'} talking={talk} wave={a.wave} decorative />
  return <Ollie size={120} mood={a.mood ?? 'think'} talking={talk} decorative />
}

/** plain text version of a panel, for the screen reader announcement */
export function panelText(p: PanelT) {
  const bits: string[] = []
  if (p.caption) bits.push(p.caption)
  p.say?.forEach(s => bits.push(`${SPEAKER[s.who].name} ${s.kind === 'think' ? 'thinks' : 'says'}: ${s.text}`))
  return bits.join(' ')
}

export const Panel = forwardRef<HTMLElement, { p: PanelT; label: string; live: boolean; tilt: number; newest?: boolean }>(
  function Panel({ p, label, live, tilt, newest }, ref) {
    const reduce = useReducedMotion()
    const [talker, setTalker] = useState(-1)

    // the speakers of the newest panel move their mouths one after another
    useEffect(() => {
      if (!live || reduce || !p.say?.length) { setTalker(-1); return }
      const timers: number[] = []
      let at = 300
      p.say.forEach((s, i) => {
        timers.push(window.setTimeout(() => setTalker(i), at))
        at += Math.min(2400, 500 + s.text.length * 30)
      })
      timers.push(window.setTimeout(() => setTalker(-1), at))
      return () => timers.forEach(t => window.clearTimeout(t))
    }, [live, reduce, p.say])

    const n = p.stage.length
    // keep the SFX burst off props (papers, phones, lists) so their words stay readable
    const sfxSide: 'l' | 'r' = !isActor(p.stage[0]) ? 'r' : !isActor(p.stage[n - 1]) ? 'l' : (p.sfx?.side ?? 'r')
    const speaking = talker >= 0 ? p.say?.[talker]?.who : undefined
    const align = (who: string) => {
      const i = p.stage.findIndex(s => isActor(s) && s.who === who)
      if (i < 0) return 'off'
      if (n === 1) return 'c'
      const pos = i / (n - 1)
      return pos < .34 ? 'l' : pos > .66 ? 'r' : 'c'
    }

    return (
      <motion.article ref={ref} className={`story-panel ${p.wide ? 'wide' : ''}`} aria-label={label} data-newest={newest || undefined}
        style={{ rotate: reduce ? 0 : tilt }}
        initial={live && !reduce ? { clipPath: 'inset(-40px 100% -40px -40px)', y: 14 } : false}
        animate={{ clipPath: 'inset(-40px -40px -40px -40px)', y: 0 }}
        transition={{ duration: .5, ease: [.2, .8, .2, 1] }}>
        <Scene id={p.scene} />
        {p.caption && <p className="story-cap">{p.caption}</p>}
        {p.stamp && <span className="story-stepstamp">{p.stamp}</span>}
        {!!p.say?.length && (
          <div className="story-says">
            {p.say.map((s, i) => {
              const a = align(s.who)
              return (
                <motion.p key={i} className={`story-say ${a} ${s.kind ?? 'say'}`} style={{ ['--who' as string]: SPEAKER[s.who].color }}
                  initial={live && !reduce ? { opacity: 0, scale: .6, y: 10 } : false}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22, delay: live && !reduce ? .25 + i * .45 : 0 }}>
                  <b className="story-who">{SPEAKER[s.who].name}</b>
                  <span>{s.text}</span>
                </motion.p>
              )
            })}
          </div>
        )}
        <div className={`story-stage n${Math.min(n, 3)}`}>
          {p.sfx && <Sfx text={p.sfx.text} color={p.sfx.color} side={sfxSide} live={live} />}
          {p.stage.map((s, i) => isActor(s)
            ? <div key={i} className="story-actor"><ActorView a={s} talk={speaking === s.who} /></div>
            : <div key={i} className="story-prop"><PropView p={s} live={live} /></div>)}
        </div>
      </motion.article>
    )
  })
