import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { NextLevel, Reveal, useBrain, type Mood } from '../core'
import { Chat } from '../characters'
import { Flask, LabBolt, OllieBoss, StationHead } from '../lab/LabArt'
import TrainBolt from '../lab/TrainBolt'
import TalkBolt from '../lab/TalkBolt'
import NextWord from '../lab/NextWord'
import StickerAlbum from '../lab/StickerAlbum'
import './Lab.css'

/* =========================================================
   BOLT'S LAB (#/lab): put on your goggles and look INSIDE an AI.
   Based on the strategies report: "teach how AI works before rules"
   (human classifier game, autocomplete experiments) and "explore bias
   through investigation". Key terms: bias, hallucination, sycophancy.
   Brain battery budget on this page: 12
     lab:bias 4 · lab:check 4 · lab:xray 3 · lab:album 1
   ========================================================= */

const STATIONS = [
  { id: 'lab-train', n: '1', emoji: '🍎', label: 'Train Bolt', brain: 'lab:bias', color: 'bg-mint' },
  { id: 'lab-talk', n: '2', emoji: '💬', label: 'Talk to Bolt', brain: 'lab:check', color: 'bg-sky' },
  { id: 'lab-xray', n: '3', emoji: '🔬', label: 'X-ray Bolt', brain: 'lab:xray', color: 'bg-pink' },
  { id: 'lab-album', n: '4', emoji: '⭐', label: 'Sticker album', brain: 'lab:album', color: 'bg-sun' },
]

const POTIONS: { name: string; color: string; kind: 'cone' | 'round' | 'tube'; say: string; mood: Mood }[] = [
  { name: 'Data', color: 'var(--sky)', kind: 'cone', say: 'This flask is DATA: lots and lots of examples. I learn everything from it!', mood: 'happy' },
  { name: 'Patterns', color: 'var(--pink)', kind: 'round', say: 'PATTERNS! I look for things that happen again and again. That is my superpower.', mood: 'wow' },
  { name: 'Guesses', color: 'var(--sun)', kind: 'tube', say: 'GUESSES. I do not KNOW things. I guess what is most likely. Sometimes I guess wrong!', mood: 'think' },
  { name: 'Oops', color: 'var(--coral)', kind: 'cone', say: 'Uh oh, the OOPS flask! If my examples are unfair, my answers can be unfair too.', mood: 'oops' },
]

const go = (id: string, reduce: boolean) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })

function Hero() {
  const { earned } = useBrain()
  const reduce = !!useReducedMotion()
  const [say, setSay] = useState<{ text: string; mood: Mood }>({ text: 'Goggles on! Today you get to look INSIDE me.', mood: 'happy' })
  const [fizz, setFizz] = useState<number | null>(null)
  const mix = (i: number) => {
    setFizz(i)
    setSay({ text: POTIONS[i].say, mood: POTIONS[i].mood })
    window.setTimeout(() => setFizz(f => (f === i ? null : f)), 900)
  }
  return (
    <header className="lab-hero">
      <div className="wrap lab-hero-grid">
        <div className="lab-hero-copy">
          <span className="chip bg-sun">🧪 Hands-on lab</span>
          <h1>Bolt's <span className="lab-h1-pop">Lab</span></h1>
          <p className="lead">Look <b>inside</b> an AI. Teach it, test it, and catch its tricks. Your brain is the boss here!</p>
          <nav className="lab-stations" aria-label="Lab experiments">
            {STATIONS.map(s => (
              <button key={s.id} type="button" className={`lab-station ${s.color}`} onClick={() => go(s.id, reduce)}>
                <span className="lab-station-n" aria-hidden>{s.n}</span>
                <span aria-hidden>{s.emoji}</span> {s.label}
                {earned(s.brain) && <span className="lab-station-done" aria-label="done">✓</span>}
              </button>
            ))}
          </nav>
        </div>
        <div className="lab-hero-scene">
          <div className="lab-sign" aria-hidden><span>THINKING ZONE</span></div>
          <div className="bubble lab-hero-say" aria-live="polite">{say.text}</div>
          <div className="lab-hero-cast">
            <LabBolt size={180} mood={say.mood} />
            <OllieBoss size={104} mood={fizz === 3 ? 'oops' : 'think'} />
          </div>
        </div>
      </div>
      <div className="lab-benchtop">
        <div className="wrap lab-potions" role="group" aria-label="Tap a flask to mix a potion">
          {POTIONS.map((p, i) => (
            <motion.button key={p.name} type="button" className={`lab-potion ${fizz === i ? 'fizz' : ''}`} onClick={() => mix(i)}
              whileTap={reduce ? undefined : { scale: .9, rotate: -8 }} aria-label={`Mix the ${p.name} potion`}>
              <Flask color={p.color} kind={p.kind} size={64} bubbles={fizz === i ? 7 : 3} />
              <span className="lab-potion-name">{p.name}</span>
            </motion.button>
          ))}
          <span className="lab-bench-hint" aria-hidden>👆 tap a flask</span>
        </div>
      </div>
    </header>
  )
}

