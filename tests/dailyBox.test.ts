import { describe, expect, it } from 'vitest'
import { BASELINE_SPEC } from '../src/data/baseline'
import { createDaily } from '../src/office/dailyBox'
import { CAREER_KEY } from '../src/persist/careerStore'
import { DAILY_KEY } from '../src/persist/dailyStore'

// The start screen's Challenge of the day button switches the challenge on;
// Continue switches it off. Neither may touch anything but the challenge's own key.
describe('switching the challenge on and off', () => {
  const kept = new Map([[CAREER_KEY, 'a career']])
  const written: string[] = []
  const storage = {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => {
      written.push(key)
      kept.set(key, value)
    },
    removeItem: (key: string) => {
      written.push(key)
      kept.delete(key)
    },
  }
  const make = () => createDaily({ storage, spec: () => BASELINE_SPEC, changed: () => undefined, redraw: () => undefined })

  it('writes its own key only, and stays as it was left', () => {
    const daily = make()
    expect(daily.on()).toBe(false)
    daily.start()
    daily.start()
    expect(daily.on()).toBe(true)
    expect(make().on()).toBe(true)
    daily.stop()
    expect(make().on()).toBe(false)
    expect(written).toEqual([DAILY_KEY, DAILY_KEY])
    expect(kept.get(CAREER_KEY)).toBe('a career')
  })
})
