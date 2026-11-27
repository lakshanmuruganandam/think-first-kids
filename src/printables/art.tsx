/* Small black and white line drawings for the printables (ink-saving: outlines only). */
import type { ReactNode } from 'react'
import { Bolt, type Mood } from '../core'
import { Brainy, Ollie, type Who } from '../characters'

const S = { fill: 'none', stroke: '#000', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

/** Wraps a cast SVG and turns it into a colouring outline (see .pr-line in Printables.css). */
export function Line({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`pr-line ${className}`}>{children}</span>
}

export function CastLine({ who, mood, size = 120, crown, className }: { who: Who; mood?: Mood; size?: number; crown?: boolean; className?: string }) {
  const art = who === 'bolt' ? <Bolt size={size} mood={mood ?? 'happy'} still decorative />
    : who === 'brainy' ? <Brainy size={size} mood={mood ?? 'happy'} crown={crown} still decorative />
    : <Ollie size={size} mood={mood ?? 'think'} still decorative />
  return <Line className={className}>{art}</Line>
}

export function Scissors({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="pr-scissors">
      <circle cx="6" cy="6" r="3" {...S} strokeWidth={1.8} />
      <circle cx="6" cy="18" r="3" {...S} strokeWidth={1.8} />
      <path d="M8.5 7.5L21 17M8.5 16.5L21 7" {...S} strokeWidth={1.8} />
    </svg>
  )
}

export function LogoMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect x="10" y="16" width="44" height="34" rx="12" fill="#fff" stroke="#000" strokeWidth="5" />
      <circle cx="25" cy="33" r="4.5" fill="#000" /><circle cx="39" cy="33" r="4.5" fill="#000" />
      <path d="M32 16V6" stroke="#000" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function MoveIcon({ move, size = 54 }: { move: 'ask' | 'check' | 'compare' | 'tell'; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden>
      {move === 'ask' && <>
        <path d="M10 12h40a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H26l-10 9v-9h-6a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" {...S} />
        <path d="M24 23a6 6 0 1 1 9 5c-2 1.2-3 2.4-3 5" {...S} /><circle cx="30" cy="38.5" r="1.6" fill="#000" />
      </>}
      {move === 'check' && <>
        <path d="M6 14q10-4 20 2v34q-10-6-20-2zM26 16q10-6 20-2v12" {...S} />
        <circle cx="42" cy="38" r="9" {...S} /><path d="M48.5 44.5L56 52" {...S} strokeWidth={4} />
      </>}
      {move === 'compare' && <>
        <path d="M30 8v42M18 52h24M12 16h36" {...S} />
        <path d="M12 16L5 32h14zM48 16l-7 16h14z" {...S} />
        <path d="M5 32a7 5 0 0 0 14 0M41 32a7 5 0 0 0 14 0" {...S} />
      </>}
      {move === 'tell' && <>
        <circle cx="20" cy="18" r="7" {...S} /><path d="M8 50V38a12 12 0 0 1 24 0v12" {...S} />
        <circle cx="42" cy="26" r="5" {...S} /><path d="M34 50v-8a8 8 0 0 1 16 0v8" {...S} />
        <path d="M44 6c3-3 8 0 5 4l-5 5-5-5c-3-4 2-7 5-4z" {...S} strokeWidth={2} />
      </>}
    </svg>
  )
}

/** Outline doodles to colour: star, heart, lightning, sparkle */
export function Doodle({ kind, size = 40, rot = 0 }: { kind: 'star' | 'heart' | 'bolt' | 'spark' | 'cloud'; size?: number; rot?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden style={{ transform: `rotate(${rot}deg)` }}>
      {kind === 'star' && <path d="M20 3l5 11 12 1.5-9 8 2.5 12L20 29.5 9.5 35.5 12 23.5l-9-8L15 14z" {...S} />}
      {kind === 'heart' && <path d="M20 35S4 25 4 14a8 8 0 0 1 16-2 8 8 0 0 1 16 2c0 11-16 21-16 21z" {...S} />}
      {kind === 'bolt' && <path d="M23 3L8 22h10l-3 15 17-21H21z" {...S} />}
      {kind === 'spark' && <path d="M20 3q2 15 17 17-15 2-17 17-2-15-17-17 15-2 17-17z" {...S} />}
      {kind === 'cloud' && <path d="M11 30a7 7 0 0 1 0-14 9 9 0 0 1 17-2 7 7 0 0 1 2 16z" {...S} />}
    </svg>
  )
}

/** An empty speech bubble for the comic. */
export function Bubble({ text, tail = 'left', hint }: { text?: string; tail?: 'left' | 'right'; hint?: string }) {
  return (
    <div className={`pr-cbub pr-cbub-${tail}`}>
      {text ? <b>{text}</b> : hint ? <span className="pr-hint">{hint}</span> : null}
    </div>
  )
}
