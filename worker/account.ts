import { DurableObject } from 'cloudflare:workers';
import { AGE_GROUPS, MAX_KIDS, PLANS, TRIAL_DAYS } from '../src/shared/plan.ts';
import type { AgeGroup, PlanId } from '../src/shared/plan.ts';
import type { Family, KidDetails } from '../src/shared/api.ts';
import { cleanRecent, cleanTotals, mergeRecent, nothing, plus } from '../src/shared/progress.ts';
import type { Finish, Totals } from '../src/shared/progress.ts';
import { stampsWon } from '../src/trip/stamps.ts';
import type { FamilyLine } from '../src/shared/admin.ts';
import type { Env } from './env.ts';

interface Secret { salt: string; hash: string }
interface Parent {
  name: string; email: string; phone: string;
  created: number; trialEnds: number;
  /** When the parent agreed that we keep their child's progress. */
  agreed: number;
  plan: PlanId | null; videos: boolean;
  password: Secret; recovery: Secret;
  kids: (KidDetails & { id: string })[];
  sessions: { hash: string; at: number }[];
}
interface Saved { totals: Totals; recent: Finish[]; /** last delivery taken from each device, so a repeat adds nothing */ seen: Record<string, number> }

export type Body = Record<string, unknown>;
/** `token` starts a session on the device that asked; an empty one ends it. */
export interface Answer { status: number; body: unknown; token?: string }

const DAY = 864e5;
const SESSION_DAYS = 90;
const TRIES = 10;
const TRY_AGAIN_AFTER = 15 * 60e3;

export const hex = (bytes: ArrayBuffer | Uint8Array) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
export const sha256 = async (text: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const lock = async (value: string): Promise<Secret> => { const salt = hex(random(16)); return { salt, hash: await sha256(`${salt}:${value}`) }; };
export function same(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length);
  return diff === 0;
}
const opens = async (secret: Secret, value: string) => same(secret.hash, await sha256(`${secret.salt}:${value}`));

// no letters or numbers that look alike on paper
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => [...random(16)].map((b) => ALPHABET[b % ALPHABET.length]).join('');
const pretty = (code: string) => code.match(/.{4}/g)!.join('-');

