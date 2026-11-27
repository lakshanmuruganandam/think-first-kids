import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, PresenceContext, motion, useReducedMotion } from 'framer-motion'
import { Bolt, NextLevel, Reveal, useBrain } from '../core'
import { Chat, Brainy, Ollie } from '../characters'
import { Stars, clearBests, loadBest, saveBest, starsFor, type Best, type GameProps } from '../games/kit'
import CatchTheBot from '../games/CatchTheBot'
import ShareOrNot from '../games/ShareOrNot'
import RealOrAI from '../games/RealOrAI'
import BotOrNot from '../games/BotOrNot'
import FairOrUnfair from '../games/FairOrUnfair'
import PromptChef from '../games/PromptChef'
import OlliesLantern from '../games/OlliesLantern'
import BossOrHelper from '../games/BossOrHelper'
import './Play.css'

/* =========================================================
   THE ARCADE (#/play)
   Eight mini-games. Each one charges the Brain Battery once
   when you win 2 or more stars. Budget: 5 + 5 + 5 + 4 + 5 + 3 + 3 + 3 = 33
   (the battery caps at 100, so the extra is a bonus).
   ========================================================= */
type Game = {
  id: string; n: number; title: string; goal: string; skill: string; color: string; screen: string
  art: ReactNode; charge: number; win: string; badge: string; badgeIcon: string; Comp: ComponentType<GameProps>
}

const GAMES: Game[] = [
  { id: 'catch', n: 1, title: 'Catch the Bot', goal: 'Bolt says 8 facts. Catch the wrong ones!', skill: 'Fact check', color: 'bg-sky', screen: '#4cc9f0',
    art: <><span className="play-art-a">🤖</span><span className="play-art-b">🚨</span></>, charge: 5, win: 'you caught Bolt’s mistakes!', badge: 'Fact Catcher', badgeIcon: '🚨', Comp: CatchTheBot },
  { id: 'share', n: 2, title: 'Share or Not?', goal: 'Swipe: keep it secret, or OK to share?', skill: 'Privacy', color: 'bg-pink', screen: '#ff8fcf',
    art: <><span className="play-art-a">🔒</span><span className="play-art-b">👉</span></>, charge: 5, win: 'privacy boss!', badge: 'Privacy Boss', badgeIcon: '🔒', Comp: ShareOrNot },
  { id: 'real', n: 3, title: 'Real or AI-made?', goal: 'Spot the glitch in the AI picture.', skill: 'Spot fakes', color: 'bg-lime', screen: '#b8f35a',
    art: <><span className="play-art-a">🖐️</span><span className="play-art-b">🔍</span></>, charge: 5, win: 'sharp fake-spotting eyes!', badge: 'Fake Spotter', badgeIcon: '🔍', Comp: RealOrAI },
  { id: 'botornot', n: 4, title: 'Bot or Not?', goal: 'Did a person or a chatbot write it?', skill: 'Know the bot', color: 'bg-sun', screen: '#ffc93c',
    art: <><span className="play-art-a">🧑</span><span className="play-art-b">🤖</span></>, charge: 4, win: 'you can tell a bot from a person!', badge: 'Bot Spotter', badgeIcon: '🕵️', Comp: BotOrNot },
  { id: 'fair', n: 5, title: 'Fair or Unfair?', goal: 'Be a bias detective. Fix the AI’s data!', skill: 'Fairness', color: 'bg-coral', screen: '#ff6b6b',
    art: <><span className="play-art-a">⚖️</span><span className="play-art-b">🛠️</span></>, charge: 5, win: 'fairness detective!', badge: 'Fair Fixer', badgeIcon: '⚖️', Comp: FairOrUnfair },
  { id: 'chef', n: 6, title: 'Prompt Chef', goal: 'Cook a clear question for Chef Bolt. Then taste test it!', skill: 'Ask clearly', color: 'bg-mint', screen: '#3ddc97',
    art: <><span className="play-art-a">🍳</span><span className="play-art-b">🥕</span></>, charge: 3, win: 'clear questions, yummy answers!', badge: 'Question Chef', badgeIcon: '🍳', Comp: PromptChef },
  { id: 'lantern', n: 7, title: 'Ollie’s Lantern', goal: 'Shine the lantern. Real source, or check it?', skill: 'Find sources', color: 'bg-grape', screen: '#ffc93c',
    art: <><span className="play-art-a">🏮</span><span className="play-art-b">🦉</span></>, charge: 3, win: 'you found the sources!', badge: 'Source Seeker', badgeIcon: '🏮', Comp: OlliesLantern },
  { id: 'gym', n: 8, title: 'Boss or Helper?', goal: 'Flick each job: brain job, or AI can help?', skill: 'Think first', color: 'bg-sky', screen: '#ff8fcf',
    art: <><span className="play-art-a">🧠</span><span className="play-art-b">💪</span></>, charge: 3, win: 'your brain is the boss!', badge: 'Brain Boss', badgeIcon: '💪', Comp: BossOrHelper },
]
const TOTAL_CHARGE = GAMES.reduce((a, g) => a + g.charge, 0)
const MAX_STARS = GAMES.length * 3
const COUNT_WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][GAMES.length] ?? String(GAMES.length)
const COUNT_CAP = COUNT_WORD.charAt(0).toUpperCase() + COUNT_WORD.slice(1)

