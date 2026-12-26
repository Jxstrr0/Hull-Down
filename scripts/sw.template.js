// Hull Down service worker (plan section 11, Offline): the game opens with no
// signal. scripts/make-sw.mjs fills in the three marked values after each build
// and writes the result to dist/sw.js.
//
// - Install: put every file of this version into its own cache. One the last
//   version already holds, unchanged by its fingerprint, is copied across; only
//   the rest are downloaded, so an update is small.
// - A new version waits. It takes over only when the game is next opened
//   (src/ui/offline.ts sends the message below), never in the middle of a visit.
// - Activate: delete older Hull Down caches. Only names starting `hulldown-`
//   are ever touched; other games on the same site keep theirs.
// - Fetch: answer from the cache first, and from the network for anything else.
const PREFIX = 'hulldown-'
const CACHE = '__CACHE__'
const FILES = ['__FILES__']
/** Each file's fingerprint, in the order of FILES. Kept in the cache too, for the next version to compare. */
const PRINTS = ['__PRINTS__']
const INDEX = 'sw-files.json'
const PAGE = './'
const SKIP = 'hulldown-skip-waiting'

/** Copies what has not changed out of the older caches. Returns the files still to download. */
async function carryOver(cache) {
  const left = new Set(FILES)
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue
    try {
      const old = await caches.open(name)
      const index = await old.match(INDEX)
      const prints = index ? await index.json() : {}
      for (const [at, file] of FILES.entries()) {
        if (!left.has(file) || prints[file] !== PRINTS[at]) continue
        const held = await old.match(file)
        if (!held) continue
        await cache.put(file, held)
        left.delete(file)
      }
    } catch {
      // That cache cannot be read: its files are downloaded like any other.
    }
  }
  return [...left]
}

async function install() {
  const cache = await caches.open(CACHE)
  const left = await carryOver(cache)
  await cache.addAll(left.map((file) => new Request(file, { cache: 'reload' })))
  await cache.put(INDEX, new Response(JSON.stringify(Object.fromEntries(FILES.map((file, at) => [file, PRINTS[at]])))))
}

self.addEventListener('install', (event) => {
  event.waitUntil(install())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name))),
      ),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === SKIP) self.skipWaiting()
})

async function answer(request) {
  const cache = await caches.open(CACHE)
  // The cache is keyed by address alone: a query string or a server's Vary header must not cause a miss.
  const how = { ignoreSearch: true, ignoreVary: true }
  const kept = await cache.match(request, how)
  if (kept) return kept
  // Any other address under the game opens the game. A page of its own, as the Passport's bridge is, was found above.
  return (request.mode === 'navigate' ? await cache.match(PAGE, how) : undefined) ?? fetch(request)
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  if (new URL(request.url).origin !== self.location.origin) return
  event.respondWith(answer(request))
})
