import { sha256 } from './account.ts';
import type { Account, Answer, Body } from './account.ts';

export { Account } from './account.ts';

interface Env { ACCOUNTS: DurableObjectNamespace<Account>; ASSETS: Fetcher }

const COOKIE = '__Host-spelltune';
const MAX_AGE = 90 * 86400;

function reply({ status, body, token }: Answer, account?: string) {
  const headers = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  if (token !== undefined) headers.append('set-cookie', `${COOKIE}=${token ? `${account}.${token}` : ''}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${token ? MAX_AGE : 0}`);
  return new Response(JSON.stringify(body), { status, headers });
}
const no = (status: number, error: string) => reply({ status, body: { error } });

/** The website is served as plain files; only /api/ comes here. */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    // only our own pages may ask, and only with a small JSON message
    if (request.method !== 'POST') return no(405, 'Not found.');
    if (request.headers.get('origin') !== url.origin) return no(403, 'Please open Spelltune and try again.');
    if (Number(request.headers.get('content-length') ?? Infinity) > 60_000) return no(413, 'That is too much to save.');
    let body: Body;
    try {
      const raw: unknown = await request.json();
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('not an object');
      body = raw as Body;
    } catch {
      return no(400, 'That did not come through. Please try again.');
    }

    const what = url.pathname.slice('/api/'.length);
    if (what === 'signup' || what === 'signin' || what === 'reset') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (email.length > 200 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) return no(400, 'Please check your email address.');
      const address = env.ACCOUNTS.getByName(`ip:${await sha256(`${what}:${request.headers.get('cf-connecting-ip') ?? ''}`)}`);
      if (!(await address.allow(what === 'signup' ? 60 : 200))) return no(429, 'Too many tries from this network. Please try again in an hour.');
      const id = env.ACCOUNTS.idFromName(`parent:${email}`);
      const account = env.ACCOUNTS.get(id);
      const answer = what === 'signup' ? await account.signUp(email, body) : what === 'signin' ? await account.signIn(body) : await account.reset(body);
      return reply(answer as Answer, id.toString());
    }

    const [, account, token] = request.headers.get('cookie')?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})\\.([0-9a-f]{64})`)) ?? [];
    if (!account) return no(401, 'Please sign in.');
    let id: DurableObjectId;
    try {
      id = env.ACCOUNTS.idFromString(account);
    } catch {
      return reply({ status: 401, body: { error: 'Please sign in.' }, token: '' });
    }
    return reply((await env.ACCOUNTS.get(id).act(what, token, body)) as Answer, account);
  },
} satisfies ExportedHandler<Env>;