const loadAll = () => Object.fromEntries(GAMES.map(g => [g.id, loadBest(g.id)])) as Record<string, Best | null>

export default function Play() {
  const { charge, earned } = useBrain()
  const [bests, setBests] = useState(loadAll)
  const [open, setOpen] = useState<string | null>(null)
  const [run, setRun] = useState(0)
  const opener = useRef<HTMLElement | null>(null)

  const start = (id: string, el?: HTMLElement | null) => {
    opener.current = el ?? (document.activeElement as HTMLElement | null)
    setRun(0)
    setOpen(id)
  }
  const close = useCallback(() => {
    setOpen(null)
    window.setTimeout(() => opener.current?.focus({ preventScroll: true }), 60)
  }, [])

  const result = (g: Game) => (score: number, max: number) => {
    const b = saveBest(g.id, score, max)
    setBests(prev => ({ ...prev, [g.id]: b }))
    if (starsFor(score, max) >= 2) charge('play:' + g.id, g.charge, g.win)
  }

  const totalStars = GAMES.reduce((a, g) => a + (bests[g.id]?.stars ?? 0), 0)
  const arcadePower = GAMES.reduce((a, g) => a + (earned('play:' + g.id) ? g.charge : 0), 0)
  const nextUp = GAMES.find(g => (bests[g.id]?.stars ?? 0) < 2) ?? GAMES[0]
  const game = GAMES.find(g => g.id === open)

  return (
    <div className="play-page">
      <Hero totalStars={totalStars} arcadePower={arcadePower} nextUp={nextUp} onStart={el => start(nextUp.id, el)} />

      <section className="section play-sec-tight">
        <div className="wrap play-chat-wrap">
          <Chat title="Welcome to the arcade" lines={[
            { who: 'bolt', text: 'Welcome to MY arcade! I am fast. Super fast. Sometimes a bit TOO fast.', mood: 'happy' },
            { who: 'brainy', text: 'And sometimes wrong! That is why I am the boss here.', mood: 'think' },
            { who: 'ollie', text: 'Every game trains one brain power. Win 2 stars and your Brain Battery charges up.', mood: 'happy' },
          ]} />
        </div>
      </section>

      <section className="section play-sec-tight" aria-labelledby="play-games-h">
        <div className="wrap">
          <div className="play-sec-head">
            <span className="chip">🕹️ Pick a game</span>
            <h2 id="play-games-h">{COUNT_CAP} games. {COUNT_CAP} <span className="squig">brain powers</span>.</h2>
          </div>
          <div className="play-cards">
            {GAMES.map((g, k) => {
              const b = bests[g.id]
              const done = earned('play:' + g.id)
              return (
                <Reveal key={g.id} delay={k * 0.06}>
                  <button className={`play-card sticker tap ${g.color} ${k % 2 ? 'tilt-r' : 'tilt-l'}`} onClick={e => start(g.id, e.currentTarget)}
                    aria-label={`Game ${g.n}: ${g.title}. ${g.goal} ${b ? `Best: ${b.stars} stars.` : 'Not played yet.'}`}>
                    <span className="play-card-top">
                      <span className="play-card-n">GAME {g.n}</span>
                      <span className={`play-card-charge ${done ? 'done' : ''}`}>{done ? '⚡ Charged' : `⚡ +${g.charge}`}</span>
                    </span>
                    <span className="play-card-screen" style={{ ['--glow' as string]: g.screen }} aria-hidden>{g.art}</span>
                    <span className="play-card-title">{g.title}</span>
                    <span className="play-card-goal">{g.goal}</span>
                    <span className="play-card-foot">
                      <span className="chip">{g.skill}</span>
                      {b ? <Stars n={b.stars} size={26} animate={false} /> : <span className="play-card-new">NEW!</span>}
                    </span>
                    <span className="play-card-play" aria-hidden>▶ PLAY</span>
                  </button>
                </Reveal>
              )
            })}
            <Reveal delay={0.3}>
              <div className="play-card play-card-tip sticker bg-paper">
                <Ollie size={86} mood="happy" />
                <p><b>Ollie’s tip:</b> Losing is OK! Every game teaches you something. Play again as many times as you like.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Scoreboard bests={bests} totalStars={totalStars} arcadePower={arcadePower} onPlay={start}
        onReset={() => { clearBests(GAMES.map(g => g.id)); setBests(loadAll()) }} earned={earned} />

      <section className="section play-sec-tight">
        <div className="wrap play-chat-wrap">
          <Chat title="Before you go" lines={[
            { who: 'brainy', text: 'So I check facts, guard my secrets, spot glitches, know a bot, spot unfair data, ask clear questions, look for sources and keep my brain the boss.', mood: 'happy' },
            { who: 'bolt', text: 'And I am still a great helper! Just not the boss.', mood: 'oops' },
            { who: 'ollie', text: 'Exactly. Your brain is the boss. AI is the helper. Hoo!', mood: 'happy' },
          ]} />
        </div>
      </section>

      <NextLevel to="/pledge" label="Get your Think First badge" color="bg-mint" />

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {game && (
            <GameModal key={game.id} game={game} onClose={close}>
              <game.Comp key={run} skipIntro={run > 0} charge={game.charge}
                onResult={result(game)} onReplay={() => setRun(r => r + 1)} onExit={close} />
            </GameModal>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}

/* ---------- Hero: an arcade cabinet ---------- */
function Hero({ totalStars, arcadePower, nextUp, onStart }: { totalStars: number; arcadePower: number; nextUp: Game; onStart: (el: HTMLElement) => void }) {
  const still = useReducedMotion()
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => setSlide(s => (s + 1) % GAMES.length), 2400)
    return () => window.clearInterval(t)
  }, [])
  const g = GAMES[slide]
  return (
    <header className="play-hero">
      <div className="wrap play-hero-grid">
        <div className="play-hero-copy">
          <span className="chip">🎮 Bonus level · The Arcade</span>
          <h1>The Think First <span className="play-h1-pop">Arcade</span></h1>
          <p className="lead">{COUNT_CAP} quick games. Each one trains a brain power. Win 2 stars to charge your Brain Battery!</p>
          <div className="play-hero-stats">
            <div className="play-stat sticker bg-sun"><span className="big-num">{totalStars}</span><span>of {MAX_STARS} stars</span></div>
            <div className="play-stat sticker bg-mint"><span className="big-num">{arcadePower}</span><span>of {TOTAL_CHARGE} brain power</span></div>
          </div>
        </div>

        <div className="play-cab" aria-label="Arcade machine">
          <div className="play-cab-marquee">
            <span className="play-bulbs" aria-hidden />
            <span className="play-cab-name">THINK FIRST</span>
            <span className="play-bulbs b2" aria-hidden />
          </div>
          <div className="play-cab-screen">
            <div className="play-scan" aria-hidden />
            <motion.div className="play-cab-bolt" animate={still ? {} : { y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
              <Bolt size={92} mood={slide % 2 ? 'wow' : 'happy'} />
            </motion.div>
            <AnimatePresence mode="wait">
              <motion.div key={slide} className="play-cab-title" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                GAME {g.n}<br /><b style={{ color: g.screen }}>{g.title.toUpperCase()}</b>
              </motion.div>
            </AnimatePresence>
            <div className="play-press" aria-hidden>PRESS START</div>
          </div>
          <div className="play-cab-panel">
            <span className="play-stick" aria-hidden><span /></span>
            <button className="play-start" onClick={e => onStart(e.currentTarget)} aria-label={`Start: play ${nextUp.title}`}>
              START
            </button>
            <span className="play-mini-btns" aria-hidden><span className="b1" /><span className="b2" /></span>
          </div>
          <div className="play-cab-base">
            <span className="play-coin" aria-hidden><span /></span>
            <span>INSERT ONE THOUGHT</span>
          </div>
        </div>
      </div>
    </header>
  )
}

/* ---------- Scoreboard + sticker collection ---------- */
function Scoreboard({ bests, totalStars, arcadePower, onPlay, onReset, earned }: {
  bests: Record<string, Best | null>; totalStars: number; arcadePower: number
  onPlay: (id: string, el?: HTMLElement | null) => void; onReset: () => void; earned: (id: string) => boolean
}) {
  const [confirm, setConfirm] = useState(false)
  return (
    <section className="section play-sec-tight" aria-labelledby="play-hs-h">
      <div className="wrap play-board-grid">
        <div className="play-board">
          <div className="play-board-head">
            <h2 id="play-hs-h">HIGH SCORES</h2>
            <span className="play-board-total">★ {totalStars}/{MAX_STARS}</span>
          </div>
          <ol className="play-board-list">
            {GAMES.map(g => {
              const b = bests[g.id]
              return (
                <li key={g.id}>
                  <span className="play-board-n">{g.n}</span>
                  <span className="play-board-name">{g.title}</span>
                  <span className="play-board-score">{b ? `${b.best}/${b.max}` : '--'}</span>
                  <span className="play-board-stars" aria-label={`${b?.stars ?? 0} stars`}>{'★'.repeat(b?.stars ?? 0)}<i>{'★'.repeat(3 - (b?.stars ?? 0))}</i></span>
                  <button className="play-board-go" onClick={e => onPlay(g.id, e.currentTarget)} aria-label={`Play ${g.title}`}>▶</button>
                </li>
              )
            })}
          </ol>
          <div className="play-board-foot">
            <span>⚡ Arcade brain power: {arcadePower}/{TOTAL_CHARGE}</span>
            {confirm ? (
              <span className="play-board-confirm">
                Clear scores?
                <button onClick={() => { onReset(); setConfirm(false) }}>Yes</button>
                <button onClick={() => setConfirm(false)}>No</button>
              </span>
            ) : (
              <button onClick={() => setConfirm(true)}>Reset scores</button>
            )}
          </div>
          <p className="play-board-note">Scores stay on this device only. Your brain power stays even if you reset.</p>
        </div>

        <div className="play-badges sticker bg-paper">
          <span className="chip">🏅 Brain power stickers</span>
          <h3>Collect all {COUNT_WORD}</h3>
          <div className="play-badge-grid">
            {GAMES.map((g, k) => {
              const got = earned('play:' + g.id)
              return (
                <motion.div key={g.id} className={`play-badge ${got ? g.color + ' got' : 'locked'}`}
                  style={{ rotate: (k % 2 ? 4 : -4) }} whileHover={got ? { scale: 1.08, rotate: 0 } : {}}>
                  <span className="play-badge-ico" aria-hidden>{got ? g.badgeIcon : '🔒'}</span>
                  <b>{g.badge}</b>
                  <small>{got ? 'Unlocked!' : '2 stars to unlock'}</small>
                </motion.div>
              )
            })}
            <div className="play-badge-brainy" aria-hidden><Brainy size={92} mood={arcadePower >= TOTAL_CHARGE ? 'wow' : 'think'} /></div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Sticker modal with a CRT power-on ---------- */
function GameModal({ game, onClose, children }: { game: Game; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return }
      if (e.key !== 'Tab' || !panel.current) return
      const f = Array.from(panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey) }
  }, [onClose])

  return (
    <motion.div className="play-modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <motion.div ref={panel} className="play-modal-panel" role="dialog" aria-modal="true" aria-labelledby="play-modal-title"
        initial={still ? { opacity: 0 } : { scaleY: 0.02, scaleX: 0.7, opacity: 0, filter: 'brightness(3)' }}
        animate={{ scaleY: 1, scaleX: 1, opacity: 1, filter: 'brightness(1)' }}
        exit={still ? { opacity: 0 } : { scaleY: 0.02, opacity: 0 }}
        transition={{ duration: still ? 0.15 : 0.38, ease: [0.2, 0.9, 0.3, 1] }}>
        <div className={`play-modal-bar ${game.color}`}>
          <span className="play-modal-n">GAME {game.n}</span>
          <h2 id="play-modal-title" className="play-modal-title">{game.title}</h2>
          <button className="play-modal-x" onClick={onClose} aria-label="Close game and go back to the arcade">✕</button>
        </div>
        {/* Games use drag/layout. framer-motion 11 never unregisters those from AnimatePresence
            after they unmount, which would freeze the modal's exit. A null context isolates them. */}
        <PresenceContext.Provider value={null}>
          <div className="play-modal-body">{children}</div>
        </PresenceContext.Provider>
      </motion.div>
    </motion.div>
  )
}
