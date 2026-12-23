import { useState } from 'react';
import type { CSSProperties } from 'react';
import { buzz, chime } from '../engine/ehaan/shell/audio/feedback';
import { NOT_THAT } from '../school/content';
import { useOpening } from '../school/hooks';
import type { StepActions } from '../school/Lesson';
import {
  DESIGN, DESIGN_DONE, DOLLS, MIRROR, MIRROR_DONE, MIRROR_HINT, SAME_CLOTH, SAME_DONE, SILLY_SAY, wearSay,
} from './more';
import type { ClothId, MoreStep, WearId } from './more';
import { Carry, Go, Pic } from './Parts';
import { PAINTS, PRINTS, SHAPES } from './prints';
import { Cloth, Doll, Shape, Thing, WearIcon } from './Things';

type Props<K extends MoreStep['kind']> = StepActions & { step: Extract<MoreStep, { kind: K }> };

export function SameStep({ step, done, tell, voice, win }: Props<'same'>) {
  useOpening(tell, SAME_CLOTH);
  const [out, setOut] = useState<ClothId[]>([]);

  function choose(cloth: ClothId) {
    if (cloth === step.cloth) return win(SAME_DONE);
    buzz();
    setOut([...out, cloth]);
    voice(NOT_THAT, SAME_CLOTH);
  }

  return (
    <div className="room-board is-cloth is-same">
      <div className={`bolt${done ? ' is-matched' : ''}`}><Thing of={step.cloth} /></div>
      <div className="choices">
        {step.options.map((cloth) => (
          <Carry
            key={`${cloth}-${out.includes(cloth)}`}
            to=".bolt"
            data-right={cloth === step.cloth}
            aria-label={PRINTS[Number(cloth.slice(6))].motif}
            className={`tile${out.includes(cloth) ? ' is-wrong is-out' : ''}${done && cloth === step.cloth ? ' is-right' : ''}`}
            disabled={done || out.includes(cloth)}
            onDrop={() => choose(cloth)}
          >
            <Thing of={cloth} />
          </Carry>
        ))}
      </div>
    </div>
  );
}

const isWear = (id: string): id is WearId => /^[a-z]+$/.test(id);

export function DressStep({ step, done, tell, voice, win }: Props<'dress'>) {
  const { wear, ready } = DOLLS[step.doll];
  const ask = (i: number) => wearSay(step.doll, i, step.named);
  useOpening(tell, ask(0));
  const [print] = useState(() => PRINTS[Math.floor(Math.random() * PRINTS.length)]);
  const [on, setOn] = useState(0);
  const [wrong, setWrong] = useState<{ id: string; n: number } | null>(null);
  const worn = wear.slice(0, on).map((w) => w.id);

  function put(id: string) {
    if (id !== wear[on].id) {
      buzz();
      setWrong({ id, n: (wrong?.n ?? 0) + 1 });
      return voice(isWear(id) ? NOT_THAT : SILLY_SAY, ask(on));
    }
    chime();
    setWrong(null);
    setOn(on + 1);
    if (on + 1 === wear.length) win(ready);
    else tell(ask(on + 1));
  }

  return (
    <div className={`room-board is-cloth is-dress${done ? ' is-ready' : ''}`}>
      <div className="mirror"><Doll doll={step.doll} wear={worn} print={print} happy={done} /></div>
      {!done && <div className="wardrobe">
        {step.tray.map((id) => (
          <Carry
            key={`${id}-${wrong?.id === id ? wrong.n : 0}`}
            to=".mirror"
            data-wear={id}
            aria-label={isWear(id) ? id : 'Something silly'}
            className={`tile${wrong?.id === id ? ' is-wrong' : ''}`}
            disabled={done || worn.includes(id as WearId)}
            onDrop={() => put(id)}
          >
            {isWear(id) ? <><WearIcon id={id} doll={step.doll} print={print} /><span>{id}</span></> : <Pic of={id} />}
          </Carry>
        ))}
      </div>}
    </div>
  );
}

