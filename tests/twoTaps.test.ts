import { describe, expect, it } from 'vitest'
import { confirmGuard, TOO_SOON_MS } from '../src/ui/twoTaps'

/** Taps in a row, each on a waiting button or an ordinary one. True for each the button gets. */
function taps(list: { at: number; armed: boolean }[]): boolean[] {
  const guard = confirmGuard()
  return list.map(({ at, armed }) => {
    let through = true
    const target = { closest: (selector: string) => (armed && selector === '.btn-armed' ? {} : null) }
    guard({
      target: target as unknown as EventTarget, timeStamp: at,
      preventDefault: () => {}, stopImmediatePropagation: () => { through = false },
    })
    return through
  })
}

describe('a button that wants a second tap', () => {
  it('ignores the second half of a double tap', () => {
    expect(taps([{ at: 5000, armed: false }, { at: 5120, armed: true }])).toEqual([true, false])
  })

  it('ignores a burst of taps, however long it goes on', () => {
    expect(taps([{ at: 0, armed: false }, { at: 200, armed: false }, { at: 400, armed: true }, { at: 800, armed: true }])).toEqual([true, true, false, false])
  })

  it('takes a second tap that came after the words could be read', () => {
    expect(taps([{ at: 0, armed: false }, { at: TOO_SOON_MS, armed: true }])).toEqual([true, true])
  })

  it('never holds back an ordinary button', () => {
    expect(taps([{ at: 0, armed: false }, { at: 50, armed: false }])).toEqual([true, true])
  })
})
