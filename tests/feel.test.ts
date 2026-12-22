import { describe, expect, it } from 'vitest'
import { BASELINE_SPEC } from '../src/data/baseline'
import { FIRST_SHOOT } from '../src/data/feel'
import { GUIDE_SECTIONS, GUIDE_STEPS } from '../src/data/guide'
import { NIGHT_SIGHTS } from '../src/data/parts'
import { TENDERS } from '../src/data/tenders'
import { reelOf } from '../src/render/shootReel'
import { runRangeJob } from '../src/sim/trials'
import { buildStatSheet } from '../src/sim/vehicle'
import { momentOfCue } from '../src/ui/feel'
import { FIRST_SHOOT_KEY, boardsAt, firstShootDue } from '../src/ui/firstShoot'
import { guideAction } from '../src/ui/guide'

const tender = TENDERS.improvedType1

/** The first project's night shoot, with its old sight or the one the coached shoot fits. */
function nightShoot(better: boolean) {
  const spec = structuredClone(BASELINE_SPEC)
  if (better) spec.fireControl.night = FIRST_SHOOT.sight
  const sheet = buildStatSheet(spec, tender.limits)
  const report = runRangeJob({ spec, limits: tender.limits, setup: { seed: 101, marks: tender.marks } })
  return { sheet, run: report.gunnery.night }
}

describe('the coached first shoot', () => {
  it('fails with the old sight and passes with the new one, with no fault for it', () => {
    expect(NIGHT_SIGHTS[FIRST_SHOOT.sight]).toBeDefined()
    const old = nightShoot(false)
    expect(old.run.passed).toBe(false)
    expect(old.run.unseen).toBeGreaterThan(0)
    const better = nightShoot(true)
    expect(better.run.passed).toBe(true)
    expect(better.sheet.issues.filter((issue) => issue.severity === 'error')).toEqual([])
  })

  it('marks each board as the reel gets to it, and ends on what the sim shot', () => {
    const { run, sheet } = nightShoot(false)
    const reel = reelOf(run, sheet.fire)
    expect(boardsAt(run, reel.at(0))).toEqual(run.targets.map(() => null))
    expect(boardsAt(run, reel.at(reel.lengthS))).toEqual(run.targets.map((target) => target.hit))
    let settled = 0
    for (let t = 0; t <= reel.lengthS; t += 0.1) {
      const now = boardsAt(run, reel.at(t)).filter((mark) => mark !== null).length
      expect(now).toBeGreaterThanOrEqual(settled)
      settled = now
    }
  })

  it('is offered once, and never where that cannot be remembered', () => {
    const kept = new Map<string, string>()
    const storage = { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value), removeItem: () => {} }
    expect(firstShootDue(storage)).toBe(true)
    storage.setItem(FIRST_SHOOT_KEY, 'done')
    expect(firstShootDue(storage)).toBe(false)
    expect(firstShootDue({ ...storage, getItem: () => { throw new Error('blocked') } })).toBe(false)
  })
})

describe('the moments that matter', () => {
  it('moves the picture for a gun or a strike near by, and not for a miss or a far one', () => {
    expect(momentOfCue('gun')).toBe('fire')
    expect(momentOfCue('hit')).toBe('land')
    expect(momentOfCue('pierce')).toBe('break')
    expect(momentOfCue('miss')).toBeNull()
    expect(momentOfCue('gun', 0.3)).toBeNull()
  })

  it('has a section of the Bureau tab for every step the guide sends there', () => {
    for (const step of GUIDE_STEPS) expect(step in GUIDE_SECTIONS).toBe(guideAction(step) === 'bureau')
  })
})