const no = (status: number, error: string): Answer => ({ status, body: { error } });
// letters from any language, but no control characters or markup
const words = (raw: unknown, max: number) => (typeof raw === 'string' ? raw.replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const isKey = (raw: unknown): raw is string => typeof raw === 'string' && /^[0-9a-f]{64}$/.test(raw);
const phoneOf = (raw: unknown) => { const p = words(raw, 24); return !p || /^\+?[\d\s()-]{7,20}$/.test(p) ? p : null; };
function kidOf(raw: unknown): KidDetails | null {
  const { name, age } = (raw ?? {}) as Body;
  const called = words(name, 20);
  return called && typeof age === 'number' && age in AGE_GROUPS ? { name: called, age: age as AgeGroup } : null;
}

/** One parent's account. Each email address has its own object, so accounts can never read each other. */
export class Account extends DurableObject<Env> {
  // one line to the register, so that what we tell it arrives in order
  private register = this.env.REGISTER.getByName('all');
  private get kv() { return this.ctx.storage.kv; }
  private get parent() { return this.kv.get<Parent>('parent'); }
  private saved(kid: string): Saved { return this.kv.get<Saved>(`kid:${kid}`) ?? { totals: nothing(), recent: [], seen: {} }; }

  /** Counts requests from one internet address. Many phones in Nigeria share one, so the limits are generous. */
  async allow(limit: number): Promise<boolean> {
    const n = (this.kv.get<number>('uses') ?? 0) + 1;
    if (n === 1) await this.ctx.storage.setAlarm(Date.now() + 3600e3);
    this.kv.put('uses', n);
    return n <= limit;
  }
  async alarm() { if (!this.parent) await this.ctx.storage.deleteAll(); }

  private family(p: Parent): Family {
    return {
      name: p.name, email: p.email, phone: p.phone, created: p.created, trialEnds: p.trialEnds, now: Date.now(), plan: p.plan, videos: p.videos,
      kids: p.kids.map((kid) => { const { totals, recent } = this.saved(kid.id); return { ...kid, totals, recent }; }),
    };
  }

  /** Tells the owner's list what changed. It gets no child's name. */
  private report() {
    const p = this.parent;
    if (!p) return;
    const line: FamilyLine = {
      id: this.ctx.id.toString(), name: p.name, email: p.email, phone: p.phone, created: p.created, trialEnds: p.trialEnds, plan: p.plan,
      kids: p.kids.map(({ id, age }) => {
        const { visits, days } = this.saved(id).totals;
        const trips = stampsWon(visits);
        return { age, trips, games: Object.values(visits).reduce((sum, n) => sum + n, 0) - trips, last: Object.keys(days).sort().at(-1) ?? null };
      }),
    };
    const now = JSON.stringify(line);
    if (this.kv.get('told') === now) return;
    this.ctx.waitUntil(this.register.note(line).then(() => { if (this.parent) this.kv.put('told', now); }, () => { /* it is told again next time */ }));
  }

  private async session(p: Parent, extra: Body = {}, keep = true): Promise<Answer> {
    const token = hex(random(32));
    const hash = await sha256(token);
    const now = Date.now();
    const latest = this.parent ?? p; // something else may have been saved while we were counting
    const fresh = keep ? latest.sessions.filter((s) => now - s.at < SESSION_DAYS * DAY).slice(-9) : [];
    const all: Parent = { ...latest, password: p.password, recovery: p.recovery, sessions: [...fresh, { hash, at: now }] };
    this.kv.put('parent', all);
    this.kv.delete('wrong');
    this.report();
    return { status: 200, body: { family: this.family(all), ...extra }, token };
  }

  private locked() {
    const wrong = this.kv.get<{ n: number; at: number }>('wrong');
    return !!wrong && wrong.n >= TRIES && Date.now() - wrong.at < TRY_AGAIN_AFTER;
  }
  private missed() {
    const wrong = this.kv.get<{ n: number; at: number }>('wrong');
    const again = wrong && Date.now() - wrong.at < TRY_AGAIN_AFTER;
    this.kv.put('wrong', { n: again ? wrong.n + 1 : 1, at: Date.now() });
  }
  /** Checks a password or recovery code, and slows down anyone who is guessing. */
  private async checked(p: Parent, which: 'password' | 'recovery', value: string, wrong: string): Promise<Answer | null> {
    if (this.locked()) return no(429, 'Too many tries. Please wait 15 minutes, then try again.');
    if (await opens(p[which], value)) return null;
    this.missed();
    return no(which === 'password' ? 401 : 400, wrong);
  }

  async signUp(email: string, body: Body): Promise<Answer> {
    const name = words(body.name, 60);
    const phone = phoneOf(body.phone);
    const kids = (Array.isArray(body.kids) ? body.kids : []).slice(0, MAX_KIDS).map(kidOf);
    if (!name || !isKey(body.key)) return no(400, 'Please fill in your name, email and password.');
    if (phone === null) return no(400, 'That phone number does not look right.');
    if (!kids.length || kids.some((kid) => !kid)) return no(400, "Please add your child's name and age.");
    if (body.agreed !== true) return no(400, "Please tick the box to agree that we keep your child's progress.");
    const code = newCode();
    const [password, recovery] = [await lock(body.key), await lock(code)];
    if (this.parent) return no(409, 'This email already has an account. Please sign in.');
    const now = Date.now();
    const p: Parent = {
      name, email, phone, created: now, trialEnds: now + TRIAL_DAYS * DAY, agreed: now, plan: null, videos: true, password, recovery,
      kids: (kids as KidDetails[]).map((kid) => ({ ...kid, id: hex(random(8)) })), sessions: [],
    };
    this.kv.put('parent', p); // taken now, before another request can sign up with it
    return this.session(p, { code: pretty(code) });
  }

  async signIn(body: Body): Promise<Answer> {
    const wrong = 'That email and password do not match.';
    const p = this.parent;
    if (!p || !isKey(body.key)) return no(401, wrong);
    return (await this.checked(p, 'password', body.key, wrong)) ?? this.session(this.parent!);
  }

  async reset(body: Body): Promise<Answer> {
    const wrong = 'That email and recovery code do not match.';
    const p = this.parent;
    const given = words(body.code, 40).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!p || !isKey(body.key)) return no(400, wrong);
    const refused = await this.checked(p, 'recovery', given, wrong);
    if (refused) return refused;
    const code = newCode();
    const [password, recovery] = [await lock(body.key), await lock(code)];
    // a new password signs every other device out
    return this.session({ ...this.parent!, password, recovery }, { code: pretty(code) }, false);
  }

  /** Everything a signed-in parent can do. */
  async act(what: string, token: string, body: Body): Promise<Answer> {
    const hash = await sha256(token);
    const now = Date.now();
    const p = this.parent;
    if (!p || !p.sessions.some((s) => same(s.hash, hash) && now - s.at < SESSION_DAYS * DAY)) return { ...no(401, 'Please sign in again.'), token: '' };
    const done = (next: Partial<Parent> = {}, extra: Body = {}): Answer => {
      const all = { ...this.parent!, ...next };
      this.kv.put('parent', all);
      this.report();
      return { status: 200, body: { family: this.family(all), ...extra } };
    };
    const kid = p.kids.find((k) => k.id === body.kid);

    switch (what) {
      case 'me':
        this.report();
        return { status: 200, body: { family: this.family(p) } };
      case 'signout':
        this.kv.put('parent', { ...p, sessions: p.sessions.filter((s) => s.hash !== hash) });
        return { status: 200, body: {}, token: '' };
      case 'profile': {
        const name = words(body.name, 60);
        const phone = phoneOf(body.phone);
        if (!name) return no(400, 'Please fill in your name.');
        return phone === null ? no(400, 'That phone number does not look right.') : done({ name, phone });
      }
      case 'plan': return typeof body.plan === 'string' && Object.hasOwn(PLANS, body.plan) ? done({ plan: body.plan as PlanId }) : no(400, 'Please pick a plan.');
      case 'videos': return done({ videos: body.videos === true });
      case 'kid-add': {
        const added = kidOf(body);
        if (!added) return no(400, "Please add your child's name and age.");
        if (p.kids.length >= MAX_KIDS) return no(400, `You can add up to ${MAX_KIDS} children.`);
        return done({ kids: [...p.kids, { ...added, id: hex(random(8)) }] });
      }
      case 'kid-edit': {
        const edited = kidOf(body);
        return kid && edited ? done({ kids: p.kids.map((k) => (k === kid ? { ...edited, id: k.id } : k)) }) : no(400, "Please add your child's name and age.");
      }
      case 'kid-remove':
        if (!kid) return done();
        this.kv.delete(`kid:${kid.id}`);
        return done({ kids: p.kids.filter((k) => k !== kid) });
      case 'progress': {
        if (!kid) return no(404, 'That child is not in this account.');
        const device = words(body.device, 32);
        const seq = Number(body.seq);
        if (!/^[a-z0-9]{8,32}$/.test(device) || !Number.isSafeInteger(seq)) return no(400, 'That could not be saved.');
        const saved = this.saved(kid.id);
        if (seq > (saved.seen[device] ?? 0)) {
          saved.totals = plus(saved.totals, cleanTotals(body.added));
          saved.recent = mergeRecent(saved.recent, cleanRecent(body.recent));
          delete saved.seen[device];
          saved.seen = Object.fromEntries([...Object.entries(saved.seen), [device, seq] as const].slice(-20));
          this.kv.put(`kid:${kid.id}`, saved);
        }
        this.report();
        return { status: 200, body: { totals: saved.totals, recent: saved.recent } };
      }
      case 'password': {
        if (!isKey(body.key) || !isKey(body.next)) return no(400, 'Please fill in both passwords.');
        const refused = await this.checked(p, 'password', body.key, 'That is not your password now.');
        if (refused) return { ...refused, status: refused.status === 401 ? 400 : refused.status };
        return this.session({ ...this.parent!, password: await lock(body.next) }, {}, false);
      }
      case 'code': {
        if (!isKey(body.key)) return no(400, 'Please type your password.');
        const refused = await this.checked(p, 'password', body.key, 'That is not your password.');
        if (refused) return { ...refused, status: refused.status === 401 ? 400 : refused.status };
        const code = newCode();
        const recovery = await lock(code);
        return done({ recovery }, { code: pretty(code) });
      }
      case 'delete': {
        if (!isKey(body.key)) return no(400, 'Please type your password.');
        const refused = await this.checked(p, 'password', body.key, 'That is not your password.');
        if (refused) return { ...refused, status: refused.status === 401 ? 400 : refused.status };
        // gone from the owner's list first: if that fails, nothing is deleted and the parent can try again
        try { await this.register.forget(this.ctx.id.toString()); } catch { return no(503, 'That did not work. Please try again.'); }
        await this.ctx.storage.deleteAll();
        return { status: 200, body: {}, token: '' };
      }
      default: return no(404, 'Not found.');
    }
  }
}
