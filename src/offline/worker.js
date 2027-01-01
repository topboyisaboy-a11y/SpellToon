// The helper that lets SpellTune open and play without internet. tools/offline.ts writes it to /sw.js at each build.
// Everything in the list is kept under "address?fingerprint", so a file that changes is fetched again and the old one is dropped.
// To switch offline play off everywhere, publish an /sw.js that deletes the caches and calls registration.unregister().
const BUILD = '__BUILD__';
const STORE = 'spelltune';
const LIST = '/offline.json';
const BEFORE = '/offline-before.json'; // the list of the version before, for a page that is still open

const keyOf = (list, path) => `${path}?${list.files[path][0]}`;
const readList = async (store, name) => { const kept = await store.match(name); return kept ? kept.json() : null; };
let lists = null;
function known() {
  lists ??= caches.open(STORE).then((store) => Promise.all([readList(store, LIST), readList(store, BEFORE)]))
    .then((both) => { const found = both.filter(Boolean); if (!found.length) lists = null; return found; });
  return lists;
}
/** An address that does not exist is answered with the home page; that must never be kept as a sound or a picture. */
const isGood = (path, response) => response.status === 200 && (path === '/' || !(response.headers.get('content-type') ?? '').includes('text/html'));

self.addEventListener('install', (event) => event.waitUntil((async () => {
  const store = await caches.open(STORE);
  const fresh = await (await fetch(LIST, { cache: 'no-store' })).json();
  if (fresh.build !== BUILD) throw new Error('between two versions'); // the browser tries again later
  await Promise.all(fresh.core.map(async (path) => {
    if (await store.match(keyOf(fresh, path))) return;
    const response = await fetch(path, { cache: 'no-cache' });
    if (!isGood(path, response)) throw new Error(path);
    await store.put(keyOf(fresh, path), response);
  }));
  const old = await readList(store, LIST);
  if (old && old.build !== BUILD) await store.put(BEFORE, Response.json(old));
  await store.put(LIST, Response.json(fresh));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (event) => event.waitUntil((async () => {
  lists = null;
  const store = await caches.open(STORE);
  const [fresh, old] = await known();
  const keep = new Set([LIST, BEFORE, ...Object.keys(fresh.files).map((path) => keyOf(fresh, path)), ...(old ? old.core.map((path) => keyOf(old, path)) : [])]);
  await Promise.all((await store.keys()).map((request) => { const { pathname, search } = new URL(request.url); return keep.has(decodeURIComponent(pathname) + search) || store.delete(request); }));
  await self.clients.claim();
})()));

/** Sound players ask for a piece of a file, and Safari only plays if it gets exactly that piece. */
async function piece(response, range) {
  const asked = /^bytes=(\d*)-(\d*)$/.exec(range ?? '');
  if (!asked || (!asked[1] && !asked[2])) return response;
  const whole = await response.arrayBuffer();
  const size = whole.byteLength;
  const start = asked[1] ? Number(asked[1]) : Math.max(0, size - Number(asked[2]));
  const end = asked[1] && asked[2] ? Math.min(Number(asked[2]), size - 1) : size - 1;
  if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  return new Response(whole.slice(start, end + 1), { status: 206, headers: {
    'content-type': response.headers.get('content-type') ?? 'application/octet-stream', 'accept-ranges': 'bytes',
    'content-range': `bytes ${start}-${end}/${size}`, 'content-length': String(end - start + 1),
  } });
}

async function keptFile(event, path) {
  const [fresh, old] = await known();
  const list = fresh?.files[path] ? fresh : old?.files[path] ? old : null;
  if (!list) return fetch(event.request);
  const store = await caches.open(STORE);
  const key = keyOf(list, path);
  let response = await store.match(key);
  if (!response) {
    response = await fetch(path, { cache: 'no-cache' }); // the whole file, even when a piece was asked for
    if (isGood(path, response)) event.waitUntil(store.put(key, response.clone()).catch(() => {})); // a full phone still plays
  }
  return piece(response, event.request.headers.get('range'));
}

/** Pages come from the internet when it answers quickly, so a new version shows at once. Otherwise the kept one opens. */
async function page(event) {
  const online = fetch(event.request);
  const slow = new Promise((resolve) => setTimeout(resolve, 3000, null));
  const quick = await Promise.race([online.catch(() => null), slow]);
  if (quick && quick.status < 500) return quick;
  const [fresh] = await known();
  const kept = fresh && await (await caches.open(STORE)).match(keyOf(fresh, '/'));
  return kept ?? online;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== location.origin || pathname.startsWith('/api/') || pathname === LIST) return;
  if (request.mode === 'navigate') event.respondWith(page(event));
  else {
    let path = pathname;
    try { path = decodeURIComponent(pathname); } catch { /* not one of ours */ }
    event.respondWith(keptFile(event, path));
  }
});
