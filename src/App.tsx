import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react'
import { OfflineReady } from './pwa'
import { MotionConfig, motion } from 'framer-motion'
import { BrainHUD, BrainProvider, useRoute } from './core'
import Home from './pages/Home'
const Meet = lazy(() => import('./pages/Meet'))
const Wrong = lazy(() => import('./pages/Wrong'))
const Wise = lazy(() => import('./pages/Wise'))
const Play = lazy(() => import('./pages/Play'))
const Pledge = lazy(() => import('./pages/Pledge'))
const Grownups = lazy(() => import('./pages/Grownups'))
const Sources = lazy(() => import('./pages/Sources'))
const Lab = lazy(() => import('./pages/Lab'))
const Story = lazy(() => import('./pages/Story'))
const Quiz = lazy(() => import('./pages/Quiz'))
const Workshop = lazy(() => import('./pages/Workshop'))
const Printables = lazy(() => import('./pages/Printables'))
const Make = lazy(() => import('./pages/Make'))

export const NAV = [
  { to: '/', label: 'Home', emoji: '🏠' },
  { to: '/meet', label: 'Meet AI', emoji: '🤖' },
  { to: '/wrong', label: 'Oops AI', emoji: '⚠️' },
  { to: '/wise', label: 'Be Wise', emoji: '🧠' },
  { to: '/play', label: 'Play', emoji: '🎮' },
  { to: '/lab', label: 'Lab', emoji: '🧪' },
  { to: '/story', label: 'Story', emoji: '📖' },
  { to: '/make', label: 'Make', emoji: '🛠️' },
  { to: '/pledge', label: 'Badge', emoji: '🏅' },
  { to: '/grownups', label: 'Grown-ups', emoji: '👪' },
]

const PAGES: Record<string, ComponentType> = {
  '/': Home, '/meet': Meet, '/wrong': Wrong, '/wise': Wise, '/play': Play,
  '/pledge': Pledge, '/grownups': Grownups, '/sources': Sources, '/lab': Lab, '/story': Story, '/quiz': Quiz,
  '/workshop': Workshop, '/printables': Printables, '/make': Make,
}

function TopBar({ route }: { route: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); document.querySelector<HTMLButtonElement>('.menu-btn')?.focus() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <header className={`topbar ${open ? 'menu-open' : ''}`}>
      <div className="wrap" style={{ position: 'relative' }}>
        <a href="#/" className="logo" onClick={() => setOpen(false)}>
          <span className="logo-badge" aria-hidden>
            <svg width="24" height="24" viewBox="0 0 64 64"><rect x="10" y="16" width="44" height="34" rx="12" fill="#4cc9f0" stroke="#1d1b3a" strokeWidth="5" /><circle cx="25" cy="33" r="4.5" fill="#1d1b3a" /><circle cx="39" cy="33" r="4.5" fill="#1d1b3a" /><path d="M32 16V6" stroke="#1d1b3a" strokeWidth="5" strokeLinecap="round" /></svg>
          </span>
          Think First
        </a>
        <button className="btn ghost menu-btn" style={{ minHeight: 44, padding: '8px 16px' }} aria-expanded={open} aria-controls="nav" onClick={() => setOpen(o => !o)}>
          {open ? 'Close ✕' : 'Menu ☰'}
        </button>
        <nav id="nav" className={`nav ${open ? 'open' : ''}`} aria-label="Main">
          {NAV.map(n => (
            <a key={n.to} href={'#' + n.to} className={route === n.to ? 'on' : ''} aria-current={route === n.to ? 'page' : undefined} onClick={() => setOpen(false)}>
              <span aria-hidden>{n.emoji}</span> {n.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap grid g3" style={{ alignItems: 'start' }}>
        <div>
          <h2 className="h3-size" style={{ color: 'var(--sun)' }}>Think First</h2>
          <p>Your brain is the boss. AI is the helper.</p>
        </div>
        <div>
          <p style={{ fontWeight: 800, marginBottom: 6 }}>A Project PENTA awareness campaign</p>
          <p style={{ opacity: .85 }}>Chapter 4 · T · Technology Ethics: Teaching Ethics of AI to Underprivileged Children. Made by the Millennium Fellows of IIT Delhi Abu Dhabi, 2026.</p>
        </div>
        <div>
          <p><a href="#/grownups">For parents and teachers</a></p>
          <p><a href="#/sources">Where our facts come from</a></p>
          <p><a href="#/workshop">Run a class workshop</a> · <a href="#/printables">Print and play</a></p>
          <p style={{ opacity: .75, fontSize: '.9rem' }}>If something online ever scares or upsets you, talk to a grown-up you trust.</p>
          <p><OfflineReady /></p>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const route = useRoute()
  const Page = PAGES[route] ?? Home
  return (
    <MotionConfig reducedMotion="user">
    <BrainProvider>
      <a href="#main" className="btn" style={{ position: 'absolute', left: -9999, top: 12, zIndex: 100 }}
        onClick={e => { e.preventDefault(); const m = document.getElementById('main'); m?.focus({ preventScroll: true }); m?.scrollIntoView() }}
        onFocus={e => (e.currentTarget.style.left = '16px')} onBlur={e => (e.currentTarget.style.left = '-9999px')}>Skip to content</a>
      <TopBar route={route} />
      {/* no exit animation: AnimatePresence mode="wait" can freeze after drag/layout elements unmount */}
      <motion.main id="main" tabIndex={-1} style={{ outline: 'none' }} key={route} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .28 }}>
        <Suspense fallback={<div className="wrap section center"><p className="lead">Loading...</p></div>}>
          <Page />
        </Suspense>
      </motion.main>
      <Footer />
      <BrainHUD />
    </BrainProvider>
    </MotionConfig>
  )
}
