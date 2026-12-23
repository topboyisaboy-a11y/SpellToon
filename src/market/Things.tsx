import { useId } from 'react';
import type { ReactNode } from 'react';
import type { DollId, ThingId, VegId, WearId } from './more';
import { PRINTS } from './prints';
import type { Colours, Motif, Print } from './prints';

const INK = '#0e3b5c';

/* ---- vegetables ---- */
const PEPPER = { 'pepper-red': '#e23b2e', 'pepper-green': '#3fae49', 'pepper-yellow': '#ffc62e' };
const stem = <path d="M50 28c-2-8 0-14 8-18" fill="none" stroke="#2f7d3a" strokeWidth="8" />;
const pepper = (colour: string) => (
  <>
    <path d="M50 26c22-7 42 6 40 28-1 18-18 22-26 34-7 9-21 9-28 0C28 76 11 72 10 54 8 32 28 19 50 26Z" fill={colour} />
    <path d="M36 32c-9 14-6 30 2 44M64 32c9 14 6 30-2 44" fill="none" stroke="#0e3b5c50" strokeWidth="4" />
    <path d="M22 44c1-6 5-9 9-10" fill="none" stroke="#ffffffb0" strokeWidth="6" />
    {stem}<path d="M34 28q16-11 32 0-16 9-32 0Z" fill="#3f9a4a" />
  </>
);
const DRAWN: Record<VegId, ReactNode> = {
  tomato: (
    <>
      <path d="M50 26c26-9 42 8 41 31-1 22-19 35-41 35S10 79 9 57C8 34 24 17 50 26Z" fill="#e8402f" />
      <path d="M20 50c1-8 6-13 12-15" fill="none" stroke="#ffffffb8" strokeWidth="7" />
      <path d="M50 30 34 40l3-13-15-6 17-3 11-10 9 11 18 2-14 8 3 12Z" fill="#3f9a4a" strokeWidth="4" />
    </>
  ),
  'pepper-red': pepper(PEPPER['pepper-red']), 'pepper-green': pepper(PEPPER['pepper-green']), 'pepper-yellow': pepper(PEPPER['pepper-yellow']),
  okra: (
    <>
      <path d="M22 26c10-12 30-10 38 2 12 20 20 40 30 64-24-8-46-18-62-34-10-10-14-22-6-32Z" fill="#6cb544" />
      <path d="M36 28c10 22 26 42 46 58M54 28c8 20 18 38 30 56" fill="none" stroke="#3b7a2a" strokeWidth="4" />
      <path d="M16 34c-2-12 14-24 28-20l-4-9M16 34c10-10 20-16 30-18" fill="#3f9a4a" />
    </>
  ),
  mango: (
    <>
      <path d="M46 20c26-6 46 14 44 38-2 24-24 34-46 30C20 84 6 66 12 46c4-14 18-22 34-26Z" fill="#ffc62e" />
      <path d="M46 20c26-6 46 14 44 38-10-16-26-28-44-38Z" fill="#f59a3a" strokeWidth="0" stroke="none" />
      <path d="M24 50c2-6 6-10 11-12" fill="none" stroke="#ffffffc0" strokeWidth="7" />
      <path d="M46 20c0-6 2-10 6-13" fill="none" stroke="#7a4a21" strokeWidth="7" /><path d="M52 10c10-8 22-6 28 2-10 6-20 6-28-2Z" fill="#3f9a4a" strokeWidth="4" />
    </>
  ),
  onion: (
    <>
      <path d="M50 14c2 14 38 18 38 44 0 20-16 32-38 32S12 78 12 58C12 32 48 28 50 14Z" fill="#a83e86" />
      <path d="M50 24c-14 14-18 44-4 65M50 24c14 14 18 44 4 65" fill="none" stroke="#f3c4e2" strokeWidth="4" />
      <path d="M42 90l-3 6M50 91v6M58 90l3 6" fill="none" strokeWidth="4" />
    </>
  ),
};

