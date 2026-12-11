// The Longlight Passport (https://longlight.games/passport), a studio piece.
//
// The Passport collects a small "stamp" from every Longlight game: its id,
// version and a few headline numbers. This builds Hull Down's stamp from the
// career and keeps it in localStorage under `hulldown.passport`, where the
// bridge page (public/passport-stamp.html) lets the Passport read it. The
// "Add to Longlight Passport" button in the menu's Help and about row sends
// the same stamp by link.
//
// Numbers only: never the seed, a design name, a designation or anything the
// player typed. The stamp is not a save: it is rebuilt from the career every
// time the bureau keeps it (office/bureauTab.ts), and it is never in a save,
// a save code, a backup file or the cloud copy.
// src/passportStamp.ts is the studio kit, copied in unchanged.
import { STRINGS, fill } from '../data/strings'
import { tenderOf, type Career } from '../sim/career/career'
import { makeStamp, openPassport, passportSupported, saveStamp, type PassportStamp, type PassportStat } from '../passportStamp'

export const PASSPORT_KEY = 'hulldown.passport'
export const PASSPORT_GAME = 'hulldown'

const P = STRINGS.passport

/** Tenders the army has decided for this bureau: every one before the current, and the current once decided. */
export function tendersDecided(career: Career): number {
  return career.tenderNo + (career.outcome ? 1 : 0)
}

/** The stamp for a career, or null before the first tender is decided (so a new career never wipes a proud stamp). */
export function careerStamp(career: Career | null, ver: string): PassportStamp | null {
  if (!career) return null
  const tenders = tendersDecided(career)
  if (tenders < 1) return null
  const stats: PassportStat[] = [{ id: 'tenders', label: P.stats.tenders, value: tenders }]
  const more: [string, string, number][] = [
    ['tenders_won', P.stats.won, career.adopted.length],
    ['service_years', P.stats.serviceYears, career.adopted.reduce((sum, tank) => sum + tank.years, 0)],
    ['export_orders', P.stats.exports, career.sales.length],
    ['upgrades', P.stats.upgrades, career.adopted.reduce((sum, tank) => sum + tank.upgrades.length, 0)],
  ]
  for (const [id, label, value] of more) if (value > 0) stats.push({ id, label, value })
  return makeStamp({
    game: PASSPORT_GAME,
    ver,
    headline: fill(P.headline, { year: String(tenderOf(career).year) }),
    stats,
  })
}

/** The player-facing version; plain tests have no build to fill it in. */
function gameVersion(): string {
  return typeof __GAME_VERSION__ === 'string' ? __GAME_VERSION__ : '0.0.0.0'
}

let last = ''

/** After the bureau keeps the career: keep the stamp for the bridge page, writing only when it changed. */
export function keepStamp(career: Career): void {
  try {
    const stamp = careerStamp(career, gameVersion())
    if (!stamp) return
    const text = JSON.stringify(stamp)
    if (text !== last && saveStamp(PASSPORT_KEY, stamp)) last = text
  } catch {
    // The stamp is a nicety: the game goes on without it.
  }
}

/** Can this browser open the Passport? The button is hidden when not. */
export const canOpenPassport = (): boolean => passportSupported()

/**
 * The menu's button: build the stamp, keep it, then open the Passport with it,
 * straight from the tap. False when there is no stamp yet; `failed` runs if the
 * Passport could not be opened.
 */
export function sendToPassport(career: Career | null, failed: () => void): boolean {
  const stamp = careerStamp(career, gameVersion())
  if (!stamp) return false
  if (saveStamp(PASSPORT_KEY, stamp)) last = JSON.stringify(stamp)
  openPassport(stamp).catch(failed)
  return true
}
