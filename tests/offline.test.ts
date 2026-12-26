import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SKIP_MESSAGE, installWay } from '../src/ui/offline'
import { ROOT, readRepoFile } from './helpers'

// Offline play (plan section 11): a service worker with caches starting
// `hulldown-` that deletes only its own. These tests run the real worker file
// against a pretend browser.

interface MakeSw {
  precacheList: (files: string[]) => string[]
  cacheName: (version: string, fingerprint: string) => string
  workerSource: (template: string, cache: string, files: string[], prints: string[]) => string
}

const SCRIPT = join(ROOT, 'scripts/make-sw.mjs')
const load = async (): Promise<MakeSw> => (await import(/* @vite-ignore */ SCRIPT)) as MakeSw

const ORIGIN = 'https://game.test'
const CACHE = 'hulldown-0.0.0.0-abc'
const FILES = ['./', 'assets/index-1.js', 'audio/gun.mp3', 'passport-stamp.html']
const PRINTS = ['p1', 'p2', 'p3', 'p4']

interface FakeRequest {
  url: string
  method: string
  mode: string
}

type Listener = (event: Record<string, unknown>) => void

/** The worker, built and started in a pretend browser that already holds some caches. */
async function boot(existing: string[], held: Record<string, Record<string, unknown>> = {}) {
  const { workerSource } = await load()
  const source = workerSource(readRepoFile('scripts/sw.template.js'), CACHE, FILES, PRINTS)
  const stores = new Map<string, Map<string, unknown>>(existing.map((name) => [name, new Map(Object.entries(held[name] ?? {}))]))
  const listeners = new Map<string, Listener>()
  const fetched: string[] = []
  const downloaded: string[] = []
  let skipped = 0
  const key = (request: FakeRequest | string): string =>
    new URL(typeof request === 'string' ? request : request.url, `${ORIGIN}/`).pathname

  const caches = {
    open: async (name: string) => {
      if (!stores.has(name)) stores.set(name, new Map())
      const store = stores.get(name)!
      return {
        addAll: async (requests: FakeRequest[]) => {
          for (const request of requests) {
            downloaded.push(key(request))
            store.set(key(request), `kept ${key(request)}`)
          }
        },
        put: async (request: FakeRequest | string, response: unknown) => void store.set(key(request), response),
        match: async (request: FakeRequest | string) => store.get(key(request)),
      }
    },
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
  }
  const self = {
    location: { origin: ORIGIN },
    addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
    skipWaiting: () => {
      skipped += 1
    },
  }
  const fetch = async (request: FakeRequest) => {
    fetched.push(request.url)
    return `network ${request.url}`
  }
  class Request {
    url: string
    constructor(url: string) {
      this.url = new URL(url, `${ORIGIN}/`).href
    }
  }
  new Function('self', 'caches', 'fetch', 'Request', source)(self, caches, fetch, Request)

  /** Fire an event and wait for whatever the worker asked the browser to wait for. */
  const fire = async (type: string, extra: Record<string, unknown> = {}) => {
    let waited: Promise<unknown> | undefined
    let reply: Promise<unknown> | undefined
    listeners.get(type)?.({
      ...extra,
      waitUntil: (work: Promise<unknown>) => (waited = work),
      respondWith: (work: Promise<unknown>) => (reply = work),
    })
    await waited
    return reply === undefined ? undefined : await reply
  }
  const get = (path: string, mode = 'no-cors', method = 'GET') =>
    fire('fetch', { request: { url: new URL(path, `${ORIGIN}/`).href, method, mode } })

  return { stores, fetched, downloaded, fire, get, skipped: () => skipped }
}

