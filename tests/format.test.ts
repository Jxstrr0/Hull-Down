import { describe, expect, it } from 'vitest'
import { TENDERS } from '../src/data/tenders'
import { issueText } from '../src/office/readouts'
import { remarkText } from '../src/ui/advisorWords'
import { missed } from '../src/ui/format'

describe('a figure that missed its mark', () => {
  it('never reads as the mark', () => {
    expect(missed(54.93, 55, 0)).toBe('54.9')
    expect(missed(54.97, 55, 0)).toBe('54.97')
    expect(missed(48.2, 55, 0)).toBe('48')
    expect(missed(44.036, 44, 1)).toBe('44.04')
  })

  it('in the engineer\'s words and the faults', () => {
    expect(remarkText({ kind: 'top', part: 'powerpack.engine', value: 54.93, limit: 55 })).toBe('It tops out at 54.9 km/h where the tender asks 55.')
    const limit = TENDERS.improvedType1.limits.maxMassT
    const words = (value: number) => issueText({ code: 'overMassLimit', severity: 'error', part: 'armour', value, limit })
    expect(words(limit + 0.036)).toContain((limit + 0.036).toFixed(2))
    expect(words(limit + 2.34)).toContain((limit + 2.34).toFixed(1))
  })
})
