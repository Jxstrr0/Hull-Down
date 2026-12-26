// What the slot list says about a save. No DOM here, so it can be tested.
import { STRINGS, fill } from '../data/strings'
import type { SaveFile } from '../persist/saveCode'
import { infoOf, type SlotInfo } from '../persist/slots'
import { money } from './format'

const S = STRINGS.saves.slots

/** "11 Nov 2026, 14:20": the player's own calendar and clock. */
export function savedWhen(savedAt: string, locale?: string): string {
  const at = new Date(savedAt)
  if (Number.isNaN(at.getTime())) return ''
  return at.toLocaleString(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** "tender of 1981, won · 3 designs". */
function whatLine(info: Omit<SlotInfo, 'savedAt' | 'slot'>): string {
  const career = info.year === null ? S.noCareer
    : fill(info.won === null ? S.open : info.won ? S.won : S.lost, { year: String(info.year) })
  return fill(S.what, { career, designs: fill(info.designs === 1 ? S.oneDesign : S.designs, { n: String(info.designs) }) })
}

/** The same with the career's money, for choosing between two saves: "tender of 1981, open · 3 designs · 4,000 kr". */
export function choiceLine(save: SaveFile): string {
  const what = whatLine(infoOf(1, '', save))
  return save.career ? fill(STRINGS.saves.cloud.newer.money, { what, money: money(save.career.budgetKr) }) : what
}

/** "Saved 11 Nov 2026, 14:20 · Tender of 1981, won · 3 designs". */
export function slotLine(info: SlotInfo, locale?: string): string {
  return fill(S.line, { when: savedWhen(info.savedAt, locale), what: whatLine(info) })
}
