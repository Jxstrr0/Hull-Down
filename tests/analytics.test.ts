import { describe, expect, it } from 'vitest'
import { ANALYTICS } from '../src/data/analytics'
import { storedSave } from '../src/persist/backup'
import { bareUrl, clean, countsOn, countsWanted, deviceFacts, goodName, onItch, setCountsOn } from '../src/ui/analytics'
import { readRepoFile } from './helpers'

// Anonymous play counts (1.12.0.0): only plain facts leave, only from the live
// game, never on itch.io, never once switched off, and the switch is no save.

/** A storage made of a map, with the calls the switch uses. */
function memory(start: Record<string, string> = {}) {
  const map = new Map(Object.entries(start))
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
  }
}

describe('play counts', () => {
  it('let through plain numbers, true or false and short words only', () => {
    expect(clean({ load_s: 1.4, first: true, how: 'continue', year: 1981 })).toEqual({ load_s: 1.4, first: true, how: 'continue', year: 1981 })
    expect(clean({ bad: Number.NaN, inf: Number.POSITIVE_INFINITY, obj: { a: 1 }, list: [1], nil: null })).toEqual({})
    // Keys: lower-case letters and _ only, at most 24.
    expect(clean({ Name: 'x', 'a-b': 1, toolongkeytoolongkeytoolong: 1, ok_key: 2 })).toEqual({ ok_key: 2 })
    // Words: letters, digits, spaces and . : + - _ only, 1 to 40 long. A save code or a typed name with marks never passes.
    expect(clean({ code: 'HD1:abc/def=', name: '<b>Tank</b>', long: 'x'.repeat(41), empty: '', short: 'mk 2.1' })).toEqual({ short: 'mk 2.1' })
    expect(clean(null)).toEqual({})
    expect(clean('words')).toEqual({})
  })

  it('take only lower-case names, or PostHog’s own $ names', () => {
    for (const name of ['$pageview', '$pageleave', 'game_ready', 'game_started', 'tender_decided']) expect(goodName(name), name).toBe(true)
    for (const name of ['', 'Game', 'game-ready', 'a1', '$$x', 'x'.repeat(33)]) expect(goodName(name), name).toBe(false)
  })

  it('are on only at the live address, never on itch.io, and never once switched off', () => {
    expect(countsOn('hulldown.longlight.games', true)).toBe(true)
    expect(countsOn('hulldown.longlight.games', false)).toBe(false)
    for (const host of ['localhost', '127.0.0.1', 'jxstrr0.github.io', 'longlight.games', 'hulldown.longlight.games.evil.test', 'html-classic.itch.zone']) {
      expect(countsOn(host, true), host).toBe(false)
    }
    for (const host of ['itch.io', 'kelbo.itch.io', 'html-classic.itch.zone', 'v6p9d9t4.ssl.hwcdn.net']) expect(onItch(host), host).toBe(true)
    for (const host of ['hulldown.longlight.games', 'notitch.io.example', 'switch.example']) expect(onItch(host), host).toBe(false)
  })

  it('remember Off on this phone, and store nothing while On', () => {
    const store = memory()
    expect(countsWanted(store)).toBe(true)
    setCountsOn(false, store)
    expect(store.map.get(ANALYTICS.key)).toBe('off')
    expect(countsWanted(store)).toBe(false)
    setCountsOn(true, store)
    expect(store.map.size).toBe(0)
    expect(countsWanted(store)).toBe(true)
    // A storage that can't be read counts as on, and the switch never throws.
    const broken = { getItem: () => { throw new Error('no') }, setItem: () => { throw new Error('no') }, removeItem: () => { throw new Error('no') } }
    expect(countsWanted(broken)).toBe(true)
    expect(() => setCountsOn(false, broken)).not.toThrow()
  })

  it('keep the switch out of every save', () => {
    expect(ANALYTICS.key.startsWith('hulldown.')).toBe(true)
    const store = memory({ [ANALYTICS.key]: 'off' })
    // The save file (what the save code, the backup file, the slots and the cloud copy are made from) holds career and designs only.
    expect(JSON.stringify(storedSave(store))).not.toContain('analytics')
    for (const file of ['src/persist/saveCode.ts', 'src/persist/slots.ts', 'src/persist/backup.ts', 'src/persist/cloud.ts', 'src/office/savesTab.ts']) {
      expect(readRepoFile(file), file).not.toContain('analytics')
    }
  })

  it('cut an address to its path and name the device plainly', () => {
    expect(bareUrl('https://example.com/a/b?q=secret#x')).toBe('https://example.com/a/b')
    expect(bareUrl('')).toBe('')
    const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
    expect(deviceFacts(iphone)).toEqual({ $device_type: 'Mobile', $os: 'iOS', $browser: 'Safari' })
    const windows = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0'
    expect(deviceFacts(windows)).toEqual({ $device_type: 'Desktop', $os: 'Windows', $browser: 'Microsoft Edge' })
  })

  it('send to PostHog by hand: no SDK, no cookies, no id', () => {
    const source = readRepoFile('src/ui/analytics.ts')
    expect(source).toContain("credentials: 'omit'")
    expect(source).toContain("'$posthog_cookieless'")
    expect(source).toContain('$process_person_profile: false')
    expect(source).not.toMatch(/posthog-js|array\.js|session_recording|\$autocapture/)
    expect(JSON.parse(readRepoFile('package.json')).dependencies).not.toHaveProperty('posthog-js')
  })
})
