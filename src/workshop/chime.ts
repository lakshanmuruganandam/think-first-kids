/* A quiet classroom bell for the workshop timer. Separate from src/sfx.ts on purpose:
   the facilitator decides with the timer's own switch, not the site's sound setting. */
let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch { return null }
}

/** call from a click so browsers allow sound later, when the timer ends */
export function primeAudio() { audio() }

function bell(c: AudioContext, out: GainNode, f: number, at: number) {
  const o = c.createOscillator()
  const o2 = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'; o2.type = 'sine'
  o.frequency.value = f; o2.frequency.value = f * 2.01
  const g2 = c.createGain(); g2.gain.value = .25
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(1, at + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, at + 1.6)
  o.connect(g); o2.connect(g2).connect(g); g.connect(out)
  o.start(at); o2.start(at)
  o.stop(at + 1.7); o2.stop(at + 1.7)
}

/** three soft rising bells, played twice. Quiet on purpose. */
export function chime() {
  const c = audio()
  if (!c) return
  try {
    const out = c.createGain()
    out.gain.value = 0.07
    out.connect(c.destination)
    const t = c.currentTime + 0.05
    ;[0, 1.9].forEach(rep => [659.25, 783.99, 1046.5].forEach((f, i) => bell(c, out, f, t + rep + i * 0.32)))
  } catch { /* sound is optional */ }
}