/* ---- ankara: eight cloths, each a bold shape in three colours ---- */
const MOTIFS: Record<Motif, (colours: Colours) => ReactNode> = {
  rings: ([, b, c]) => <><circle cx="20" cy="20" r="17" fill={b} /><circle cx="20" cy="20" r="11" fill={c} /><circle cx="20" cy="20" r="5" fill={b} /></>,
  leaves: ([, b, c]) => <><path d="M20 2c14 10 14 26 0 36C6 28 6 12 20 2Z" fill={b} /><path d="M20 8v26M20 18l6-5M20 18l-6-5M20 27l6-5M20 27l-6-5" fill="none" stroke={c} strokeWidth="2.6" /></>,
  diamonds: ([, b, c]) => <><path d="M20 1 39 20 20 39 1 20Z" fill={b} /><path d="M20 10 30 20 20 30 10 20Z" fill={c} /></>,
  flowers: ([, b, c]) => <>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="20" cy="10" rx="6.5" ry="9" fill={b} transform={`rotate(${r} 20 20)`} />)}<circle cx="20" cy="20" r="6" fill={c} /></>,
  waves: ([, b, c]) => <><path d="M0 12 10 3l10 9 10-9 10 9" fill="none" stroke={b} strokeWidth="6" /><path d="M0 32l10-9 10 9 10-9 10 9" fill="none" stroke={c} strokeWidth="6" /></>,
  fans: ([, b, c]) => <><path d="M2 36a18 18 0 0 1 36 0Z" fill={b} /><path d="M10 36a10 10 0 0 1 20 0Z" fill={c} /><circle cx="20" cy="8" r="4.5" fill={c} /></>,
  suns: ([, b, c]) => <>{[0, 45, 90, 135].map((r) => <rect key={r} x="17.5" y="2" width="5" height="36" rx="2" fill={b} transform={`rotate(${r} 20 20)`} />)}<circle cx="20" cy="20" r="9" fill={c} /></>,
  checks: ([, b, c]) => <><rect width="20" height="20" fill={b} /><rect x="20" y="20" width="20" height="20" fill={b} /><circle cx="30" cy="10" r="5" fill={c} /><circle cx="10" cy="30" r="5" fill={c} /></>,
};
export const Shape = ({ motif, colours }: Print) => <svg viewBox="-2 -2 44 44" aria-hidden="true">{MOTIFS[motif](colours)}</svg>;

