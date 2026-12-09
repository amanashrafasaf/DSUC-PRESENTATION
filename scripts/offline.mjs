import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { relative, join } from 'node:path';

const paths = (await readdir('out', { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && !entry.name.endsWith('.map') && entry.name !== 'sw.js')
  .map(entry => '/' + relative('out', join(entry.parentPath, entry.name)));
const hash = createHash('sha256');
for (const path of paths.sort()) hash.update(await readFile(`out${path}`));
const version = hash.digest('hex').slice(0,16);
await writeFile('out/sw.js', `
const CACHE = 'beyond-zero-${version}';
const FILES = ${JSON.stringify(['/', '/notes/', ...paths])};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('beyond-zero-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname === '/sw.js') return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(request, { ignoreSearch: true }).then(hit => hit || caches.match('/'))));
    return;
  }
  event.respondWith(caches.match(request).then(hit => hit || fetch(request)));
});
`);
