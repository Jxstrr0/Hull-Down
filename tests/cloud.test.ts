import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STRINGS } from '../src/data/strings'
import { Cloud, cleanCloudCode, fingerprint, newCloudCode, readCloudState, showCloudCode } from '../src/persist/cloud'
import { savesService, type SavesService } from './savesService'

describe('cloud backup', () => {
  it('makes 16 readable characters and cleans what people type', () => {
    const code = newCloudCode()
    expect(code).toMatch(/^[2-9A-HJKMNP-Z]{16}$/)
    expect(cleanCloudCode(showCloudCode(code).toLowerCase())).toBe(code)
    expect(cleanCloudCode('K7QF-2MXP-9WCD-HT4')).toBeNull()
    expect(cleanCloudCode('O0I1-2MXP-9WCD-HT4R')).toBeNull()
    // An object with a bent toString used to throw and stop the game at launch (red-team round, 9 Dec 2026).
    expect(cleanCloudCode({ toString: 1 })).toBeNull()
    expect(readCloudState(JSON.stringify({ on: true, code: { toString: 1 } })).code).toBeNull()
    expect(cleanCloudCode(STRINGS.saves.cloud.findPlaceholder)).toBe('K7QF2MXP9WCDHT4R')
  })

  it('reads odd stored settings as off with no code', () => {
    expect(readCloudState('{"on":"yes","code":"<b>","last":-5,"fp":"zz"}')).toEqual({ code: null, on: false, last: 0, fp: '' })
    expect(readCloudState('not json')).toEqual({ code: null, on: false, last: 0, fp: '' })
    expect(readCloudState(null)).toEqual({ code: null, on: false, last: 0, fp: '' })
    expect(readCloudState('{"tries":[1,{},"zz"]}')).toEqual({ code: null, on: false, last: 0, fp: '' })
    // Settings from before 1.16.5.0 kept one print, tryFp.
    expect(readCloudState(JSON.stringify({ tryFp: fingerprint('HD1:a') })).tries).toEqual([fingerprint('HD1:a')])
  })

  it('spots a change in the copy', () => {
    expect(fingerprint('HD1:a')).not.toBe(fingerprint('HD1:b'))
    expect(fingerprint('HD1:a')).toBe(fingerprint('HD1:a'))
  })

  it('keeps the cloud code out of the save: the cloud key is not one the save code carries', async () => {
    const source = (await import('node:fs')).readFileSync(new URL('../src/persist/saveCode.ts', import.meta.url), 'utf8')
    expect(source).not.toContain('hulldown.cloud')
  })
})

