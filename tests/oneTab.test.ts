import { describe, expect, it } from 'vitest'
import { oneTab, type RawStorage } from '../src/persist/oneTab'

function browser() {
  const kept = new Map<string, string>()
  const raw: RawStorage = {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => void kept.set(key, value),
    removeItem: (key) => void kept.delete(key),
  }
  const tab = () => {
    const seen = { behind: 0, kept: [] as string[] }
    const storage = oneTab({ raw: () => raw, keys: ['career', 'designs'], kept: (key) => seen.kept.push(key), behind: () => { seen.behind++ } })
    storage.getItem('career')
    storage.getItem('designs')
    return { storage, seen }
  }
  return { kept, tab }
}

describe('two tabs on one save', () => {
  it('a tab that was left behind never writes over the newer save', () => {
    const { kept, tab } = browser()
    kept.set('career', 'first')
    const old = tab()
    const now = tab()
    now.storage.setItem('career', 'second')
    expect(() => old.storage.setItem('career', 'first again')).toThrow()
    // The plan chest is held back too: the two go together.
    expect(() => old.storage.setItem('designs', 'old')).toThrow()
    expect(kept.get('career')).toBe('second')
    expect(kept.has('designs')).toBe(false)
    expect(old.seen).toEqual({ behind: 1, kept: [] })
    expect(now.storage.check()).toBe(false)
  })

  it('a tab on its own writes as often as it likes', () => {
    const { kept, tab } = browser()
    const one = tab()
    one.storage.setItem('career', 'a')
    one.storage.setItem('career', 'b')
    one.storage.removeItem('career')
    one.storage.setItem('career', 'c')
    one.storage.setItem('other', 'x')
    expect(kept.get('career')).toBe('c')
    expect(one.seen).toEqual({ behind: 0, kept: ['career', 'career', 'career', 'career'] })
  })

  it('storage cleared under the game is not another tab', () => {
    const { kept, tab } = browser()
    const one = tab()
    one.storage.setItem('career', 'a')
    kept.clear()
    one.storage.setItem('career', 'b')
    expect(kept.get('career')).toBe('b')
  })

  it('a save the player loads goes in, whichever tab is ahead', () => {
    const { kept, tab } = browser()
    const old = tab()
    tab().storage.setItem('career', 'newer')
    old.storage.replacing(() => old.storage.setItem('career', 'loaded'))
    expect(kept.get('career')).toBe('loaded')
    expect(old.seen.behind).toBe(0)
  })
})