describe('service worker', () => {
  it('keeps every file of this version when it installs', async () => {
    const sw = await boot([])
    await sw.fire('install')
    expect([...sw.stores.get(CACHE)!.keys()]).toEqual(['/', '/assets/index-1.js', '/audio/gun.mp3', '/passport-stamp.html', '/sw-files.json'])
  })

  it('downloads only what has changed since the last version', async () => {
    const last = 'hulldown-0.0.0.0-old'
    const prints = { './': 'other', 'assets/index-1.js': 'p2', 'audio/gun.mp3': 'p3' }
    const sw = await boot([last], {
      [last]: { '/': 'old page', '/assets/index-1.js': 'old script', '/sw-files.json': new Response(JSON.stringify(prints)) },
    })
    await sw.fire('install')
    // The page changed, the sound went missing from the old cache and the bridge page is new to it.
    expect(sw.downloaded).toEqual(['/', '/audio/gun.mp3', '/passport-stamp.html'])
    expect(sw.stores.get(CACHE)!.get('/assets/index-1.js')).toBe('old script')
    expect(await (sw.stores.get(CACHE)!.get('/sw-files.json') as Response).json()).toEqual(Object.fromEntries(FILES.map((file, at) => [file, PRINTS[at]])))
  })

  it('downloads everything over a version that kept no fingerprints, or a cache it cannot read', async () => {
    const sw = await boot(['hulldown-0.0.0.0-old', 'hulldown-0.0.0.0-bad'], {
      'hulldown-0.0.0.0-old': { '/': 'old page' }, 'hulldown-0.0.0.0-bad': { '/sw-files.json': new Response('<b>') },
    })
    await sw.fire('install')
    expect(sw.downloaded).toEqual(['/', '/assets/index-1.js', '/audio/gun.mp3', '/passport-stamp.html'])
  })

  it('does not take over by itself: a new version waits', async () => {
    const sw = await boot([])
    await sw.fire('install')
    await sw.fire('activate')
    expect(sw.skipped()).toBe(0)
    await sw.fire('message', { data: 'something else' })
    expect(sw.skipped()).toBe(0)
    await sw.fire('message', { data: SKIP_MESSAGE })
    expect(sw.skipped()).toBe(1)
  })

  it('deletes only older Hull Down caches', async () => {
    const sw = await boot(['hulldown-0.0.0.0-old', 'lombard-v3', 'another-game', 'hull', CACHE])
    await sw.fire('activate')
    expect([...sw.stores.keys()].sort()).toEqual(['another-game', 'hull', CACHE, 'lombard-v3'])
  })

  it('answers from the cache without the network', async () => {
    const sw = await boot([])
    await sw.fire('install')
    expect(await sw.get('/audio/gun.mp3')).toBe('kept /audio/gun.mp3')
    expect(await sw.get('/assets/index-1.js?v=2')).toBe('kept /assets/index-1.js')
    expect(sw.fetched).toEqual([])
  })

  it('opens the page for any visit to the game', async () => {
    const sw = await boot([])
    await sw.fire('install')
    expect(await sw.get('/?from=home', 'navigate')).toBe('kept /')
    expect(await sw.get('/anywhere', 'navigate')).toBe('kept /')
  })

  it('opens the Passport bridge as itself, not as the game', async () => {
    const sw = await boot([])
    await sw.fire('install')
    expect(await sw.get('/passport-stamp.html?to=x', 'navigate')).toBe('kept /passport-stamp.html')
  })

  it('goes to the network for a file it does not hold', async () => {
    const sw = await boot([])
    await sw.fire('install')
    expect(await sw.get('/assets/new-2.js')).toBe(`network ${ORIGIN}/assets/new-2.js`)
  })

  it('leaves other sites and anything but a plain read alone', async () => {
    const sw = await boot([])
    await sw.fire('install')
    expect(await sw.fire('fetch', { request: { url: 'https://elsewhere.test/a.js', method: 'GET', mode: 'cors' } })).toBeUndefined()
    expect(await sw.get('/audio/gun.mp3', 'cors', 'POST')).toBeUndefined()
  })
})

describe('service worker build', () => {
  it('lists what to keep: the page, and no build notes, old fonts or itself', async () => {
    const { precacheList } = await load()
    expect(
      precacheList(['index.html', 'sw.js', '.vite/manifest.json', 'assets/a.woff', 'assets/a.woff2', 'assets/index.js', 'audio/gun.mp3']),
    ).toEqual(['./', 'assets/a.woff2', 'assets/index.js', 'audio/gun.mp3'])
  })

  it('names its cache with the Hull Down prefix', async () => {
    const { cacheName } = await load()
    expect(cacheName('0.17.3.0', 'abcd1234')).toBe('hulldown-0.17.3.0-abcd1234')
  })

  it('fills in the template', async () => {
    const { workerSource } = await load()
    const source = workerSource(readRepoFile('scripts/sw.template.js'), CACHE, FILES, PRINTS)
    expect(source).toContain(`const PRINTS = ${JSON.stringify(PRINTS)}`)
    expect(source).toContain(`const CACHE = "${CACHE}"`)
    expect(source).toContain(`const FILES = ${JSON.stringify(FILES)}`)
    expect(source).not.toContain('__')
  })

  it('runs after every build', () => {
    const scripts = (JSON.parse(readRepoFile('package.json')) as { scripts: Record<string, string> }).scripts
    expect(scripts.postbuild).toContain('scripts/make-sw.mjs')
  })
})

describe('home screen', () => {
  const manifest = JSON.parse(readRepoFile('public/manifest.webmanifest')) as {
    name: string
    start_url: string
    scope: string
    display: string
    icons: { src: string; sizes: string; purpose: string }[]
  }

  it('has a manifest the page links to', () => {
    const page = readRepoFile('index.html')
    expect(page).toContain('rel="manifest" href="/manifest.webmanifest"')
    expect(page).toContain('rel="apple-touch-icon" href="/icons/apple-touch-icon.png"')
    expect(existsSync(join(ROOT, 'public/icons/apple-touch-icon.png'))).toBe(true)
  })

  it('opens the game on its own, from wherever it is hosted', () => {
    expect(manifest.name).toBe('Hull Down')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('./')
    expect(manifest.scope).toBe('./')
  })

  it('has the icons a phone asks for, and each is a real file', () => {
    expect(manifest.icons.map((icon) => icon.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']))
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true)
    for (const icon of manifest.icons) expect(existsSync(join(ROOT, 'public', icon.src))).toBe(true)
  })

  it('picks the way to add the game that the browser allows', () => {
    expect(installWay({ standalone: true, canPrompt: true, iphone: false })).toBe('installed')
    expect(installWay({ standalone: false, canPrompt: true, iphone: false })).toBe('prompt')
    expect(installWay({ standalone: false, canPrompt: false, iphone: true })).toBe('iphone')
    expect(installWay({ standalone: false, canPrompt: false, iphone: false })).toBe('menu')
  })
})
