import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useBrain } from '../core'
import { Confetti } from './LabArt'

/* =========================================================
   EXPERIMENT 4: STICKER ALBUM (read only)
   Shows a sticker for every brain-battery id earned anywhere on the site.
   Reads useBrain().earned(id) for the known list, and reads
   localStorage 'thinkfirst.brain.v1' to discover any ids we did not list.
   Never writes other pages' ids. Opening the album charges 'lab:album' (1).
   ========================================================= */
type Group = { key: string; title: string; emoji: string; color: string; page: string }
type Sticker = { id: string; group: string; name: string; emoji: string }

const GROUPS: Group[] = [
  { key: 'home', title: 'Home', emoji: '🏠', color: 'var(--sun)', page: '/' },
  { key: 'meet', title: 'Meet the Machine', emoji: '🤖', color: 'var(--sky)', page: '/meet' },
  { key: 'wrong', title: 'When AI Goes Wrong', emoji: '⚠️', color: 'var(--coral)', page: '/wrong' },
  { key: 'wise', title: 'Be AI Wise', emoji: '🧠', color: 'var(--pink)', page: '/wise' },
  { key: 'play', title: 'Play', emoji: '🎮', color: 'var(--lime)', page: '/play' },
  { key: 'lab', title: "Bolt's Lab", emoji: '🧪', color: 'var(--grape)', page: '/lab' },
  { key: 'story', title: 'Story', emoji: '📖', color: 'var(--mint)', page: '/story' },
  { key: 'more', title: 'Secret finds', emoji: '✨', color: 'var(--paper-2)', page: '/' },
]

const s = (id: string, name: string, emoji: string): Sticker => ({ id, group: groupOf(id), name, emoji })
const KNOWN: Sticker[] = [
  s('home:wake', 'Brainy woke up', '🌅'),
  s('gate:home-kids-vs-parents', 'Kids vs grown-ups guess', '👨‍👩‍👧'),
  s('meet:predict', 'Caught Bolt guessing', '🔮'),
  s('meet:phone', 'Hidden AI finder', '📱'),
  s('meet:words', 'AI word master', '📚'),
  s('meet:scale', 'Brain tipped the scale', '⚖️'),
  s('meet:bridge', 'Bridge builder', '🌉'),
  s('gate:meet-uses', 'What kids use AI for', '📝'),
  s('gate:meet-worries', 'What kids worry about', '💭'),
  s('wrong:case:turkey', 'The maths class', '🧮'),
  s('wrong:case:mit', 'Brain on ChatGPT', '🧠'),
  s('wrong:case:stories', 'Stories that looked alike', '📖'),
  s('wrong:case:books', 'Books that did not exist', '📕'),
  s('wrong:case:ukexam', 'The exam computer', '🏫'),
  s('wrong:case:detectors', 'Wrong cheat detectors', '🚨'),
  s('wrong:case:alexa', 'The listening speaker', '🔊'),
  s('wrong:case:snap', 'The pinned chatbot', '📌'),
  s('wrong:case:fakepics', 'Fake pictures hurt', '🛑'),
  s('wrong:case:friend', 'Not a real friend', '🤝'),
  s('wrong:rules', 'All 5 rules', '📜'),
  s('gate:wrong-turkey', 'Maths test guess', '➗'),
  s('gate:wrong-detectors', 'Detector guess', '🔎'),
  s('wise:road', 'Think first road', '🛣️'),
  s('wise:machine', 'Fact-check machine', '🔍'),
  s('wise:mistake', 'Mistake catcher', '🐞'),
  s('wise:traffic', 'Traffic light expert', '🚦'),
  s('wise:wheel', 'Six wise questions', '🎡'),
  s('wise:vault', 'Secret vault', '🔐'),
  s('wise:note', 'Honest note', '✍️'),
  s('wise:bias', 'Bias detective', '🕵️'),
  s('play:catch', 'Catch the Bot', '🎣'),
  s('play:share', 'Share or Not?', '🤫'),
  s('play:real', 'Real or AI-made?', '🖼️'),
  s('play:botornot', 'Bot or Not?', '🤖'),
  s('play:fair', 'Fair or Unfair?', '⚖️'),
  s('lab:bias', 'Fixed Bolt’s bias', '🍏'),
  s('lab:check', 'Out-smarted the chatbot', '🦉'),
  s('lab:xray', 'X-ray vision', '🔬'),
  s('lab:album', 'Sticker collector', '⭐'),
]
const STORY_SLOTS = 4 // mystery slots shown for Story until its stickers are found

