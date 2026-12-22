// The start screen (1.11.0.0, Kelbo, 8 December 2026): one start screen
// layout in every Longlight Interactive game, each keeping its own look, and it opens on
// every launch. It lies over the design office, on the office's drafting
// paper, until the player picks something:
//
//   a tank drawn in blueprint lines, the bureau's kicker, the name and pitch;
//   one big button: Continue with the tender in hand, or Open the bureau on a
//   first visit;
//   this game's extras: Trials and The bureau (each opens its tab);
//   the row every Longlight Interactive game shares, always in this order: Saves (with a
//   dot for how safe the career is, the menu's Saves card count), Settings
//   (the ☰ menu) and Help (how the bureau works, in four steps);
//   the studio foot: "A Longlight Interactive game, made in Canada" with the leaf, then "· v…". Hull Down is not
//   listed yet, so there is no Supporter line.
//
// Keep new start-screen buttons in the extras, never in the shared row.

import { STRINGS, fill } from '../data/strings'
import type { Office } from '../office/designScreen'
import { loadCareer } from '../persist/careerStore'
import { tenderIdOf, tenderOf, type Career } from '../sim/career/career'
import { track } from './analytics'
import { el } from './dom'
import { money } from './format'

const S = STRINGS.start
const SVG_NS = 'http://www.w3.org/2000/svg'

function svg(tag: string, attrs: Record<string, string | number>): SVGElement {
  const node = document.createElementNS(SVG_NS, tag)
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value))
  return node
}

/** The Longlight maple leaf (24 by 24), drawn in the text colour. */
const MAPLE_LEAF = 'm11.46 24 0.27-5.14a0.57 0.57 0 0 0-0.66-0.58l-5.12 0.9 0.69-1.91a0.39 0.39 0 0 0-0.12-0.43l-5.6-4.54 1.26-0.59a0.39 0.39 0 0 0 0.2-0.47l-1.11-3.41 3.23 0.68a0.39 0.39 0 0 0 0.43-0.23l0.63-1.47 2.52 2.7a0.39 0.39 0 0 0 0.66-0.34l-1.21-6.27 1.95 1.13a0.39 0.39 0 0 0 0.54-0.16l1.98-3.88 1.98 3.88a0.39 0.39 0 0 0 0.54 0.16l1.95-1.13-1.21 6.27a0.39 0.39 0 0 0 0.66 0.34l2.52-2.7 0.63 1.47a0.39 0.39 0 0 0 0.43 0.23l3.23-0.68-1.11 3.41a0.39 0.39 0 0 0 0.2 0.47l1.26 0.59-5.6 4.54a0.39 0.39 0 0 0-0.12 0.43l0.69 1.91-5.12-0.9a0.57 0.57 0 0 0-0.66 0.58l0.27 5.14z'

/** The shared row's three drawings, the same in every Longlight Interactive game. */
const SHARED_ICONS: Record<'saves' | 'settings' | 'help', [string, Record<string, string | number>][]> = {
  saves: [['path', { d: 'M4 8h16v11H4z' }], ['path', { d: 'M5 8l2-3h10l2 3' }], ['path', { d: 'M10 12h4' }]],
  settings: [['path', { d: 'M4 7h9M17 7h3M4 17h3M11 17h9' }], ['circle', { cx: 15, cy: 7, r: 2 }], ['circle', { cx: 9, cy: 17, r: 2 }]],
  help: [
    ['circle', { cx: 12, cy: 12, r: 8.5 }],
    ['path', { d: 'M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2-2.4 3.6' }],
    ['circle', { cx: 12, cy: 17, r: 0.6, fill: 'currentColor' }],
  ],
}

function sharedButton(kind: keyof typeof SHARED_ICONS, label: string): HTMLButtonElement {
  const b = el('button', 'st-shared-btn')
  b.type = 'button'
  const pic = svg('svg', { viewBox: '0 0 24 24', width: 20, height: 20, 'aria-hidden': 'true' })
  for (const [tag, attrs] of SHARED_ICONS[kind]) pic.append(svg(tag, attrs))
  b.append(pic, el('span', '', label))
  return b
}

/** A tank from the side in blueprint lines, with a dimension line under it: the bureau's own picture. */
function tankDrawing(): SVGElement {
  const pic = svg('svg', { viewBox: '0 0 320 130', class: 'st-drawing', role: 'img', 'aria-label': S.drawing })
  const line = (d: string, cls = 'st-solid') => pic.append(svg('path', { d, class: cls }))
  line('M10 104H310', 'st-ground')
  // Hull, glacis and the track run.
  line('M40 96L26 80L44 62H262L292 74L282 96Z')
  line('M44 62L60 50H232L262 62')
  // Turret and gun.
  line('M112 50L120 30H196L214 42V50')
  line('M214 40H304V46H214', 'st-solid')
  line('M300 38V48', 'st-solid')
  line('M150 30V22H170V30')
  // Road wheels, and the idler and drive sprocket.
  for (const x of [72, 106, 140, 174, 208, 242]) pic.append(svg('circle', { cx: x, cy: 88, r: 12, class: 'st-thin' }))
  pic.append(svg('circle', { cx: 42, cy: 80, r: 9, class: 'st-thin' }), svg('circle', { cx: 272, cy: 80, r: 9, class: 'st-thin' }))
  // A centre line through the gun, and a dimension line for the length.
  line('M100 43H312', 'st-centre')
  line('M26 118H292M26 112V124M292 112V124', 'st-fine')
  return pic
}

