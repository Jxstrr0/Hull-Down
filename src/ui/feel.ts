// The moments that matter: a rubber stamp over the picture, a jolt when a gun
// fires or something breaks, a short buzz on a phone that can. Looks and
// touch only: it reads what happened and changes nothing. With less motion
// asked for there is no jolt and no buzz, and a stamp just appears. A phone
// with the game's sound off does not buzz. The styles are in feel.css, the
// timings in FEEL (src/data/feel.ts).
import { sound } from '../audio/gameSound'
import type { CueId } from '../data/audio'
import { FEEL } from '../data/feel'
import { el } from './dom'

export type Moment = keyof typeof FEEL.joltPx

export function lessMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function buzz(ms: number): void {
  if (!sound.on() || lessMotion()) return
  // Not every browser has it (Safari does not), and some refuse until the page has been touched.
  navigator.vibrate?.(ms)
}

/** Shake the 3D picture in `host`, and buzz. */
export function jolt(host: HTMLElement, moment: Moment): void {
  buzz(FEEL.buzzMs[moment])
  if (lessMotion()) return
  const s = FEEL.joltPx[moment]
  host.querySelector('canvas')?.animate(
    [0, s, -s * 0.8, s * 0.5, -s * 0.3, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? -x / 2 : x / 2}px)` })),
    { duration: FEEL.joltMs, easing: 'ease-out' },
  )
}

/** What a sound of the range or a battle does to the picture. A miss moves nothing. */
export function momentOfCue(id: CueId, gain = 1): Moment | null {
  if (gain < FEEL.nearGain) return null
  if (id === 'gun') return 'fire'
  if (id === 'pierce') return 'break'
  return id === 'hit' || id === 'held' || id === 'ricochet' ? 'land' : null
}

/** Stamp a verdict over a picture: good, bad, or null for neither. The words are on the page too, so a screen reader is not told twice. */
export function stampOver(host: HTMLElement, good: boolean | null, big: string, small = ''): void {
  host.querySelector(':scope > .feel-stamp')?.remove()
  const box = el('div', good === null ? 'feel-stamp' : `feel-stamp ${good ? 'feel-good' : 'feel-bad'}`)
  box.setAttribute('aria-hidden', 'true')
  box.append(el('strong', '', good === null ? big : `${good ? '✓' : '✗'} ${big}`))
  if (small) box.append(el('span', '', small))
  host.append(box)
  sound.cue('stamp')
  if (good !== null) sound.cue(good ? 'won' : 'lost')
  buzz(FEEL.buzzMs.stamp)
  window.setTimeout(() => box.remove(), FEEL.stampMs)
}
