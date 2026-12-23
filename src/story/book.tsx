// Storyland, first half: reading a picture book, telling it again, choosing answers and building sentences.
import { useState } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { Carry, Pic } from '../market/Parts';
import { NOT_THAT } from '../school/content';
import { useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import { BUILD, RETELL, RETOLD, openSay } from './content';
import type { StoryStep } from './content';
import { ReadAlong, Scene } from './Scene';
import type { Story } from './stories';

export type Props<K extends StoryStep['kind']> = StepActions & { step: Extract<StoryStep, { kind: K }> };

/** A picture book. Some pages wait until the child taps the glowing thing. */
export function Pages({ story, done, voice, onEnd }: { story: Story; done: boolean; voice: StepActions['voice']; onEnd: () => void }) {
  const [at, setAt] = useState(0);
  const [tapped, setTapped] = useState<number[]>([]);
  const page = story.pages[at];
  const after = tapped.includes(at);
  const waiting = Boolean(page.tap) && !after;
  const text = page.tap && after ? page.tap.then : page.text;
  const last = at + 1 === story.pages.length;

  function open(next: number) {
    setAt(next);
    const { tap, text: words } = story.pages[next];
    if (tap && tapped.includes(next)) voice(tap.then);
    else voice(words, ...(tap ? [tap.say] : []));
  }
  function tap() {
    chime();
    setTapped([...tapped, at]);
    voice(page.tap!.then);
  }

  return (
    <div className="room-board t-book">
      <Scene key={at} of={page} after={after} glow={page.tap?.thing} onTap={waiting ? tap : undefined} label={page.tap?.say} />
      <div className="t-page">
        <button type="button" className="t-text" aria-label="Read it again" onClick={() => voice(text, ...(waiting ? [page.tap!.say] : []))}><ReadAlong text={text} /></button>
        <div className="t-turn">
          <button type="button" aria-label="Page before" disabled={!at} onClick={() => open(at - 1)}>◀</button>
          <span>{at + 1} / {story.pages.length}</span>
          {waiting ? <b className="t-hint">{page.tap!.say}</b> : (
            <button type="button" className="is-on" aria-label={last ? 'Finish the book' : 'Next page'} disabled={last && done} onClick={() => (last ? onEnd() : open(at + 1))}>{last ? '✓' : '▶'}</button>
          )}
        </div>
      </div>
    </div>
  );
}

export function BookStep({ step: { story }, done, tell, voice, win }: Props<'book'>) {
  const [first] = story.pages;
  const title = openSay(story);
  const [open, setOpen] = useState(false);
  useOpening(tell, title);
  if (open) return <Pages story={story} done={done} voice={voice} onEnd={() => win(...(story.moral ? [story.moral] : [title]))} />;
  return (
    <div className="room-board t-front">
      <button type="button" className="t-cover" style={{ background: story.color }} onClick={() => { setOpen(true); voice(first.text, ...(first.tap ? [first.tap.say] : [])); }}>
        <strong>{story.title}</strong>
        <Scene of={story.cover} />
        <span className="t-open">Open the book</span>
      </button>
    </div>
  );
}

/** The pages of a story, mixed up. */
export function RetellStep({ step, done, tell, voice, win }: Props<'retell'>) {
  useOpening(tell, openSay(step.story), RETELL);
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState<{ card: number; n: number } | null>(null);
  const pages = step.pages.map((page) => step.story.pages[page]);

  function put(card: number) {
    if (card !== placed) {
      buzz();
      setWrong({ card, n: (wrong?.n ?? 0) + 1 });
      return voice(NOT_THAT);
    }
    chime();
    setWrong(null);
    setPlaced(placed + 1);
    if (placed + 1 === pages.length) win(RETOLD);
    else voice(pages[card].text);
  }

  return (
    <div className="room-board t-retell" data-n={pages.length}>
      <ol>{pages.map((page, i) => <li key={i} className={i < placed ? 'is-full' : ''}>{i < placed ? <Scene of={page} after /> : i + 1}</li>)}</ol>
      {!done && (
        <div className="t-loose">
          {step.start.map((card) => (
            <Carry key={`${card}-${wrong?.card === card ? wrong.n : 0}`} to="ol" data-place={card} aria-label={pages[card].text} className={wrong?.card === card ? 'is-wrong' : ''} disabled={card < placed} onDrop={() => put(card)}>
              <Scene of={pages[card]} after />
            </Carry>
          ))}
        </div>
      )}
    </div>
  );
}

/** Something to look at or read, and a few answers. */
export function AskStep({ step, done, tell, voice, win }: Props<'ask'>) {
  useOpening(tell, ...step.say);
  const [out, setOut] = useState<number[]>([]);
  return (
    <div className={`room-board t-ask is-${step.look}${step.scene ? ' has-scene' : ''}${step.top || step.words ? ' has-top' : ''}`}>
      {step.scene && (!step.hidden || done) && <Scene of={step.scene} after={done} />}
      {step.top && <div className="t-top"><Pic of={step.top} /></div>}
      {step.words && !(step.hidden && done) && <ReadAlong text={step.words} className="t-big" />}
      <div className="t-answers" data-n={step.options.length}>
        {step.options.map((option, i) => (
          <button
            type="button"
            key={i}
            data-right={option.right}
            aria-label={option.label || `Picture ${i + 1}`}
            className={`tile${out.includes(i) ? ' is-out' : ''}${done && option.right ? ' is-right' : ''}`}
            disabled={done || out.includes(i)}
            onClick={() => {
              if (option.right) return win(...step.done);
              buzz();
              setOut([...out, i]);
              voice(NOT_THAT, ...step.say);
            }}
          >
            {step.scenes ? <Scene of={step.scenes[i]} /> : <>{option.picture && <Pic of={option.picture} />}{option.label && <span>{option.label}</span>}</>}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Word cards that make a sentence. The capital letter and the full stop are the clues. */
export function BuildStep({ step, done, tell, voice, win }: Props<'build'>) {
  const { sentence, start } = step;
  const words = sentence.text.split(' ');
  useOpening(tell, BUILD, sentence.text);
  const [used, setUsed] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ card: number; n: number } | null>(null);

  function put(card: number) {
    if (words[card] !== words[used.length]) {
      buzz();
      setWrong({ card, n: (wrong?.n ?? 0) + 1 });
      return voice(NOT_THAT, sentence.text);
    }
    chime();
    setWrong(null);
    setUsed([...used, card]);
    if (used.length + 1 === words.length) win(sentence.text);
  }

  return (
    <div className={`room-board t-build${words.length > 5 ? ' is-long' : ''}`}>
      <Scene of={sentence} />
      <div className="t-lines">
        <ol data-n={words.length}>{words.map((word, i) => <li key={i} className={i < used.length ? 'is-full' : ''}>{i < used.length ? word : <i>{word}</i>}</li>)}</ol>
        <div className="t-bank" data-n={words.length}>
          {start.map((card) => (
            <Carry key={`${card}-${wrong?.card === card ? wrong.n : 0}`} to="ol" data-right={!done && !used.includes(card) && words[card] === words[used.length]} className={wrong?.card === card ? 'is-wrong' : ''} disabled={used.includes(card)} onDrop={() => put(card)}>{words[card]}</Carry>
          ))}
        </div>
      </div>
    </div>
  );
}
