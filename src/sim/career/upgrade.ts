// Upgrade packages: what the army can ask for, what a package may change
// on a tank that is already built, and whether a package gives the army
// what it asked for. Plain rules; the career applies them.
import type { ZoneId } from '../../data/materials'
import {
  BARRELS, COMFORT, COMPUTERS, ENGINES, NIGHT_SIGHTS, RANGEFINDERS, RECOILS, SIGHTS, STABILISERS, STOWAGE, TRANSMISSIONS,
} from '../../data/parts'
import { SERVICE, type FixedPart } from '../../data/service'
import { TUNING } from '../../data/tuning'
import type { Limits, VehicleSpec } from '../vehicle/spec'
import { buildStatSheet, type StatSheet } from '../vehicle/stats'
import { tooNew } from '../vehicle/tech'

export const UPGRADE_ASK_KINDS = ['reliability', 'protection', 'firstShot', 'workload', 'comfort'] as const
export type UpgradeAskKind = (typeof UPGRADE_ASK_KINDS)[number]

/** What the army wants from a package. `zone` is the plate, when it is about one. */
export interface UpgradeAsk {
  kind: UpgradeAskKind
  zone?: ZoneId
}

/** A package fitted to a tank in service. */
export interface Upgrade {
  /** The letter it adds to the designation. */
  letter: string
  /** The year of service it was fitted after. Reports from the next year on are of the upgraded tank. */
  afterYear: number
  spec: VehicleSpec
  ask: UpgradeAsk
}

function fixedValue(spec: VehicleSpec, part: FixedPart): string | number {
  switch (part) {
    case 'hull.size': return spec.hull.size
    case 'hull.glacisAngleDeg': return spec.hull.glacisAngleDeg
    case 'hull.engineAt': return spec.hull.engineAt
    case 'turret.shape': return spec.turret.shape
    case 'turret.ringMm': return spec.turret.ringMm
    case 'gun': return spec.gun
    case 'loading': return spec.loading
    case 'runningGear.layout': return spec.runningGear.layout
    case 'runningGear.suspension': return spec.runningGear.suspension
    case 'runningGear.roadWheels': return spec.runningGear.roadWheels
    case 'powerpack.cooling': return spec.powerpack.cooling
  }
}

/** The parts a package would change that cannot be changed on a built tank. */
export function fixedPartsChanged(built: VehicleSpec, spec: VehicleSpec): FixedPart[] {
  return SERVICE.upgrade.fixed.filter((part) => fixedValue(built, part) !== fixedValue(spec, part))
}

export interface AskMeasure {
  /** The figure the army is looking at, on the tank in service and with the package. */
  was: number
  now: number
  /** What it must reach. */
  need: number
  met: boolean
}

/** Whether a package gives the army what it asked for, and by how much. */
export function askMeasure(ask: UpgradeAsk, before: StatSheet, after: StatSheet): AskMeasure {
  const A = SERVICE.upgrade.asks
  const atLeast = (was: number, now: number, need: number): AskMeasure => ({ was, now, need, met: now >= need })
  const atMost = (was: number, now: number, need: number): AskMeasure => ({ was, now, need, met: now <= need })
  switch (ask.kind) {
    case 'reliability':
      return atLeast(before.reliabilityIndex, after.reliabilityIndex, before.reliabilityIndex + A.reliability)
    case 'protection': {
      const zone = ask.zone ?? 'upperGlacis'
      return atLeast(before.protection[zone].keMm, after.protection[zone].keMm, before.protection[zone].keMm * (1 + A.protection))
    }
    case 'firstShot':
      return atMost(before.gunnery.firstShotS, after.gunnery.firstShotS, before.gunnery.firstShotS * (1 - A.firstShot))
    case 'workload':
      return atMost(before.crewWorkload, after.crewWorkload, before.crewWorkload - A.workload)
    case 'comfort':
      return atLeast(before.comfort.score, after.comfort.score, before.comfort.score + A.comfort)
  }
}

/** Sets one part a package may change. */
type Swap = (spec: VehicleSpec) => void

const each = <T extends object>(table: T, set: (spec: VehicleSpec, id: keyof T) => void): Swap[] =>
  (Object.keys(table) as (keyof T)[]).map((id) => (spec) => set(spec, id))

/** Every part a package may change that tells on the first shot, the crew's work or their comfort. */
const SWAPS: readonly Swap[] = [
  ...each(SIGHTS, (spec, id) => { spec.fireControl.sight = id }),
  ...each(RANGEFINDERS, (spec, id) => { spec.fireControl.rangefinder = id }),
  ...each(STABILISERS, (spec, id) => { spec.fireControl.stabiliser = id }),
  ...each(COMPUTERS, (spec, id) => { spec.fireControl.computer = id }),
  ...each(NIGHT_SIGHTS, (spec, id) => { spec.fireControl.night = id }),
  (spec) => { spec.fireControl.commanderSight = true },
  (spec) => { spec.fireControl.commanderSight = false },
  (spec) => { spec.fireControl.searchRadar = true },
  (spec) => { spec.fireControl.searchRadar = false },
  ...each(COMFORT, (spec, id) => { spec.crew.comfort = id }),
  ...each(TRANSMISSIONS, (spec, id) => { spec.powerpack.transmission = id }),
  ...each(ENGINES, (spec, id) => { spec.powerpack.engine = id }),
  ...each(BARRELS, (spec, id) => { spec.barrel = id }),
  ...each(RECOILS, (spec, id) => { spec.recoil = id }),
  ...each(STOWAGE, (spec, id) => { spec.ammo.stowage = id }),
  (spec) => { spec.ammo.rounds = TUNING.limits.rounds.min },
  (spec) => { spec.powerpack.apu = true },
]

/**
 * False when no package could give the army what it asks for: the tank already
 * has the best there is. The kindest reading: the better part is taken
 * whatever it weighs or costs, and so is one the bureau could still research.
 * Armour and reliability can always be bettered, short of a full score.
 */
export function askCanBeMet(ask: UpgradeAsk, spec: VehicleSpec, limits: Limits): boolean {
  const before = buildStatSheet(spec, limits)
  if (ask.kind === 'protection') return true
  if (ask.kind === 'reliability') return askMeasure(ask, before, before).need <= 100
  const less = ask.kind !== 'comfort'
  const generation = limits.generation ?? 1
  let best = spec
  let figure = askMeasure(ask, before, before)
  // One part at a time, keeping each that helps, until none does.
  for (let helped = true; helped && !figure.met;) {
    helped = false
    for (const swap of SWAPS) {
      const next = structuredClone(best)
      swap(next)
      if (tooNew(next, generation).length > tooNew(best, generation).length) continue
      const now = askMeasure(ask, before, buildStatSheet(next, limits))
      if (less ? now.now >= figure.now : now.now <= figure.now) continue
      best = next
      figure = now
      helped = true
    }
  }
  return figure.met
}

/** The weight a package may bring the tank up to: what it weighed when adopted, and what it had to spare. */
export function massCeilingT(adopted: StatSheet): number {
  return adopted.massT + Math.max(0, adopted.growth.massT)
}
