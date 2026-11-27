/* The printable A4 sheets. Each one is exactly one portrait A4 page (210 x 297 mm),
   black and white, outline art only. They render the same on screen (scaled preview)
   and on paper. */
import { Fragment, type ReactNode } from 'react'
import type { Who } from '../characters'
import { BINGO, HOMEWORK, MOVES, SITUATIONS, SORT_ITEMS, WORDS, type Move } from './data'
import { makeBingo, makeWordSearch } from './gen'
import { Bubble, CastLine, Doodle, LogoMark, MoveIcon, Scissors } from './art'

function Sheet({ n, title, sub, children, name = true, cls = '' }: { n: number; title: ReactNode; sub?: ReactNode; children: ReactNode; name?: boolean; cls?: string }) {
  return (
    <div className={`pr-sheet ${cls}`}>
      <header className="pr-sh-head">
        <span className="pr-sh-logo"><LogoMark /> Think First</span>
        {name && <span className="pr-sh-name">Name <i /></span>}
      </header>
      <h2 className="pr-sh-title">{title}</h2>
      {sub && <p className="pr-sh-sub">{sub}</p>}
      <div className="pr-sh-body">{children}</div>
      <footer className="pr-sh-foot"><span>Think First: Print and Play, sheet {n}</span><b>My brain is the boss. AI is the helper.</b></footer>
    </div>
  )
}

function CutHint({ children }: { children: ReactNode }) {
  return <p className="pr-cut"><Scissors /> {children}</p>
}

/* ---------- 1. Colouring page ---------- */
function Colouring() {
  return (
    <Sheet n={1} cls="pr-s-colour" title={<span className="pr-outline">Colour the crew!</span>} sub="Colour Bolt, Brainy and Ollie. Then draw yourself in the big box.">
      <div className="pr-colour-cast">
        <figure><CastLine who="bolt" mood="happy" size={200} /><figcaption>Bolt, the AI helper</figcaption></figure>
        <figure className="pr-colour-mid"><CastLine who="brainy" mood="happy" crown size={200} /><figcaption>Brainy, your brain, the boss</figcaption></figure>
        <figure><CastLine who="ollie" mood="happy" size={200} /><figcaption>Ollie, the fact-checking owl</figcaption></figure>
      </div>
      <p className="pr-outline pr-colour-slogan">My brain is the boss.<br />AI is the helper.</p>
      <div className="pr-colour-draw"><span>Me, a Think First hero!</span></div>
      <div className="pr-doodles" aria-hidden>
        <span style={{ left: '0mm', top: '82mm' }}><Doodle kind="star" size={44} rot={-12} /></span>
        <span style={{ right: '0mm', top: '82mm' }}><Doodle kind="bolt" size={40} rot={14} /></span>
        <span style={{ left: '4mm', top: '114mm' }}><Doodle kind="heart" size={40} rot={-8} /></span>
        <span style={{ right: '4mm', top: '114mm' }}><Doodle kind="spark" size={42} /></span>
        <span style={{ left: '6mm', bottom: '6mm' }}><Doodle kind="cloud" size={42} /></span>
        <span style={{ right: '6mm', bottom: '6mm' }}><Doodle kind="star" size={30} rot={20} /></span>
      </div>
    </Sheet>
  )
}

/* ---------- 2. Card game: the 18 cards ---------- */
function Cards() {
  return (
    <Sheet n={2} cls="pr-s-cards" name={false} title="Think First cards" sub={<>18 cards for 3 to 5 players. Rules and answers are on sheet 3.</>}>
      <CutHint>Cut along the dashed lines.</CutHint>
      <div className="pr-cards">
        {SITUATIONS.map((s, i) => (
          <div key={i} className="pr-card">
            <div className="pr-card-top"><span className="pr-card-n">{i + 1}</span><CastLine who={s.who} size={44} mood={s.who === 'bolt' ? 'happy' : 'think'} className="pr-card-face" /></div>
            <p>{s.text}</p>
            <small>Ask? Check? Compare? Tell?</small>
          </div>
        ))}
      </div>
    </Sheet>
  )
}

