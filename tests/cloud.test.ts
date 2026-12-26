import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STRINGS } from '../src/data/strings'
import { Cloud, cleanCloudCode, fingerprint, newCloudCode, readCloudState, showCloudCode } from '../src/persist/cloud'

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
  const URL_ = 'https://saves.test/'
  /** The Worker, and what each device keeps. */
  let copies: Map<string, { savedAt: number; code: string }>
  let puts: string[]
  let down: boolean
  /** The device whose storage the next call sees. */
  let device: Map<string, string>

  beforeEach(() => {
    copies = new Map()
    puts = []
    down = false
    device = new Map()
    vi.useFakeTimers()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => device.get(key) ?? null,
      setItem: (key: string, value: string) => void device.set(key, value),
    })
    vi.stubGlobal('fetch', (url: string, init: { method?: string; body?: string }) => {
      if (down) return Promise.reject(new Error('no answer'))
      const key = url.slice(URL_.length)
      if (init.method === 'PUT') {
        const body = JSON.parse(init.body!) as { savedAt: number; code: string }
        copies.set(key, body)
        puts.push(body.code)
        return Promise.resolve(new Response('{}'))
      }
      const held = copies.get(key)
      return Promise.resolve(held ? new Response(JSON.stringify(held)) : new Response('', { status: 404 }))
    })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function phone() {
    const own = new Map<string, string>()
    const at = { save: 'start' }
    device = own
    const cloud = new Cloud({ url: URL_, key: 'k', backup: () => Promise.resolve(at.save) })
    return {
      cloud, at,
      async plays(save: string) {
        device = own
        at.save = save
        cloud.soon()
        await vi.advanceTimersByTimeAsync(16_000)
      },
    }
  }

  async function pair() {
    const a = phone()
    a.cloud.setOn(true)
    await vi.advanceTimersByTimeAsync(0)
    const code = a.cloud.state.code!
    const b = phone()
    const found = await b.cloud.find(code)
    if (!found.ok) throw new Error('no copy')
    b.cloud.adopt(code, found.savedAt, found.backup)
    return { a, b, code }
  }

  it('stops and asks when the copy in the cloud came from the other one', async () => {
    const { a, b, code } = await pair()
    await b.plays('further')
    await a.plays('behind')
    expect(copies.get(code)!.code).toBe('further')
    expect(a.cloud.there?.backup).toBe('further')
    expect(a.cloud.status()).toBe(STRINGS.saves.cloud.status.newer)
    await a.plays('behind still')
    expect(puts).toEqual(['start', 'further'])
    a.cloud.keepMine()
    await vi.advanceTimersByTimeAsync(0)
    expect(copies.get(code)!.code).toBe('behind still')
    expect(a.cloud.there).toBeNull()
    // And now the other one is asked.
    await b.plays('further on')
    expect(b.cloud.there?.backup).toBe('behind still')
  })

  it('one device on its own is never asked', async () => {
    const { a } = await pair()
    await a.plays('one')
    await a.plays('two')
    expect(puts).toEqual(['start', 'one', 'two'])
    expect(a.cloud.there).toBeNull()
  })

  it('sends nothing without a look, and goes on once the cloud answers', async () => {
    const { a } = await pair()
    down = true
    await a.plays('one')
    expect(puts).toEqual(['start'])
    down = false
    await vi.advanceTimersByTimeAsync(61_000)
    expect(puts).toEqual(['start', 'one'])
  })

  it('knows its own copy when the answer to a send was lost', async () => {
    const { a, code } = await pair()
    const send = globalThis.fetch
    vi.stubGlobal('fetch', async (url: string, init: { method?: string }) => {
      const answer = await send(url, init)
      if (init.method === 'PUT') throw new Error('answer lost')
      return answer
    })
    await a.plays('one')
    expect(copies.get(code)!.code).toBe('one')
    vi.stubGlobal('fetch', send)
    await a.plays('two')
    await vi.advanceTimersByTimeAsync(61_000)
    expect(copies.get(code)!.code).toBe('two')
    expect(a.cloud.there).toBeNull()
  })

  it('sends nothing more once it is stopped', async () => {
    const { a } = await pair()
    a.cloud.stop()
    await a.plays('one')
    expect(puts).toEqual(['start'])
  })
})