describe('two devices on one cloud code', () => {
  const URL_ = 'https://saves.longlight.games/v1/hulldown/'
  const NEWER = STRINGS.saves.cloud.status.newer
  const immediate = setImmediate // the real one: the clock below is a pretend one
  let service: SavesService
  let calls: { method: string; save?: string; over?: number }[]
  let waiting: number
  /** What happens to a request on its way: the line is down, or a test steps in. */
  let line: (method: string, go: () => Promise<Response>) => Promise<Response>
  /** The device whose storage the next call sees. */
  let device: Map<string, string>
  let win: EventTarget
  let doc: EventTarget & { hidden?: boolean }

  const puts = (): (string | undefined)[] => calls.filter((c) => c.method === 'PUT').map((c) => c.save)
  const held = (code: string): string | undefined => service.held(code)?.code

  beforeEach(() => {
    service = savesService()
    calls = []
    waiting = 0
    line = (_method, go) => go()
    device = new Map()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], now: Date.UTC(2026, 11, 27) })
    win = new EventTarget()
    doc = new EventTarget()
    vi.stubGlobal('window', win)
    vi.stubGlobal('document', doc)
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => device.get(key) ?? null,
      setItem: (key: string, value: string) => void device.set(key, value),
    })
    vi.stubGlobal('fetch', async (url: string, init: { method?: string; body?: string }) => {
      const method = init.method ?? 'GET'
      const body = init.body ? (JSON.parse(init.body) as { code: string; over?: number }) : undefined
      calls.push({ method, ...(body ? { save: body.code, over: body.over } : {}) })
      waiting++
      try {
        return await line(method, () => service.fetch(url, init))
      } finally {
        waiting--
      }
    })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  /** Let everything under way finish, then move the clock on a little, so no two copies share a moment. */
  async function settle(ms = 5): Promise<void> {
    let quiet = 0
    while (quiet < 5) {
      await new Promise((done) => immediate(done))
      quiet = waiting ? 0 : quiet + 1
    }
    await vi.advanceTimersByTimeAsync(ms)
  }

  /** One device. Give it another's storage for a second tab, or the same device opened again. */
  function phone(own = new Map<string, string>()) {
    const at = { save: 'HD1:start' }
    device = own
    const mine = new EventTarget() // this page's own pagehide
    win.addEventListener = mine.addEventListener.bind(mine)
    const cloud = new Cloud({ url: URL_, key: 'k', backup: () => Promise.resolve(at.save) })
    return {
      cloud, at, own,
      async plays(save: string) {
        device = own
        at.save = save
        cloud.soon()
        await vi.advanceTimersByTimeAsync(16_000)
        await settle()
      },
      /** Plays on and puts the page away before the quiet time is up. */
      async closes(save: string) {
        device = own
        at.save = save
        cloud.soon()
        mine.dispatchEvent(new Event('pagehide'))
        await settle()
      },
    }
  }

  async function pair() {
    const a = phone()
    a.cloud.setOn(true)
    await settle()
    const code = a.cloud.state.code!
    const b = phone()
    const found = await b.cloud.find(code)
    if (!found.ok) throw new Error('no copy')
    b.cloud.adopt(code, found.savedAt, found.backup)
    return { a, b, code }
  }

  /** The other device's copy lands just before this one's next PUT does. */
  function lands(code: string, save: string): void {
    line = async (method, go) => {
      if (method !== 'PUT') return go()
      line = (_m, next) => next()
      await service.fetch(URL_ + code, { method: 'PUT', body: JSON.stringify({ savedAt: Date.now(), code: save }) })
      return go()
    }
  }
  const lost = async (method: string, go: () => Promise<Response>): Promise<Response> => {
    const answer = await go()
    if (method === 'PUT') throw new Error('answer lost')
    return answer
  }

  it('stops and asks when the copy in the cloud came from the other one', async () => {
    const { a, b, code } = await pair()
    await b.plays('HD1:further')
    await a.plays('HD1:behind')
    expect(held(code)).toBe('HD1:further')
    expect(a.cloud.there?.backup).toBe('HD1:further')
    expect(a.cloud.status()).toBe(NEWER)
    await a.plays('HD1:behind-still')
    expect(puts()).toEqual(['HD1:start', 'HD1:further'])
    a.cloud.keepMine()
    await settle()
    expect(held(code)).toBe('HD1:behind-still')
    expect(a.cloud.there).toBeNull()
    // And now the other one is asked.
    await b.plays('HD1:further-on')
    expect(b.cloud.there?.backup).toBe('HD1:behind-still')
  })

  it('one device on its own is never asked, and each send names the copy it looked at', async () => {
    const { a } = await pair()
    await a.plays('HD1:one')
    await a.plays('HD1:two')
    expect(puts()).toEqual(['HD1:start', 'HD1:one', 'HD1:two'])
    expect(a.cloud.there).toBeNull()
    const overs = calls.filter((c) => c.method === 'PUT').map((c) => c.over)
    expect(overs[0]).toBe(0)
    expect(overs.slice(1).every((o) => Number.isSafeInteger(o) && o! > 0)).toBe(true)
    // No more requests than before: a look and a send each, and the other device's restore.
    expect(calls.length).toBe(7)
  })

  it('asks when the other copy lands between the look and the send', async () => {
    const { a, code } = await pair()
    lands(code, 'HD1:further')
    await a.plays('HD1:behind')
    expect(held(code)).toBe('HD1:further')
    expect(a.cloud.there?.backup).toBe('HD1:further')
    expect(a.cloud.status()).toBe(NEWER)
    expect(puts().length).toBe(2)
  })

  it('two first copies under one code: the second asks', async () => {
    const a = phone(new Map([['k', JSON.stringify({ on: false, code: 'K7QF2MXP9WCDHT4R', last: 0, fp: '' })]]))
    lands('K7QF2MXP9WCDHT4R', 'HD1:further')
    a.cloud.setOn(true)
    await settle()
    expect(held('K7QF2MXP9WCDHT4R')).toBe('HD1:further')
    expect(a.cloud.there?.backup).toBe('HD1:further')
  })

  it('keeps this one only over the copy that was shown', async () => {
    const { a, b, code } = await pair()
    await b.plays('HD1:further')
    await a.plays('HD1:behind')
    lands(code, 'HD1:further-still')
    a.cloud.keepMine()
    await settle()
    expect(held(code)).toBe('HD1:further-still')
    expect(a.cloud.there?.backup).toBe('HD1:further-still')
    a.cloud.keepMine()
    await settle()
    expect(held(code)).toBe('HD1:behind')
    expect(a.cloud.there).toBeNull()
  })

  it('never goes round in a loop when every send is refused', async () => {
    const { a, code } = await pair()
    line = (method, go) => (method === 'PUT' ? Promise.resolve(new Response('{"error":"another copy is there"}', { status: 409 })) : go())
    const before = calls.length
    await a.plays('HD1:one')
    expect(calls.length - before).toBe(4)
    expect(a.cloud.status()).toBe(STRINGS.saves.cloud.status.failed)
    line = (_method, go) => go()
    await vi.advanceTimersByTimeAsync(61_000)
    await settle()
    expect(held(code)).toBe('HD1:one')
  })

  it('sends nothing without a look, and goes on once the cloud answers', async () => {
    const { a } = await pair()
    line = () => Promise.reject(new Error('no answer'))
    await a.plays('HD1:one')
    expect(puts()).toEqual(['HD1:start'])
    line = (_method, go) => go()
    await vi.advanceTimersByTimeAsync(61_000)
    await settle()
    expect(puts()).toEqual(['HD1:start', 'HD1:one'])
  })

  it('sends nothing while backup is off', async () => {
    const { a } = await pair()
    a.cloud.setOn(false)
    const before = calls.length
    await a.plays('HD1:one')
    await a.closes('HD1:two')
    expect(calls.length).toBe(before)
  })

  it('knows its own copy when the answer to a send was lost, even with another lost send after it', async () => {
    const { a, code } = await pair()
    line = lost
    await a.plays('HD1:one')
    expect(held(code)).toBe('HD1:one')
    // The page closes on a look from before that copy: refused, and nobody hears the answer.
    await a.closes('HD1:two')
    expect(held(code)).toBe('HD1:one')
    a.cloud.stop()
    line = (_method, go) => go()
    const again = phone(a.own)
    await again.plays('HD1:three')
    expect(held(code)).toBe('HD1:three')
    expect(again.cloud.there).toBeNull()
  })

  it('sorts out a copy sent as the page closed the next time the game opens', async () => {
    const { a, code } = await pair()
    await a.plays('HD1:one')
    line = lost
    await a.closes('HD1:two')
    expect(held(code)).toBe('HD1:two')
    a.cloud.stop()
    line = (_method, go) => go()
    const again = phone(a.own)
    await again.plays('HD1:two')
    await again.plays('HD1:three')
    expect(held(code)).toBe('HD1:three')
    expect(again.cloud.there).toBeNull()
  })

  it('keeps the print of a copy when both events of a closing page arrive together', async () => {
    const { a, code } = await pair()
    await a.plays('HD1:one')
    line = lost
    device = a.own
    a.at.save = 'HD1:two'
    a.cloud.soon()
    // One task, as a browser may fire them: hidden, then pagehide, both before the copy is built.
    doc.hidden = true
    doc.dispatchEvent(new Event('visibilitychange'))
    await a.closes('HD1:two')
    expect(held(code)).toBe('HD1:two')
    expect(readCloudState(a.own.get('k')!).tries).toEqual([fingerprint('HD1:two')])
    a.cloud.stop()
    line = (_method, go) => go()
    const again = phone(a.own)
    await again.plays('HD1:three')
    expect(held(code)).toBe('HD1:three')
    expect(again.cloud.there).toBeNull()
  })

  it('knows a closing copy that lands late, after the game was opened again', async () => {
    const { a, code } = await pair()
    await a.plays('HD1:one')
    let late: () => Promise<unknown> = () => Promise.resolve()
    line = (method, go) => {
      if (method !== 'PUT') return go()
      late = go
      return Promise.reject(new Error('page gone'))
    }
    await a.closes('HD1:two')
    a.cloud.stop()
    const again = phone(a.own)
    line = async (method, go) => {
      if (method !== 'PUT') return go()
      line = (_m, next) => next()
      await late()
      return go()
    }
    await again.plays('HD1:three')
    expect(held(code)).toBe('HD1:three')
    expect(again.cloud.there).toBeNull()
  })

  it('a closing copy never replaces one that came from the other device', async () => {
    const { a, code } = await pair()
    await a.plays('HD1:one')
    await service.fetch(URL_ + code, { method: 'PUT', body: JSON.stringify({ savedAt: Date.now(), code: 'HD1:further' }) })
    await a.closes('HD1:behind')
    expect(held(code)).toBe('HD1:further')
    // Only put aside, not closed: a while later it looks, and asks.
    await vi.advanceTimersByTimeAsync(16_000)
    await settle()
    expect(a.cloud.there?.backup).toBe('HD1:further')
  })

  it('takes a second tab and a double tap for the same phone', async () => {
    const { a, code } = await pair()
    await a.plays('HD1:one')
    const tab = phone(a.own)
    await tab.plays('HD1:two')
    await a.closes('HD1:three')
    await vi.advanceTimersByTimeAsync(16_000)
    await settle()
    expect(held(code)).toBe('HD1:three')
    a.cloud.now()
    a.cloud.now()
    await settle()
    await vi.advanceTimersByTimeAsync(16_000)
    await settle()
    expect(a.cloud.there).toBeNull()
    expect(tab.cloud.there).toBeNull()
    expect(a.cloud.status()).not.toBe(NEWER)
  })

  it('sends without a time when the copy up there gives none', async () => {
    const { a, code } = await pair()
    line = async (method, go) => {
      const answer = await go()
      if (method === 'PUT' || !answer.ok) return answer
      const { savedAt, code: save } = (await answer.json()) as { savedAt: number; code: string }
      return new Response(JSON.stringify({ savedAt, code: save }))
    }
    await a.plays('HD1:one')
    expect(held(code)).toBe('HD1:one')
    expect(calls.at(-1)).toEqual({ method: 'PUT', save: 'HD1:one', over: undefined })
  })

  it('sends nothing more once it is stopped', async () => {
    const { a } = await pair()
    a.cloud.stop()
    await a.plays('HD1:one')
    expect(puts()).toEqual(['HD1:start'])
  })
})