/* ---------- 3. Card game: rules + answer key ---------- */
const MOVE_ORDER: Move[] = ['ask', 'check', 'compare', 'tell']
function Rules() {
  return (
    <Sheet n={3} cls="pr-s-rules" name={false} title="How to play Think First cards" sub="For 3 to 5 players. You need the 18 cards from sheet 2 and a pencil to keep score.">
      <ol className="pr-steps">
        <li>Mix up the cards. Put them face down in a pile.</li>
        <li>The youngest player is the <b>reader</b>. Turn over the top card and read it out loud.</li>
        <li>Everyone thinks quietly. Then say together: <b>"3, 2, 1, Think First!"</b></li>
        <li>Everyone shows a move at the same time: a move card, or fingers.</li>
        <li>The reader checks the answer key. Matching players score 1 point. A different move also scores if you can explain why it helps!</li>
        <li>The next player is the reader. When the pile is gone, the top scorer is the <b>Brain Boss</b>.</li>
      </ol>
      <CutHint>Each player can cut out a set of move cards. No scissors? Show your fingers.</CutHint>
      <div className="pr-moves">
        {MOVE_ORDER.map(m => (
          <div key={m} className="pr-move">
            <MoveIcon move={m} />
            <b>{MOVES[m].name}</b>
            <span className="pr-fingers">{MOVES[m].fingers} {MOVES[m].fingers === 1 ? 'finger' : 'fingers'}</span>
            <small>{MOVES[m].say}</small>
          </div>
        ))}
      </div>
      <div className="pr-key">
        <h3>Answer key <small>(for the reader)</small></h3>
        <ol>
          {SITUATIONS.map((s, i) => <li key={i}><b>{MOVES[s.move].name}.</b> {s.why}</li>)}
        </ol>
      </div>
    </Sheet>
  )
}

/* ---------- 4. Bolt's homework ---------- */
function Homework() {
  const wrong = HOMEWORK.filter(h => !h.ok)
  return (
    <Sheet n={4} cls="pr-s-hw" title="Spot the 6 mistakes in Bolt's homework" sub="Bolt is fast, but not always right. Circle every mistake. Write the right answer next to it.">
      <div className="pr-hw-top">
        <CastLine who="bolt" mood="happy" size={120} className="pr-hw-bolt" />
        <div className="pr-sbub">"Done in one second! Every answer is right. Trust me!"</div>
      </div>
      <div className="pr-hw-page">
        <div className="pr-hw-row pr-hw-headrow"><span>#</span><span>Question</span><span>Bolt's answer</span><span>Right answer (if Bolt is wrong)</span></div>
        {HOMEWORK.map((h, i) => (
          <div key={i} className="pr-hw-row">
            <span>{i + 1}</span><span>{h.q}</span><span className="pr-hand">{h.a} <em>✓</em></span><span className="pr-blank" />
          </div>
        ))}
      </div>
      <div className="pr-hw-check">
        <b>Pick one mistake. How could you check it?</b>
        <span><i className="pr-box" /> a book</span><span><i className="pr-box" /> a teacher</span><span><i className="pr-box" /> ask at home</span><span><i className="pr-box" /> my own idea: <i className="pr-short" /></span>
      </div>
      <div className="pr-fold">
        <p className="pr-fold-line">Fold back along this line before you start. No peeking!</p>
        <div className="pr-upside">
          <b>Answers:</b> {wrong.map((h) => <span key={h.q}>Number {HOMEWORK.indexOf(h) + 1}: {h.fix} </span>)}
        </div>
      </div>
    </Sheet>
  )
}

/* ---------- 5. Share or secret ---------- */
function Sort() {
  return (
    <Sheet n={5} cls="pr-s-sort" title="Share or secret?" sub="Cut out the cards at the bottom. Is it OK to tell a chatbot? Stick each card in the right box.">
      <div className="pr-sort-cols">
        <div className="pr-sort-col"><div className="pr-sort-h"><CastLine who="bolt" mood="happy" size={56} /><b>OK to share</b></div></div>
        <div className="pr-sort-col"><div className="pr-sort-h"><CastLine who="brainy" mood="think" size={56} /><b>Keep it secret</b></div></div>
      </div>
      <CutHint>Cut out the 12 cards.</CutHint>
      <div className="pr-sort-cards">
        {SORT_ITEMS.map(s => <div key={s.text} className="pr-sort-card">{s.text}</div>)}
      </div>
      <p className="pr-upside pr-sort-key"><b>For grown-ups:</b> Share: {SORT_ITEMS.filter(s => s.share).map(s => s.text.toLowerCase()).join(', ')}. Secret: {SORT_ITEMS.filter(s => !s.share).map(s => s.text.toLowerCase()).join(', ')}.</p>
    </Sheet>
  )
}