/** True once a career has gone anywhere: a prototype built, a decision made or a later tender. */
function started(career: Career | null): career is Career {
  return career !== null && (career.tenderNo > 0 || career.prototypes.length > 0 || career.outcome !== null)
}

function loadQuietly(): Career | null {
  try {
    return loadCareer(window.localStorage)
  } catch {
    return null
  }
}

/** Where the career stands, for the Continue button. */
export function whereLine(career: Career): string {
  const where = fill(S.where, { year: String(tenderOf(career).year), name: STRINGS.tenders[tenderIdOf(career)].name })
  return fill(S.whereMoney, { where, money: money(career.budgetKr) })
}

export interface StartOptions {
  office: Office
  /** Open the ☰ menu. */
  openMenu: () => void
}

export function startScreen({ office, openMenu }: StartOptions): HTMLElement {
  const box = el('section', 'st-screen')
  box.setAttribute('aria-label', S.label)
  const inner = el('div', 'st-inner')
  document.documentElement.classList.add('on-start')

  const close = (): void => {
    box.hidden = true
    document.documentElement.classList.remove('on-start')
  }
  const go = (action: () => void) => () => {
    close()
    action()
  }

  const head = el('header', 'st-head')
  head.append(el('p', 'st-kicker', S.kicker), el('h1', 'st-title', STRINGS.title), el('p', 'st-pitch', S.pitch))

  // The big button: Continue with the tender in hand, or open the bureau on a first visit. Both land on the design office.
  const career = loadQuietly()
  const main = el('button', 'st-main')
  main.type = 'button'
  main.append(el('strong', '', started(career) ? S.continue : S.start), el('small', '', started(career) ? whereLine(career) : S.startSub))
  main.addEventListener('click', go(() => {
    track('game_started', { how: started(career) ? 'continue' : 'new', first: !started(career) })
    // A career that has not started opens on the coached night shoot, once (src/ui/firstShoot.ts).
    if (!started(career)) office.firstShoot()
  }))

  // This game's extras: its other pages.
  const extras = el('div', 'st-extras')
  for (const [tab, label] of [['trials', S.trials], ['bureau', S.bureau]] as const) {
    const b = el('button', 'btn st-extra', label)
    b.type = 'button'
    b.addEventListener('click', go(() => {
      track('game_started', { how: tab, first: !started(career) })
      office.openTab(tab)
    }))
    extras.append(b)
  }

  // The shared row: Saves, Settings, Help.
  const shared = el('nav', 'st-shared')
  shared.setAttribute('aria-label', S.shared)
  const saves = sharedButton('saves', S.saves)
  const dot = el('i', 'st-dot')
  dot.setAttribute('aria-hidden', 'true')
  saves.append(dot)
  const places = office.savesCard().places
  dot.hidden = !started(career)
  if (places > 1) dot.classList.add('st-ok')
  if (started(career)) saves.setAttribute('aria-label', places > 1 ? fill(S.savesOk, { n: String(places) }) : S.savesWarn)
  saves.addEventListener('click', go(() => office.openSaves('slots')))
  const settings = sharedButton('settings', S.settings)
  settings.addEventListener('click', go(openMenu))
  const help = sharedButton('help', S.help)
  shared.append(saves, settings, help)

  // Help: how the bureau works, in four steps, in place of the buttons.
  const helpBox = el('section', 'st-help')
  helpBox.hidden = true
  const steps = el('ol', 'st-steps')
  for (const step of S.helpSteps) steps.append(el('li', '', step))
  const back = el('button', 'btn btn-go st-back', S.helpBack)
  back.type = 'button'
  helpBox.append(el('h2', 'st-help-title', S.helpTitle), steps, back)
  const choices = el('div', 'st-choices')
  choices.append(main, extras, shared)
  help.addEventListener('click', () => {
    choices.hidden = true
    helpBox.hidden = false
    back.focus({ preventScroll: true })
  })
  back.addEventListener('click', () => {
    helpBox.hidden = true
    choices.hidden = false
    help.focus({ preventScroll: true })
  })

  const foot = el('footer', 'st-foot')
  const studio = el('a', 'st-studio', S.made)
  // The studio's maple leaf, the same drawing in every Longlight game and on longlight.games.
  const leaf = svg('svg', { viewBox: '0 0 24 24', class: 'st-leaf', 'aria-hidden': 'true' })
  leaf.append(svg('path', { d: MAPLE_LEAF }))
  studio.append(leaf, ' ·\u00a0' + fill(S.version, { v: __GAME_VERSION__ }))
  studio.href = STRINGS.studioLink
  studio.rel = 'noopener'
  foot.append(studio)

  inner.append(tankDrawing(), head, choices, helpBox, foot)
  box.append(inner)
  return box
}