/** A square of cloth. */
export const Cloth = ({ print }: { print: Print }) => (
  <svg className="cloth" viewBox="0 0 128 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="128" height="128" fill={print.colours[0]} />
    {Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${4 + (i % 3) * 40} ${4 + Math.floor(i / 3) * 40})`}>{MOTIFS[print.motif](print.colours)}</g>)}
  </svg>
);

export const Thing = ({ of }: { of: ThingId }) => (of.startsWith('cloth-')
  ? <Cloth print={PRINTS[Number(of.slice(6))]} />
  : <svg className="veg" viewBox="0 0 100 100" aria-hidden="true" stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">{DRAWN[of as VegId]}</svg>);

/* ---- children to dress ---- */
const Arm = ({ d }: { d: string }) => <><path d={d} fill="none" stroke={INK} strokeWidth="25" /><path d={d} fill="none" stroke="#8c5230" strokeWidth="15" /></>;

function wearing(id: WearId, fill: string, doll: DollId): ReactNode {
  switch (id) {
    case 'dress': return (
      <>
        <path d="M72 138h56l8 62H64Z" fill={fill} /><path d="M72 138c-14 4-20 16-24 32l22 7 8-22M128 138c14 4 20 16 24 32l-22 7-8-22" fill={fill} />
        <path d="M66 192h68l10 74q-44 12-88 0Z" fill={fill} /><path d="M66 192h68v10H66Z" fill="#ffc62e" /><path d="M112 202c-10 22-12 44-8 69" fill="none" />
      </>
    );
    case 'gown': return (
      <>
        <path d="M74 138h52c14 3 22 14 28 30l12 32-22 10-16-34 16 96q-44 10-88 0l16-96-16 34-22-10 12-32c6-16 14-27 28-30Z" fill={fill} />
        <path d="M58 262q42 9 84 0" fill="none" stroke="#ffc62e" strokeWidth="6" />
      </>
    );
    case 'robe': return (
      <>
        <path d="M74 136h52c26 6 40 34 46 66l-34 8-4 46q-34 8-68 0l-4-46-34-8c6-32 20-60 46-66Z" fill={fill} />
        <path d="M84 137q16 14 32 0l-4 46-12 12-12-12Z" fill="#fff3cf" /><path d="M100 150v32M92 160l8 8 8-8" fill="none" stroke="#b3741d" strokeWidth="4" />
      </>
    );
    case 'trousers': return <path d="M70 200h60l4 82h-28l-6-54-6 54H66Z" fill="#2f5f9e" />;
    case 'sandals': return <g fill="#ffc62e" strokeWidth="4"><path d="M62 293c0-16 28-16 28 0h-9c0-6-10-6-10 0ZM110 293c0-16 28-16 28 0h-9c0-6-10-6-10 0Z" /><rect x="56" y="292" width="38" height="9" rx="4" /><rect x="106" y="292" width="38" height="9" rx="4" /></g>;
    case 'shoes': return <g fill="#7a3b1d"><path d="M68 280h24v20H56c-3-10 4-14 12-20Z" /><path d="M132 280h-24v20h36c3-10-4-14-12-20Z" /><path d="M55 294h37M108 294h37M74 288h9M117 288h9" fill="none" strokeWidth="3.5" /></g>;
    case 'beads': return <g fill="#f4642c" strokeWidth="3">{Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.04 + (i / 10) * 0.92); return <circle key={i} cx={100 + Math.cos(a) * 30} cy={134 + Math.sin(a) * 28} r="6.5" />; })}</g>;
    case 'gele': return (
      <>
        <path d="M46 66C22 36 36-4 70 0c12-16 48-18 60-2 36-6 50 32 26 68-20-22-90-22-110 0Z" fill={fill} />
        <path d="M70 0c12 16 16 30 16 48M130-2c-14 14-20 30-20 48M160 26c-16 4-26 14-32 28" fill="none" strokeWidth="4" />
      </>
    );
    case 'cap': return <><path d="M54 58c-2-20-2-34 4-50q42-16 84 0c6 16 6 30 4 50-28-14-64-14-92 0Z" fill={fill} /><path d="M53 48c28-13 66-13 94 0" fill="none" stroke="#fff3cf" strokeWidth="5" /></>;
    case 'hijab': return <path fillRule="evenodd" d="M100 12c40 0 60 30 58 66-1 26 10 44 14 74-40 26-104 26-144 0 4-30 15-48 14-74-2-36 18-66 58-66Zm0 28c-26 0-40 16-40 40 0 30 18 46 40 46s40-16 40-46c0-24-14-40-40-40Z" fill={doll === 'amina' ? '#5aa9ec' : fill} />;
    case 'bag': return <g transform="translate(136 196)"><path d="M8 20C8-6 40-6 40 20" fill="none" /><rect y="18" width="48" height="38" rx="8" fill="#ffc62e" /><circle cx="24" cy="32" r="5" fill="#fff" strokeWidth="3" /></g>;
  }
}
/** The part of the drawing to show when a piece of clothing is lying on the table. */
const CROP: Record<WearId, string> = {
  dress: '42 130 116 148', gown: '34 130 132 154', robe: '24 128 152 138', trousers: '58 194 84 94', sandals: '52 276 96 28', shoes: '48 272 104 34',
  beads: '58 126 84 46', gele: '26 -20 148 94', cap: '46 -6 108 72', hijab: '22 4 156 174', bag: '130 170 60 88',
};
const Drawn = ({ box, print, className, children }: { box: string; print: Print; className: string; children: (fill: string) => ReactNode }) => {
  const id = useId();
  return (
    <svg className={className} viewBox={box} aria-hidden="true" stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <defs><pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse"><g stroke="none"><rect width="26" height="26" fill={print.colours[0]} /><g transform="scale(.65)">{MOTIFS[print.motif](print.colours)}</g></g></pattern></defs>
      {children(`url(#${id})`)}
    </svg>
  );
};

