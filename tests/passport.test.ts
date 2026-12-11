// The Longlight Passport stamp (src/persist/passport.ts): headline numbers from the career, never a
// name or the seed, in a stamp the Passport's rules accept (the kit's makeStamp returns null otherwise).
import { createHash } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BASELINE_SPEC } from '../src/data/baseline'
import { PASSPORT_LIMITS } from '../src/passportStamp'
import { PASSPORT_GAME, PASSPORT_KEY, careerStamp, keepStamp, tendersDecided } from '../src/persist/passport'
import { CAREER_KEY } from '../src/persist/careerStore'
import { buildPrototype, enterTender, newCareer, type Career } from '../src/sim/career/career'
import { readRepoFile } from './helpers'

const VERSION = readRepoFile('VERSION').trim()
const SEED = 424242

/** A career whose first tender the army has decided. */
function decided(): Career {
  return enterTender(buildPrototype(newCareer(SEED), BASELINE_SPEC), 1)
}

/** A bureau three tenders in, with tanks in service, an upgrade and orders from abroad, all with names. */
function seasoned(): Career {
  const base = decided()
  const tank = { designation: 'T-91 Secret', name: 'Typed Design Name', years: 7, upgrades: [{}, {}] }
  const sale = { customer: 'someone', designation: 'T-91E Secret', tanks: 40, feeKr: 9, variant: null, trial: null }
  return { ...base, tenderNo: 2, adopted: [tank, { ...tank, years: 3, upgrades: [] }], sales: [sale] } as unknown as Career
}

describe('Longlight Passport stamp', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('is not made before the first tender is decided, so a new career never wipes a stamp', () => {
    expect(careerStamp(null, VERSION)).toBeNull()
    expect(careerStamp(buildPrototype(newCareer(SEED), BASELINE_SPEC), VERSION)).toBeNull()
  })

  it('is a valid stamp once a tender is decided', () => {
    const stamp = careerStamp(decided(), VERSION)!
    expect(stamp).not.toBeNull()
    expect(stamp.v).toBe(1)
    expect(stamp.game).toBe(PASSPORT_GAME)
    expect(stamp.game).toBe('hulldown')
    expect(stamp.ver).toBe(VERSION)
    expect(stamp.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(stamp.stats.length).toBeGreaterThanOrEqual(1)
    expect(stamp.stats.length).toBeLessThanOrEqual(PASSPORT_LIMITS.stats)
    expect(stamp.stats[0]).toMatchObject({ id: 'tenders', value: 1 })
    expect((stamp.headline ?? '').length).toBeLessThanOrEqual(PASSPORT_LIMITS.headline)
    expect(new TextEncoder().encode(JSON.stringify(stamp)).length).toBeLessThanOrEqual(PASSPORT_LIMITS.jsonBytes)
  })

  it('counts the bureau\'s headline numbers, and keeps numbers as numbers', () => {
    const career = seasoned()
    expect(tendersDecided(career)).toBe(3)
    const stamp = careerStamp(career, VERSION)!
    expect(Object.fromEntries(stamp.stats.map((s) => [s.id, s.value]))).toEqual({
      tenders: 3, tenders_won: 2, service_years: 10, export_orders: 1, upgrades: 2,
    })
    for (const stat of stamp.stats) expect(typeof stat.value, stat.id).toBe('number')
    expect(stamp.headline).toMatch(/\d{4}$/)
  })

  it('carries nothing personal: no seed, no design names, no designations, no save data', () => {
    const text = JSON.stringify(careerStamp(seasoned(), VERSION))
    for (const banned of [String(SEED), 'Secret', 'Typed Design Name', 'someone', BASELINE_SPEC.name, 'seed', 'spec', 'prototypes']) {
      expect(text, banned).not.toContain(banned)
    }
    expect(Object.keys(JSON.parse(text)).sort()).toEqual(['game', 'headline', 'stats', 'updated', 'v', 'ver'])
  })

  it('is kept under its own key inside the game\'s prefix, apart from the career', () => {
    expect(PASSPORT_KEY).toBe('hulldown.passport')
    expect(PASSPORT_KEY).not.toBe(CAREER_KEY)
    const map = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) })
    keepStamp(buildPrototype(newCareer(SEED), BASELINE_SPEC))
    expect(map.size).toBe(0)
    keepStamp(decided())
    expect([...map.keys()]).toEqual([PASSPORT_KEY])
    expect(JSON.parse(map.get(PASSPORT_KEY)!).game).toBe('hulldown')
  })

  it('never stops the game when the browser will not keep it', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('full') } })
    expect(() => keepStamp(decided())).not.toThrow()
  })
})

describe('Longlight Passport bridge page', () => {
  const page = readRepoFile('public/passport-stamp.html')

  it('reads this game\'s stamp key', () => {
    expect(page).toContain('<meta name="llp-stamp-key" content="hulldown.passport">')
  })

  it('still runs: its script matches the fingerprint its policy allows', () => {
    const script = /<script>([\s\S]*?)<\/script>/.exec(page)?.[1] ?? ''
    const allowed = /'sha256-([^']+)'/.exec(page)?.[1]
    expect(createHash('sha256').update(script).digest('base64')).toBe(allowed)
  })
})