function groupOf(id: string): string {
  const [head, rest = ''] = id.split(':')
  const g = head === 'gate' ? rest.split('-')[0] : head
  return GROUPS.some(x => x.key === g) ? g : 'more'
}
function niceName(id: string) {
  const tail = id.split(':').slice(1).join(' ').replace(/[-_]/g, ' ').trim()
  return tail ? tail.charAt(0).toUpperCase() + tail.slice(1) : id
}
function readLog(): string[] {
  try { return Object.keys(JSON.parse(localStorage.getItem('thinkfirst.brain.v1') || '{}')) } catch { return [] }
}

export default function StickerAlbum() {
  const { earned, charge, level } = useBrain()
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('all')
  const [found, setFound] = useState<string[]>(readLog)
  const [pick, setPick] = useState<string | null>(null)
  const [fire, setFire] = useState(0)

  // re-read storage after the battery changes (the provider writes it in its own effect)
  useEffect(() => {
    const t = window.setTimeout(() => setFound(readLog()), 30)
    return () => window.clearTimeout(t)
  }, [level])

  const all = useMemo(() => {
    const list = [...KNOWN]
    const known = new Set(KNOWN.map(k => k.id))
    for (const id of found) if (!known.has(id)) list.push({ id, group: groupOf(id), name: niceName(id), emoji: id.startsWith('story:') ? '📖' : id.startsWith('gate:') ? '🔓' : '✨' })
    return list
  }, [found])
  const has = (id: string) => earned(id) || found.includes(id)

  const byGroup = useMemo(() => GROUPS.map(g => {
    const items = all.filter(x => x.group === g.key)
    const pad = g.key === 'story' ? Math.max(0, STORY_SLOTS - items.length) : 0
    return { g, items, pad }
  }).filter(x => x.items.length + x.pad > 0), [all])

  const total = all.length
  const got = all.filter(x => has(x.id)).length
  const pct = total ? got / total : 0

  const openAlbum = () => {
    setOpen(true)
    if (!earned('lab:album')) { charge('lab:album', 1, 'your sticker album is open!'); setFire(f => f + 1) }
  }

  const shown = tab === 'all' ? byGroup : byGroup.filter(x => x.g.key === tab)
  const picked = all.find(x => x.id === pick)
  const pickedGroup = picked ? GROUPS.find(g => g.key === picked.group) : null

  if (!open) {
    return (
      <div className="lab-album-closed">
        <motion.button type="button" className="lab-book" onClick={openAlbum}
          whileHover={reduce ? undefined : { rotate: -2, scale: 1.03 }} whileTap={reduce ? undefined : { scale: .97 }}>
          <span className="lab-book-spine" aria-hidden />
          <span className="lab-book-title">My Sticker Album</span>
          <span className="lab-book-stars" aria-hidden>⭐ 🧠 🤖 🦉</span>
          <span className="lab-book-count">{got} of {total} stickers</span>
          <span className="btn bg-sun lab-book-cta">Open it! 📖</span>
        </motion.button>
      </div>
    )
  }

  return (
    <div className="lab-album">
      <Confetti fire={fire} />
      <div className="lab-album-top">
        <ProgressRing pct={pct} got={got} total={total} />
        <div>
          <h3 style={{ margin: '0 0 6px' }}>{got === 0 ? 'Your album is waiting!' : got === total ? 'Every sticker! Amazing! 🏆' : 'Look at your collection!'}</h3>
          <p className="muted" style={{ margin: 0 }}>You earn a sticker each time your brain does the thinking. Grey ones are still hiding around the site. Tap any sticker to see it.</p>
        </div>
      </div>

      <div className="lab-tabs" role="group" aria-label="Album pages">
        <button type="button" className={`lab-tab ${tab === 'all' ? 'on' : ''}`} aria-pressed={tab === 'all'} onClick={() => setTab('all')}>All</button>
        {byGroup.map(({ g, items }) => (
          <button key={g.key} type="button" className={`lab-tab ${tab === g.key ? 'on' : ''}`} aria-pressed={tab === g.key} onClick={() => setTab(g.key)}>
            <span aria-hidden>{g.emoji}</span> {g.title} <small>{items.filter(x => has(x.id)).length}/{items.length || '?'}</small>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {picked && pickedGroup && (
          <motion.div className="lab-pick" role="status" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <span className={`lab-pick-emoji ${has(picked.id) ? '' : 'locked'}`} aria-hidden>{picked.emoji}</span>
            <div>
              <b>{has(picked.id) ? picked.name : 'Still hiding!'}</b>
              <p className="lab-small" style={{ margin: 0 }}>
                {has(picked.id) ? `Earned in ${pickedGroup.title}. Well done, boss!` : `Find it in ${pickedGroup.title}.`}
              </p>
            </div>
            {!has(picked.id) && pickedGroup.key !== 'more' && <a className="btn bg-sun lab-mini" href={'#' + pickedGroup.page}>Go →</a>}
            <button type="button" className="lab-x" onClick={() => setPick(null)} aria-label="Close">✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lab-pages">
        {shown.map(({ g, items, pad }) => (
          <section key={g.key} className="lab-page" style={{ ['--gc' as string]: g.color }}>
            <h4 className="lab-page-title"><span aria-hidden>{g.emoji}</span> {g.title} <small>{items.length ? `${items.filter(x => has(x.id)).length} of ${items.length}` : 'secrets to find'}{pad && items.length ? ' + secrets' : ''}</small></h4>
            <div className="lab-slots">
              {items.map((x, i) => {
                const on = has(x.id)
                return (
                  <button key={x.id} type="button" className={`lab-st ${on ? 'on' : 'off'}`} onClick={() => setPick(x.id)}
                    style={{ ['--tilt' as string]: `${((i * 37) % 11) - 5}deg` }}
                    aria-label={on ? `Sticker earned: ${x.name}` : `Locked sticker from ${g.title}`}>
                    <span className="lab-st-e" aria-hidden>{x.emoji}</span>
                    <span className="lab-st-n">{on ? x.name : '???'}</span>
                  </button>
                )
              })}
              {Array.from({ length: pad }, (_, i) => (
                <a key={'pad' + i} className="lab-st off mystery" href={'#' + g.page} aria-label={`Mystery sticker. Find it in ${g.title}.`}>
                  <span className="lab-st-e" aria-hidden>📖</span>
                  <span className="lab-st-n">Mystery</span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

function ProgressRing({ pct, got, total }: { pct: number; got: number; total: number }) {
  const reduce = useReducedMotion()
  const R = 52, C = 2 * Math.PI * R
  return (
    <div className="lab-ring" role="img" aria-label={`${got} of ${total} stickers collected`}>
      <svg viewBox="0 0 130 130" width="130" height="130">
        <circle cx="65" cy="65" r={R} fill="#fff" stroke="#1d1b3a" strokeWidth="4" />
        <circle cx="65" cy="65" r={R} fill="none" stroke="#fff1da" strokeWidth="16" />
        <motion.circle cx="65" cy="65" r={R} fill="none" stroke="#8b5cf6" strokeWidth="16" strokeLinecap="round"
          strokeDasharray={C} transform="rotate(-90 65 65)" initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - pct) }} transition={reduce ? { duration: 0 } : { duration: 1.1, ease: [.2, .8, .2, 1] }} />
        <circle cx="65" cy="65" r={R + 9} fill="none" stroke="#1d1b3a" strokeWidth="3" />
        <circle cx="65" cy="65" r={R - 9} fill="none" stroke="#1d1b3a" strokeWidth="3" />
      </svg>
      <span className="lab-ring-n"><b>{got}</b><small>of {total}</small></span>
    </div>
  )
}