export const WearIcon = ({ id, doll, print }: { id: WearId; doll: DollId; print: Print }) => (
  <Drawn className="m-pic" box={CROP[id]} print={print}>{(fill) => wearing(id, fill, doll)}</Drawn>
);

const UNDER: WearId[] = ['trousers', 'shoes', 'sandals', 'dress', 'gown', 'robe', 'bag'];

/** A child, wearing whatever has been put on so far. */
export function Doll({ doll, wear, print, happy = false }: { doll: DollId; wear: WearId[]; print: Print; happy?: boolean }) {
  return (
    <Drawn className={`doll${happy ? ' is-happy' : ''}`} box="16 -22 168 330" print={print}>
      {(fill) => {
        const on = (ids: WearId[]) => ids.filter((id) => wear.includes(id)).map((id) => <g key={id} className="worn">{wearing(id, fill, doll)}</g>);
        return (
          <>
            {doll !== 'boy' && !wear.includes('hijab') && <><circle cx="50" cy="38" r="22" fill="#2b1a14" /><circle cx="150" cy="38" r="22" fill="#2b1a14" /></>}
            <Arm d="M80 150 52 206" /><Arm d="M120 150l28 56" />
            <path d="M74 214h22v70c4 8 0 14-6 14H66c-4-6 6-10 8-16ZM126 214h-22v70c-4 8 0 14 6 14h24c4-6-6-10-8-16Z" fill="#8c5230" />
            <path d="M72 188h56l4 50h-28l-4-16-4 16H68Z" fill="#7fc4ef" /><path d="M76 138q24 12 48 0l6 58H70Z" fill="#fff" />
            <path d="M86 122v14q14 12 28 0v-14Z" fill="#7a4526" />
            {on(UNDER)}
            {!wear.includes('hijab') && <><circle cx="51" cy="82" r="10" fill="#7a4526" /><circle cx="149" cy="82" r="10" fill="#7a4526" /></>}
            <path d="M52 74c0-32 22-46 48-46s48 14 48 46c0 36-22 56-48 56S52 110 52 74Z" fill="#8c5230" />
            <path d={doll === 'boy' ? 'M52 70c-4-36 20-52 48-52s52 16 48 52c-10-24-86-24-96 0Z' : 'M52 68c0-36 20-50 48-50s48 14 48 50c-12-26-36-28-48-28s-36 2-48 28Z'} fill="#2b1a14" />
            <g stroke="none"><ellipse cx="81" cy="80" rx="8.5" ry="10" fill="#fff" /><ellipse cx="119" cy="80" rx="8.5" ry="10" fill="#fff" />
              <circle cx="82" cy="82" r="5.6" fill={INK} /><circle cx="118" cy="82" r="5.6" fill={INK} /><circle cx="84" cy="79" r="2" fill="#fff" /><circle cx="120" cy="79" r="2" fill="#fff" />
              <g fill="#e07a5f" opacity=".55"><circle cx="68" cy="97" r="7" /><circle cx="132" cy="97" r="7" /></g></g>
            {happy ? <path d="M84 101h32c0 22-32 22-32 0Z" fill="#7d1f2b" strokeWidth="4" /> : <path d="M86 102q14 13 28 0" fill="none" strokeWidth="4" />}
            {on(['beads', 'hijab', 'gele', 'cap'])}
          </>
        );
      }}
    </Drawn>
  );
}