export default function Lab() {
  return (
    <div className="lab">
      <Hero />

      <section className="section lab-intro">
        <div className="wrap lab-narrow">
          <Reveal>
            <Chat title="Lab safety talk" lines={[
              { who: 'ollie', text: 'Welcome to the lab! I am Ollie, the lab boss. Rule one: we test everything.', mood: 'happy' },
              { who: 'bolt', text: 'And I am Bolt! I am a machine that learns patterns from examples.', mood: 'happy' },
              { who: 'brainy', text: 'So you do not really KNOW things?', mood: 'think' },
              { who: 'bolt', text: 'Nope! I spot patterns and make guesses. Even when I sound super sure.', mood: 'oops' },
              { who: 'ollie', text: 'That is why we look inside. When you know how it works, you know when to check it.', mood: 'think' },
              { who: 'brainy', text: 'Goggles on. My brain is the boss!', mood: 'wow' },
            ]} />
          </Reveal>
        </div>
      </section>

      <section id="lab-train" className="section lab-station-sec lab-tiles-mint">
        <div className="wrap">
          <StationHead n="1" title={<>Train Bolt: <span className="hl">fruit or not?</span></>} color="bg-mint">
            Bolt learns only from YOUR examples. Sort the cards, then give Bolt a test. Watch what happens!
          </StationHead>
          <TrainBolt />
        </div>
      </section>

      <section id="lab-talk" className="section lab-station-sec">
        <div className="wrap">
          <StationHead n="2" title={<>Talk to Bolt: <span className="hl">spot the tricks</span></>} color="bg-sky">
            Ask Bolt questions. Some answers are wrong, but Bolt still sounds sure! Check with Ollie and fill your notebook.
          </StationHead>
          <TalkBolt />
          <div className="lab-words grid g3">
            {[
              { t: 'Hallucination', e: '🌀', d: 'When AI says something false, but sounds totally sure.', c: 'bg-sky' },
              { t: 'Sycophancy', e: '🦜', d: 'When AI just agrees with you to make you happy, even if you are wrong.', c: 'bg-coral' },
              { t: 'Privacy', e: '🔒', d: 'Keeping names, addresses, schools and passwords out of chatbots.', c: 'bg-pink' },
            ].map(w => (
              <Reveal key={w.t}>
                <div className={`sticker lab-word ${w.c}`}>
                  <span className="lab-word-e" aria-hidden>{w.e}</span>
                  <h3>{w.t}</h3>
                  <p>{w.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="lab-xray" className="section lab-station-sec lab-tiles-pink">
        <div className="wrap">
          <div className="lab-narrow" style={{ marginBottom: 40 }}>
            <Reveal>
              <Chat title="Bolt's big secret" lines={[
                { who: 'bolt', text: 'Psst. Want to know my biggest secret?', mood: 'think' },
                { who: 'brainy', text: 'Yes please!', mood: 'wow' },
                { who: 'bolt', text: 'When I chat, I do not look up the truth. I just guess the word that usually comes next.', mood: 'happy' },
                { who: 'ollie', text: 'That is how Bolt can sound sure and still be wrong. Let us X-ray its head!', mood: 'think' },
              ]} />
            </Reveal>
          </div>
          <StationHead n="3" title={<>X-ray: the <span className="hl">next-word machine</span></>} color="bg-pink">
            Pick a sentence start. Guess Bolt's top word first, then see its guesses. Build a sentence one word at a time.
          </StationHead>
          <NextWord />
        </div>
      </section>

      <section id="lab-album" className="section lab-station-sec">
        <div className="wrap">
          <StationHead n="4" title={<>Your <span className="hl">sticker album</span></>} color="bg-sun">
            Every time your brain thinks first, checks or protects, you earn a sticker. Here they all are!
          </StationHead>
          <StickerAlbum />
        </div>
      </section>

      <section className="section lab-outro">
        <div className="wrap lab-narrow">
          <Reveal>
            <Chat title="Lab report" lines={[
              { who: 'brainy', text: 'Lab report! Bolt learns from examples, so unfair examples make unfair rules.', mood: 'happy' },
              { who: 'ollie', text: 'Bolt guesses the next word. So it can sound sure and still be wrong. Check it!', mood: 'think' },
              { who: 'bolt', text: 'And I am a tool, not a friend. For big feelings, talk to a real person.', mood: 'happy' },
              { who: 'brainy', text: 'My brain is the boss. Bolt is the helper!', mood: 'wow' },
            ]} />
          </Reveal>
        </div>
      </section>

      <NextLevel to="/story" label="Next: Story Mode" color="bg-pink" />
    </div>
  )
}