/* ---------- 6. Word search ---------- */
const WS = makeWordSearch(WORDS, 13, 2026)
function WordSearch() {
  return (
    <Sheet n={6} cls="pr-s-ws" title="Think First word search" sub="Find all 14 words. They go across, down or slanting down. Never backwards!">
      <div className="pr-ws">
        <div className="pr-ws-grid" style={{ gridTemplateColumns: `repeat(${WS.size}, 1fr)` }}>
          {WS.grid.flatMap((row, y) => row.map((ch, x) => <span key={`${y}-${x}`}>{ch}</span>))}
        </div>
        <ul className="pr-ws-list">
          {WORDS.map(w => <li key={w}><i className="pr-box" /> {w}</li>)}
        </ul>
      </div>
      <div className="pr-ws-bonus">
        <div className="pr-ws-ollie"><CastLine who="ollie" mood="happy" size={92} /></div>
        <div>
          <b>Bonus: pick two words. Use each one in a sentence.</b>
          <span className="pr-wline" /><span className="pr-wline" />
        </div>
      </div>
      <div className="pr-ws-key">
        <div className="pr-ws-mini" style={{ gridTemplateColumns: `repeat(${WS.size}, 1fr)` }}>
          {WS.grid.flatMap((row, y) => row.map((ch, x) => <span key={`${y}-${x}`}>{WS.used[y][x] ? ch : ''}</span>))}
        </div>
        <small>Answer key</small>
      </div>
    </Sheet>
  )
}

/* ---------- 7. My AI rules poster ---------- */
const RULES: [string, string][] = [
  ['Before I ask AI, I think about', 'my own idea first'],
  ['I never tell a chatbot my', 'password, address or photo'],
  ['I check AI answers with', 'a book or a teacher'],
  ['If something feels wrong, I tell', 'a grown-up I trust'],
  ['My own rule:', ''],
  ['', ''],
]
function Poster() {
  return (
    <Sheet n={7} cls="pr-s-poster" name={false} title={<span className="pr-outline pr-poster-title">My AI Rules</span>}>
      <div className="pr-poster">
        <div className="pr-poster-hero"><CastLine who="brainy" mood="happy" crown size={170} /><p className="pr-sbub">I am the boss. Here are my rules!</p></div>
        <ol className="pr-poster-rules">
          {RULES.map(([lead, eg], i) => (
            lead ? <li key={i}><span className="pr-poster-n">{i + 1}</span><div><b>{lead}</b><i className="pr-wline" />{eg && <small>For example: {eg}</small>}</div></li>
              : <li key={i} className="pr-poster-extra"><span /><div><i className="pr-wline" /></div></li>
          ))}
        </ol>
        <p className="pr-outline pr-poster-slogan">My brain is the boss. AI is the helper.</p>
        <div className="pr-poster-sign">
          <div><span className="pr-wline" />My name</div>
          <div><span className="pr-wline" />Date</div>
          <div className="pr-thumb"><span>My thumbprint</span></div>
        </div>
      </div>
    </Sheet>
  )
}

/* ---------- 8 + 9. Bingo cards ---------- */
const HEAD = ['T', 'H', 'I', 'N', 'K']
function BingoCard({ v }: { v: number }) {
  const cells = makeBingo(BINGO, v)
  return (
    <div className="pr-bingo">
      <div className="pr-bingo-top"><b>Think First Bingo</b><span>Card {v + 1}</span></div>
      <div className="pr-bingo-grid">
        {HEAD.map(h => <span key={h} className="pr-bingo-h">{h}</span>)}
        {cells.map((c, i) => c
          ? <span key={i} className={`pr-bingo-c ${c.w.length > 7 ? 'pr-long' : ''}`}>{c.w}</span>
          : <span key={i} className="pr-bingo-c pr-bingo-free"><LogoMark size={18} /><b>Think First</b><small>free</small></span>)}
      </div>
    </div>
  )
}
function BingoSet({ set }: { set: 0 | 1 }) {
  return (
    <Sheet n={8 + set} cls="pr-s-bingo" name={false} title={`Think First Bingo: cards ${set * 4 + 1} to ${set * 4 + 4}`}
      sub="Cut into 4 cards. The caller reads a clue from sheet 10. Find the word and cross it out. Five in a row? Shout: Think First!">
      <div className="pr-bingo-sheet">
        {[0, 1, 2, 3].map(i => <BingoCard key={i} v={set * 4 + i} />)}
      </div>
    </Sheet>
  )
}

/* ---------- 10. Bingo caller clues ---------- */
function Caller() {
  return (
    <Sheet n={10} cls="pr-s-caller" name={false} title="Bingo caller clues" sub="For the teacher or caller. Cut out the slips and mix them in a bowl. Read the clue, not the word! Tick each one you call.">
      <div className="pr-caller">
        {BINGO.map(b => (
          <div key={b.w} className="pr-slip"><i className="pr-box" /><div><b>{b.w}</b><span>{b.clue}</span></div></div>
        ))}
      </div>
      <p className="pr-caller-tip"><b>Winner check:</b> ask the winner to say what each word in their row means. Good explaining wins!</p>
    </Sheet>
  )
}

