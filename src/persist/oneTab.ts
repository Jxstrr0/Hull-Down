// The browser's storage, held so that two tabs cannot undo each other. Each
// tab keeps the career and the plan chest in memory and writes the whole of
// them, so a tab left open would put its old career over the newer one. Here
// a tab remembers what it last read or wrote. When what is stored is something
// else, another tab has moved on: this one stops writing, and says so.
import type { KeyValue } from './designs'

export interface RawStorage extends KeyValue {
  removeItem(key: string): void
}

export interface OneTab extends RawStorage {
  /** Look for a newer save now. True when this tab has fallen behind. */
  check(): boolean
  /** Write a save the player asked to put in place of what is here, whichever tab is ahead. */
  replacing<T>(write: () => T): T
}

export interface OneTabOptions {
  /** The browser's storage. Reaching for it can fail, so it is asked for each time. */
  raw: () => RawStorage
  /** The keys written whole from memory. */
  keys: readonly string[]
  /** Something new has been kept under one of them. */
  kept: (key: string) => void
  /** Another tab has moved on. Told once. */
  behind: () => void
}

export function oneTab({ raw, keys, kept, behind }: OneTabOptions): OneTab {
  const seen = new Map<string, string | null>()
  let stale = false
  let forced = false

  const check = (): boolean => {
    if (stale) return true
    for (const [key, text] of seen) {
      const now = raw().getItem(key)
      // Nothing there means the storage was cleared, not that another tab wrote: what is in hand is all there is.
      if (now === null || now === text) continue
      stale = true
      behind()
      return true
    }
    return false
  }
  const write = (key: string, value: string | null, act: () => void): void => {
    if (!keys.includes(key)) return act()
    if (!forced && check()) throw new Error('another tab has a newer save')
    act()
    seen.set(key, value)
    if (!forced) kept(key)
  }

  return {
    getItem: (key) => {
      const text = raw().getItem(key)
      if (keys.includes(key)) seen.set(key, text)
      return text
    },
    setItem: (key, value) => write(key, value, () => raw().setItem(key, value)),
    removeItem: (key) => write(key, null, () => raw().removeItem(key)),
    check,
    replacing: (act) => {
      forced = true
      try {
        return act()
      } finally {
        forced = false
      }
    },
  }
}
