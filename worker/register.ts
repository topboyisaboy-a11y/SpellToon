import { DurableObject } from 'cloudflare:workers';
import type { DayLine, FamilyLine, Overview, Show } from '../src/shared/admin.ts';
import { PAGE, SOON } from '../src/shared/admin.ts';
import type { AgeGroup } from '../src/shared/plan.ts';
import { cleanTotals } from '../src/shared/progress.ts';
import { hex, random, same, sha256 } from './account.ts';
import type { Answer, Body } from './account.ts';
import type { Env } from './env.ts';
import { modeOf } from './paystack.ts';

const DAY = 864e5;
const SESSION = DAY;
const SHOWN = 30;
/** Older daily counts are thrown away. */
const KEPT = 400;
/** The date in Nigeria, which is one hour ahead of UTC all year. */
const dayOf = (at: number) => new Date(at + 3600e3).toISOString().slice(0, 10);
const no = (status: number, error: string): Answer => ({ status, body: { error } });

/** One list of all families and one count of all playing, for the owner's page. Accounts tell it what changed. */
export class Register extends DurableObject<Env> {
  private sql = this.ctx.storage.sql;
  private kv = this.ctx.storage.kv;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS families (id TEXT PRIMARY KEY, name TEXT, email TEXT, phone TEXT, created INTEGER, trial_ends INTEGER, plan TEXT, last TEXT, kids TEXT);
      CREATE INDEX IF NOT EXISTS joined ON families (created);
      CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, players INTEGER, fresh INTEGER, games INTEGER, quarters INTEGER);
      CREATE TABLE IF NOT EXISTS plays (day TEXT, lesson TEXT, level INTEGER, times INTEGER, PRIMARY KEY (day, lesson, level));
    `);
    if (!this.sql.exec("SELECT 1 FROM pragma_table_info('families') WHERE name = 'paid_until'").toArray().length) {
      this.sql.exec('ALTER TABLE families ADD COLUMN paid_until INTEGER; ALTER TABLE families ADD COLUMN test INTEGER NOT NULL DEFAULT 0;');
    }
    if (!this.kv.get('began')) this.kv.put('began', dayOf(Date.now()));
  }

  note(f: FamilyLine) {
    const last = f.kids.reduce<string | null>((latest, { last: day }) => (day && (!latest || day > latest) ? day : latest), null);
    this.sql.exec('INSERT OR REPLACE INTO families (id, name, email, phone, created, trial_ends, plan, last, kids, paid_until, test) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', f.id, f.name, f.email, f.phone, f.created, f.trialEnds, f.plan, last, JSON.stringify(f.kids), f.paidUntil, f.test ? 1 : 0);
  }
  forget(id: string) { this.sql.exec('DELETE FROM families WHERE id = ?', id); }

  /** Adds up what one device sent. It says nothing about whose device it was. */
  count(body: Body) {
    const day = dayOf(Date.now());
    const visits = Object.entries(cleanTotals({ visits: body.visits }).visits).slice(0, 30).map(([key, n]) => [key.slice(0, -2), Number(key.at(-1)), Math.min(n, 50)] as const);
    const games = visits.reduce((sum, [lesson, , n]) => sum + (lesson === 'trip' ? 0 : n), 0);
    const quarters = typeof body.quarters === 'number' && body.quarters > 0 ? Math.min(Math.floor(body.quarters), 5760) : 0;
    const [player, fresh] = [body.opened === true, body.opened === true && body.fresh === true].map(Number);
    if (!player && !games && !quarters) return;
    if (!this.sql.exec('SELECT 1 FROM days WHERE day = ?', day).toArray().length) {
      const old = dayOf(Date.now() - KEPT * DAY);
      this.sql.exec('DELETE FROM days WHERE day < ?', old);
      this.sql.exec('DELETE FROM plays WHERE day < ?', old);
    }
    this.sql.exec(`INSERT INTO days VALUES (?, ?, ?, ?, ?) ON CONFLICT (day) DO UPDATE SET players = players + excluded.players, fresh = fresh + excluded.fresh,
      games = games + excluded.games, quarters = quarters + excluded.quarters`, day, player, fresh, games, quarters);
    for (const [lesson, level, n] of visits) this.sql.exec('INSERT INTO plays VALUES (?, ?, ?, ?) ON CONFLICT (day, lesson, level) DO UPDATE SET times = times + excluded.times', day, lesson, level, n);
  }

  /* ---- the owner ---- */
  async signIn(given: string): Promise<Answer> {
    const password = this.env.ADMIN_PASSWORD ?? '';
    if (password.length < 12) return no(503, 'The admin password is not set up yet.');
    const lock = await sha256(password);
    if (!same(lock, await sha256(given))) return no(401, 'That is not the admin password.');
    const token = hex(random(32));
    const now = Date.now();
    const open = (this.kv.get<{ hash: string; at: number; lock: string }[]>('sessions') ?? []).filter((s) => now - s.at < SESSION).slice(-4);
    this.kv.put('sessions', [...open, { hash: await sha256(token), at: now, lock }]);
    return { status: 200, body: {}, token };
  }

  async ask(what: string, token: string, body: Body): Promise<Answer> {
    const [hash, lock] = [await sha256(token), await sha256(this.env.ADMIN_PASSWORD ?? '')];
    const sessions = this.kv.get<{ hash: string; at: number; lock: string }[]>('sessions') ?? [];
    // a changed password ends every session that was opened with the old one
    if (!sessions.some((s) => same(s.hash, hash) && s.lock === lock && Date.now() - s.at < SESSION)) return { ...no(401, 'Please sign in.'), token: '' };
    switch (what) {
      case 'overview': return { status: 200, body: this.overview() };
      case 'families': return { status: 200, body: this.families(body) };
      case 'signout':
        this.kv.put('sessions', sessions.filter((s) => s.hash !== hash));
        return { status: 200, body: {}, token: '' };
      default: return no(404, 'Not found.');
    }
  }

  private wheres(now: number): Record<Show, [string, ...(string | number)[]]> {
    const week = dayOf(now - 6 * DAY);
    // payments made with the test key count only while that key is in use
    const paid = `(paid_until > ${now} AND test = ${modeOf(this.env.PAYSTACK_SECRET_KEY) === 'test' ? 1 : 0})`;
    return {
      all: ['1'],
      active: ['last >= ?', week],
      quiet: ['(last IS NULL OR last < ?)', week],
      ending: [`trial_ends > ? AND trial_ends <= ? AND ${paid} IS NOT 1`, now, now + SOON * DAY],
      over: [`trial_ends <= ? AND ${paid} IS NOT 1`, now],
      paid: [paid],
    };
  }

  private overview(): Overview {
    const now = Date.now();
    const first = dayOf(now - (SHOWN - 1) * DAY);
    const days = new Map<string, DayLine>(Array.from({ length: SHOWN }, (_, i) => dayOf(now - (SHOWN - 1 - i) * DAY)).map((day) => [day, { day, players: 0, fresh: 0, games: 0, minutes: 0, joined: 0 }]));
    for (const row of this.sql.exec<{ day: string; players: number; fresh: number; games: number; quarters: number }>('SELECT * FROM days WHERE day >= ?', first)) {
      const day = days.get(row.day);
      if (day) Object.assign(day, { players: row.players, fresh: row.fresh, games: row.games, minutes: Math.round(row.quarters / 4) });
    }
    for (const { created } of this.sql.exec<{ created: number }>('SELECT created FROM families WHERE created >= ?', now - (SHOWN + 1) * DAY)) {
      const day = days.get(dayOf(created));
      if (day) day.joined++;
    }
    const wheres = this.wheres(now);
    const many = (where: string, ...values: (string | number)[]) => this.sql.exec<{ n: number }>(`SELECT COUNT(*) AS n FROM families WHERE ${where}`, ...values).one().n;
    return {
      now, began: this.kv.get<string>('began')!, days: [...days.values()],
      plays: this.sql.exec<{ lesson: string; level: number; n: number }>('SELECT lesson, level, SUM(times) AS n FROM plays WHERE day >= ? GROUP BY lesson, level', first)
        .toArray().map(({ lesson, level, n }) => [lesson, level as AgeGroup, n]),
      families: {
        total: many(...wheres.all), active: many(...wheres.active), quiet: many(...wheres.quiet), ending: many(...wheres.ending), over: many(...wheres.over), paid: many(...wheres.paid),
        monthly: many('plan = ?', 'monthly'), yearly: many('plan = ?', 'yearly'),
        kids: this.sql.exec<{ n: number }>('SELECT COALESCE(SUM(json_array_length(kids)), 0) AS n FROM families').one().n,
      },
    };
  }

  private families(body: Body): { total: number; families: FamilyLine[] } {
    const wheres = this.wheres(Date.now());
    const [show, ...values] = wheres[typeof body.show === 'string' && Object.hasOwn(wheres, body.show) ? (body.show as Show) : 'all'];
    const find = typeof body.find === 'string' ? body.find.trim().slice(0, 100).replace(/[\\%_]/g, '\\$&') : '';
    const where = `${show} AND (name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\')`;
    const all = [...values, ...Array.from({ length: 3 }, () => `%${find}%`)];
    const skip = typeof body.skip === 'number' && Number.isSafeInteger(body.skip) && body.skip > 0 ? body.skip : 0;
    type Row = { id: string; name: string; email: string; phone: string; created: number; trial_ends: number; plan: FamilyLine['plan']; paid_until: number | null; test: number; kids: string };
    return {
      total: this.sql.exec<{ n: number }>(`SELECT COUNT(*) AS n FROM families WHERE ${where}`, ...all).one().n,
      families: this.sql.exec<Row>(`SELECT * FROM families WHERE ${where} ORDER BY created DESC, id LIMIT ${PAGE} OFFSET ?`, ...all, skip).toArray()
        .map((r) => ({ id: r.id, name: r.name, email: r.email, phone: r.phone, created: r.created, trialEnds: r.trial_ends, plan: r.plan, paidUntil: r.paid_until, test: r.test === 1, kids: JSON.parse(r.kids) as FamilyLine['kids'] })),
    };
  }
}