/* ---------- 11. Comic strip ---------- */
type Panel = { who: Who[]; moods?: ('happy' | 'think' | 'oops' | 'wow' | 'sad')[]; text?: string; hint?: string; cap: string; draw?: boolean }
const PANELS: Panel[] = [
  { who: ['bolt'], moods: ['happy'], text: 'Spiders are insects! I am super sure!', cap: '1. Bolt answers fast.' },
  { who: ['brainy'], moods: ['think'], hint: 'What does Brainy think?', cap: '2. Brainy thinks first.' },
  { who: ['ollie'], moods: ['think'], hint: 'What does Ollie ask?', cap: '3. Ollie asks a question.' },
  { who: [], cap: '4. Draw how they check.', draw: true },
  { who: ['bolt'], moods: ['oops'], hint: 'What does Bolt say now?', cap: '5. Bolt finds the mistake.' },
  { who: ['brainy', 'ollie'], moods: ['happy', 'happy'], hint: 'How does it end?', cap: '6. The end!' },
]
function Comic() {
  return (
    <Sheet n={11} cls="pr-s-comic" title="Finish the comic: Bolt gets it wrong" sub="Write in the empty speech bubbles. Draw the missing picture. Then colour it in!">
      <div className="pr-comic">
        {PANELS.map((p, i) => (
          <div key={i} className="pr-panel">
            {p.draw ? <div className="pr-panel-draw"><span>Book? Teacher? Draw it here!</span></div> : (
              <Fragment>
                <Bubble text={p.text} hint={p.hint} tail={i % 2 ? 'right' : 'left'} />
                <div className="pr-panel-cast">{p.who.map((w, j) => <CastLine key={w} who={w} mood={p.moods?.[j]} size={p.who.length > 1 ? 96 : 120} />)}</div>
              </Fragment>
            )}
            <span className="pr-panel-cap">{p.cap}</span>
          </div>
        ))}
      </div>
    </Sheet>
  )
}

/* ---------- registry ---------- */
export type SheetDef = { id: string; n: number; title: string; blurb: string; tags: string[]; color: string; who: Who; Comp: () => JSX.Element }
export const SHEETS: SheetDef[] = [
  { id: 'colour', n: 1, title: 'Colour the crew', blurb: 'Bolt, Brainy and Ollie as outlines, plus a box to draw yourself.', tags: ['Ages 5+', 'Crayons'], color: 'bg-pink', who: 'brainy', Comp: Colouring },
  { id: 'cards', n: 2, title: 'Think First cards', blurb: '18 cut-out situation cards. Ask, check, compare or tell?', tags: ['3 to 5 players', 'Scissors'], color: 'bg-sky', who: 'bolt', Comp: Cards },
  { id: 'rules', n: 3, title: 'Card game rules', blurb: 'How to play, move cards and the answer key for the reader.', tags: ['Goes with sheet 2'], color: 'bg-sky', who: 'ollie', Comp: Rules },
  { id: 'homework', n: 4, title: "Bolt's homework", blurb: 'Bolt is very sure. Bolt is also wrong 6 times. Circle them!', tags: ['Ages 8+', 'Pencil'], color: 'bg-coral', who: 'bolt', Comp: Homework },
  { id: 'sort', n: 5, title: 'Share or secret?', blurb: 'Cut, think and stick: what is OK to tell a chatbot?', tags: ['Scissors', 'Glue'], color: 'bg-mint', who: 'brainy', Comp: Sort },
  { id: 'words', n: 6, title: 'Word search', blurb: '14 Think First words hidden in a grid, with a mini answer key.', tags: ['Ages 7+', 'Pencil'], color: 'bg-sun', who: 'ollie', Comp: WordSearch },
  { id: 'poster', n: 7, title: 'My AI Rules poster', blurb: 'Fill in your own rules, sign it and stick it on the wall.', tags: ['Wall poster'], color: 'bg-lime', who: 'brainy', Comp: Poster },
  { id: 'bingo1', n: 8, title: 'Bingo cards 1 to 4', blurb: 'Four different 5 by 5 cards with a free Think First square.', tags: ['Whole class'], color: 'bg-grape', who: 'bolt', Comp: () => <BingoSet set={0} /> },
  { id: 'bingo2', n: 9, title: 'Bingo cards 5 to 8', blurb: 'Four more cards, all different, so no two friends match.', tags: ['Whole class'], color: 'bg-grape', who: 'brainy', Comp: () => <BingoSet set={1} /> },
  { id: 'caller', n: 10, title: 'Bingo caller clues', blurb: '30 clue slips for the teacher. Read the clue, not the word!', tags: ['For the caller'], color: 'bg-grape', who: 'ollie', Comp: Caller },
  { id: 'comic', n: 11, title: 'Finish the comic', blurb: 'Six panels. Bolt gets it wrong. You write what happens next.', tags: ['Ages 7+', 'Pencil'], color: 'bg-pink', who: 'ollie', Comp: Comic },
]