const DYES = ['#e8402f', '#ffc62e', '#1a5fb4'];
const DYE_NAMES = ['Red', 'Yellow', 'Blue'];

/** Ages 6-7: a cloth folded down the middle. The child paints the right half to mirror the left. */
export function MirrorStep({ step, done, tell, voice, win }: Props<'mirror'>) {
  useOpening(tell, MIRROR);
  const [dye, setDye] = useState(0);
  const [painted, setPainted] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ cell: number; n: number } | null>(null);
  // cells are numbered row by row on the left; `across` is the one it meets when the cloth is folded
  const across = (cell: number) => (cell % 2 ? cell - 1 : cell + 1);

  function paint(cell: number) {
    if (step.left[across(cell)] !== dye) {
      buzz();
      setWrong({ cell, n: (wrong?.n ?? 0) + 1 });
      return voice(MIRROR_HINT);
    }
    const next = [...painted, cell];
    chime();
    setPainted(next);
    if (next.length === step.left.length) win(MIRROR_DONE);
  }

  const Mark = ({ colour }: { colour: number }) => <span className="mark" style={{ '--dye': DYES[colour] } as CSSProperties} />;
  return (
    <div className="room-board is-cloth is-mirror">
      <div className={`folded${done ? ' is-done' : ''}`}>
        <div className="half">{step.left.map((colour, i) => <span key={i} className="cell"><Mark colour={colour} /></span>)}</div>
        <div className="half">
          {step.left.map((_, i) => (painted.includes(i)
            ? <span key={i} className="cell"><Mark colour={step.left[across(i)]} /></span>
            : <button type="button" key={`${i}-${wrong?.cell === i ? wrong.n : 0}`} data-dye={step.left[across(i)]} className={`cell${wrong?.cell === i ? ' is-wrong' : ''}`} aria-label={`Paint square ${i + 1}`} onClick={() => paint(i)} />))}
        </div>
      </div>
      <div className="dyes">
        {DYES.map((colour, i) => (
          <button type="button" key={colour} aria-label={DYE_NAMES[i]} aria-pressed={dye === i} disabled={done} style={{ '--dye': colour } as CSSProperties} onClick={() => setDye(i)} />
        ))}
      </div>
    </div>
  );
}

/** The last step for every age. There is no wrong answer: the child's own cloth is sewn and worn. */
export function DesignStep({ step, done, tell, win }: Props<'design'>) {
  useOpening(tell, DESIGN);
  const [shape, setShape] = useState(0);
  const [paint, setPaint] = useState(0);
  const print = { motif: SHAPES[shape], colours: PAINTS[paint] };
  if (done) {
    return <div className="room-board is-cloth is-ready"><div className="mirror"><Doll doll={step.doll} wear={DOLLS[step.doll].wear.map((w) => w.id)} print={print} happy /></div></div>;
  }
  return (
    <div className="room-board is-cloth is-design">
      <div className="bolt"><Cloth print={print} /></div>
      <div className="making">
        <div className="pots" role="group" aria-label="Shape">
          {SHAPES.map((motif, i) => (
            <button type="button" key={motif} aria-label={motif} aria-pressed={shape === i} onClick={() => { setShape(i); chime(); }}><Shape motif={motif} colours={['', '#0e3b5c', '#ffc62e']} /></button>
          ))}
        </div>
        <div className="pots" role="group" aria-label="Colour">
          {PAINTS.map((colours, i) => (
            <button type="button" key={colours[0]} aria-label={`Colours ${i + 1}`} aria-pressed={paint === i} onClick={() => { setPaint(i); chime(); }}><span className="paint" style={{ '--a': colours[0], '--b': colours[1], '--c': colours[2] } as CSSProperties} /></button>
          ))}
        </div>
        <Go label="Sew it 🪡" done={done} disabled={false} onClick={() => win(DESIGN_DONE)} />
      </div>
    </div>
  );
}
