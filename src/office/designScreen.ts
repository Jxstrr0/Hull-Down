// The design office, first version: pick parts, watch the weight bar move,
// read the faults and jump to the part that fixes them.
// The blueprint on top is drawn from the same spec, and tapping it opens a part.
import { SANDBOX, SANDBOX_LIMIT_IDS } from '../data/sandbox'
import { OFFICE } from '../data/office'
import { SKETCHES } from '../data/sketches'
import { loadSandbox, saveSandbox } from '../persist/sandboxStore'
import { createDaily, type Daily } from './dailyBox'
import { sandboxLimits } from '../sim/vehicle/sandbox'
import { officeSound } from '../audio/gameSound'
import { changeCue } from '../audio/office'
import type { KineticIssue, ShapedIssue } from '../data/ammo'
import { BASELINE_SPEC } from '../data/baseline'
import { STRINGS, fill } from '../data/strings'
import {
  AREAS, buildStatSheet, gunRounds, penetrationAt, tiledVerdictsAgainst, tileGrid, verdictsAgainst, type Issue, type Limits,
  wheelsOf, type StatSheet, type VehicleSpec,
} from '../sim/vehicle'
import { el } from '../ui/dom'
import { drawFolds, type FoldState } from '../ui/fold'
import { pageTextOf, renderGlossary, type GlossaryState } from '../ui/glossary'
import { renderGuide } from '../ui/guide'
import { GUIDE, GUIDE_SECTIONS } from '../data/guide'
import { FIRST_SHOOT } from '../data/feel'
import { firstShootDue, openFirstShoot } from '../ui/firstShoot'
import { fixed, money, signed, signedMoney } from '../ui/format'
import {
  CONTROLS, fixTarget, preview, type ChoiceControl, type Control, type ControlId, type NumberControl,
  type Preview, type ToggleControl,
} from './controls'
import { DEFAULT_THREAT, THREATS, type Round } from '../data/ammo'
import { ZONES, type ZoneId } from '../data/materials'
import { GUNS, TURRETS } from '../data/parts'
import { TECH_FIELDS, type TechField } from '../data/tech'
import { generationOf, partKey } from '../sim/vehicle/tech'
import { TUNING } from '../data/tuning'
import { renderArmourTab, type ArmourTabState } from './armourTab'
import { renderBlueprint, type ZoneTiles } from './blueprint'
import { VIEWS, ZONE_VIEW, type View } from './drawing'
import {
  DESIGNS_KEY, MAX_DESIGNS, addDesign, currentDesign, keepRevision, lastRevision, loadStore, openDesign, paintOf, restoreRevision, sameBuild,
  saveStore, scrapDesign, setPaint,
} from '../persist/designs'
import { PAINT, PAINT_IDS } from '../data/paint'
import { GRAPHICS_SETTINGS } from '../data/graphics'
import { loadGraphics, pickGraphics, saveGraphics, tierOf, withMeasure } from '../persist/graphicsStore'
import type { GraphicsLink, RangeScreenArgs } from '../ui/rangeScreen'
import { NAME_MAX, cleanName, cleanSpec } from '../persist/specCodec'
import { issueText, renderGunnery, renderReadouts, renderStations } from './readouts'
import { renderRangeScreen } from '../ui/rangeScreen'
import { renderCompareScreen, type CompareSide } from '../ui/compareScreen'
import { renderBattleScreen } from '../ui/battleScreen'
import { renderDuelScreen } from '../ui/duelScreen'
import { BATTLE } from '../data/battle'
import { DUEL } from '../data/duel'
import { createBureau } from './bureauTab'
import type { Marks } from '../data/range'
import type { Tender } from '../data/tenders'
import { careerLimits, tenderOf, type Career } from '../sim/career/career'
import { createSaves, type SavesCard } from './savesTab'
import { CAREER_KEY, dropCareer, loadGuideHidden, saveCareer, saveGuideHidden } from '../persist/careerStore'
import { ARCHIVE_KEY } from '../persist/archiveStore'
import { oneTab } from '../persist/oneTab'
import { SAVE_FORMAT } from '../persist/saveCode'
import { showNewerTab } from '../ui/newerTab'
import { pageUrl } from './pageUrl'

const O = STRINGS.office
const D = STRINGS.dataSheet
const X = STRINGS.office.designs

/**
 * What the office shows. `design` is the list of systems with none open; each system
 * (Hull to Faults) is that list with its row open. Trials, Bureau and Saves are pages
 * of their own, reached from the bar along the bottom. The saved designs live on Saves.
 */
type Tab = 'design' | (typeof SYSTEMS)[number] | 'trials' | 'bureau' | 'designs' | 'saves'
/** The rows of the design list, in order. */
const SYSTEMS = ['hull', 'turret', 'armour', 'gun', 'fireControl', 'powerpack', 'runningGear', 'crew', 'readouts', 'faults'] as const
type System = (typeof SYSTEMS)[number]
/** The bar along the bottom. */
const PAGES = ['design', 'trials', 'bureau', 'saves'] as const
type Page = (typeof PAGES)[number]

function pageOf(tab: Tab): Page {
  if (tab === 'trials' || tab === 'bureau' || tab === 'saves') return tab
  return tab === 'designs' ? 'saves' : 'design'
}

/** The weight bar is drawn a little longer than the limit, so going over shows. */
const BAR_SCALE = 1.15


function deltaText(change: Preview): string {
  const mass = fill(O.deltaTonnes, { n: signed(change.massDeltaT, 2) })
  const cost = signedMoney(change.costDeltaKr)
  if (Number(fixed(Math.abs(change.massDeltaT), 2)) === 0 && Math.abs(change.costDeltaKr) < 500) return O.noChange
  return fill(O.delta, { mass, cost })
}

/** What the page's menu may ask of the office. */
export interface Office {
  root: HTMLElement
  /** Open a tab, as if it had been tapped. */
  openTab: (tab: 'trials' | 'bureau' | 'saves') => void
  /** Put the office to work on the challenge of the day and show it. The career waits. */
  openChallenge: () => void
  /** Take the office off the challenge or out of the sandbox, back to the career. Nothing where neither is on. */
  leaveChallenge: () => void
  /** Throw the career away and start a new one, then show the bureau. Designs are kept. */
  restartCareer: () => void
  /** The menu's Saves card. */
  savesCard: () => SavesCard
  /** Show the Saves tab with one of its rows open: On this phone, Backup code or Cloud backup. */
  openSaves: (row: 'slots' | 'code' | 'cloud') => void
  /** On a first visit: the coached night shoot, before the office. Nothing where it has been seen or does not fit the design. */
  firstShoot: () => void
  /** The career in hand, for the menu's Longlight Passport button. */
  career: () => Career
}

/** True for a gun option offered only where a tender asks for its calibre: a howitzer, or a belt-fed cannon. */
function isAskedFor(option: string): boolean {
  return option in GUNS && (GUNS[option as keyof typeof GUNS].howitzer || GUNS[option as keyof typeof GUNS].beltFed)
}

/** The running-gear parts a wheeled vehicle does not have. */
const TRACK_ONLY: readonly ControlId[] = ['runningGear.roadWheels', 'runningGear.trackWidthMm', 'runningGear.skirts']

/** True for a turret option that is a casemate: the gun swings only a little each way. */
function isCasemate(option: string): boolean {
  return option in TURRETS && TURRETS[option as keyof typeof TURRETS].swingDeg !== null
}

export function renderDesignScreen(first: Tender): Office {
  // The tender the bureau is on sets the limits and the proving ground's marks. It changes when the career moves on.
  let limits: Limits = first.limits
  let marks: Marks = first.marks
  // The browser's storage can be blocked. Touch it only inside these, where failure is handled.
  // Keeping the career or the plan chest tells cloud backup (savesTab.ts) that there is something new to copy.
  let onKept: () => void = () => {}
  /** Another tab has a newer save: this one keeps nothing more, here or in the cloud. */
  let onBehind: () => void = () => {}
  const storage = oneTab({
    raw: () => window.localStorage,
    keys: [CAREER_KEY, DESIGNS_KEY, ARCHIVE_KEY],
    kept: (key) => {
      if (key !== ARCHIVE_KEY) onKept()
    },
    behind: () => {
      onBehind()
      showNewerTab()
    },
  })
  // Told by the browser the moment another tab writes.
  window.addEventListener('storage', () => {
    try {
      storage.check()
    } catch {
      // Storage is blocked: there is nothing to compare.
    }
  })
  const store = loadStore(storage)
  // The sandbox: every part, no money, and a weight limit of the player's choosing. The career waits meanwhile.
  const sandbox = loadSandbox(storage)
  /** The limits the office works to: the sandbox's while it is on, the career's otherwise. */
  const limitsNow = (career: Limits): Limits => (daily.on() ? daily.limits() : sandbox.on ? sandboxLimits(sandbox.limit) : career)
  /** The proving ground's marks: the day's while the challenge is on, the career tender's otherwise. */
  const marksNow = (career: Marks): Marks => (daily.on() ? daily.marks() : career)
  // The challenge of the day: one tender for today's date. The career waits meanwhile, as for the sandbox.
  const daily: Daily = createDaily({
    storage,
    spec: () => spec,
    changed: challengeChanged,
    redraw: () => {
      if (tab === 'bureau') drawPanel()
    },
  })
  let design = currentDesign(store)
  let spec: VehicleSpec = design.spec
  limits = limitsNow(limits)
  let sheet: StatSheet = buildStatSheet(spec, limits)
  /** False once the browser has refused to keep a design. */
  let kept = true
  let tab: Tab = 'design'
  /** Where the design list was left, so the bar's Design button goes back to it. */
  let designTab: Tab = 'design'
  /** A control to scroll to and mark after the next panel draw. */
  let flagged: ControlId | undefined
  /** The one row that is open on its tab (a part, or a readout under them), if any. Opening another closes it. */
  let openControl: string | undefined
  let view: View = 'side'
  const armourState: ArmourTabState = {
    zone: 'upperGlacis', zonesScroll: 0, threat: DEFAULT_THREAT, rangeM: TUNING.protection.defaultRangeM, mapOpen: false,
    angleDeg: 0, atTile: true,
  }

  const glossaryState: GlossaryState = { open: undefined, all: false }
  /** The open row on Saves. This design is open to begin with; the last one opened is kept while the game is open. */
  const savesFold: FoldState = { open: 'design' }
  /** True when the first-contract guide has been put away. */
  let guideHidden = loadGuideHidden(storage)
  // How finely the 3D views draw. A view reports its frame rate here, and is told the tier to carry on at.
  let graphics = loadGraphics(storage)
  const graphicsLink: GraphicsLink = {
    tier: () => tierOf(graphics),
    measured: (fps) => {
      graphics = withMeasure(graphics, fps)
      saveGraphics(storage, graphics)
      if (tab === 'trials') drawPanel()
      return tierOf(graphics)
    },
  }

  const root = el('section', 'office')
  root.setAttribute('aria-label', O.label)

  // --- Top panel: name, weight bar, headline numbers ---------------------
  const top = el('div', 'office-top')
  const head = el('div', 'office-head')
  const viewSwitch = el('div', 'views')
  viewSwitch.setAttribute('role', 'group')
  viewSwitch.setAttribute('aria-label', O.viewsLabel)
  const viewButtons = VIEWS.map((id) => {
    const button = el('button', 'view', O.views[id])
    button.type = 'button'
    button.addEventListener('click', () => {
      view = id
      drawBlueprint()
    })
    viewSwitch.append(button)
    return button
  })
  /** True while the drawing shows what is inside the armour. */
  let cutaway = false
  const cutButton = el('button', 'view view-cut', O.cutaway.button)
  cutButton.type = 'button'
  cutButton.setAttribute('aria-label', O.cutaway.buttonLabel)
  cutButton.addEventListener('click', () => {
    cutaway = !cutaway
    drawBlueprint()
  })
  viewSwitch.append(cutButton)
  const titles = el('div', 'office-titles')
  const projectLine = el('p', 'office-project')
  const nameLine = el('h2', 'office-name')
  titles.append(projectLine, nameLine)
  // While the drawing is folded away, this brings it back. It stands where the view switch was.
  const foldButton = el('button', 'view fold-show', O.fold.show)
  foldButton.type = 'button'
  foldButton.dataset.key = 'fold:show'
  foldButton.setAttribute('aria-label', O.fold.showLabel)
  head.append(titles, viewSwitch, foldButton)
  const blueprint = el('div', 'bp')
  const reset = el('button', 'btn', O.reset)
  reset.type = 'button'

  const bar = el('div', 'wbar')
  bar.setAttribute('role', 'img')
  const track = el('div', 'wbar-track')
  const segments = AREAS.map((area, index) => {
    const segment = el('div', index % 2 === 0 ? 'wbar-seg' : 'wbar-seg wbar-seg-alt')
    segment.title = D.areas[area]
    track.append(segment)
    return segment
  })
  const limitMark = el('div', 'wbar-limit')
  limitMark.style.left = `${fixed(100 / BAR_SCALE, 2)}%`
  track.append(limitMark)
  const barText = el('div', 'wbar-text')
  const barMass = el('span', 'wbar-mass')
  const barSpare = el('span', 'wbar-spare')
  barText.append(barMass, barSpare)
  bar.append(track, barText)

  const chips = el('dl', 'chips')
  const chip = (label: string): HTMLElement => {
    const box = el('div', 'chip')
    const value = el('dd', 'chip-value')
    box.append(el('dt', 'chip-label', label), value)
    chips.append(box)
    return value
  }
  const chipCost = chip(O.chips.cost)
  const chipSpeed = chip(O.chips.speed)
  const chipRange = chip(O.chips.range)
  const chipPower = chip(O.chips.powerToWeight)
  const chipReliability = chip(O.chips.reliability)
  const chipSpace = chip(O.chips.space)
  top.append(head, blueprint, bar, chips)

  // --- Tabs and the panel under them -------------------------------------
  const panel = el('div', 'panel')
  panel.setAttribute('role', 'region')
  panel.tabIndex = -1
  const nav = el('nav', 'office-nav')
  nav.setAttribute('aria-label', O.navLabel)
  const navButtons = new Map<Page, HTMLButtonElement>()
  for (const id of PAGES) {
    const button = el('button', 'nav-btn')
    button.type = 'button'
    button.dataset.key = `page:${id}`
    button.addEventListener('click', () => {
      // Design goes back to the system that was open; tapping it again shuts the list.
      tab = id !== 'design' ? id : pageOf(tab) === 'design' ? 'design' : designTab
      if (tab === 'armour') view = ZONE_VIEW[armourState.zone] ?? view
      openControl = undefined
      panel.scrollTop = 0
      drawBlueprint()
      drawTabs()
      drawPanel()
      showTab()
    })
    navButtons.set(id, button)
    nav.append(button)
  }

  /** The career: the tender, the prototype shop and the army's decision. */
  const bureau = createBureau({
    storage,
    spec: () => spec,
    goToPart: (part) => {
      goToPart(part)
    },
    toFaults: () => {
      tab = 'faults'
      panel.scrollTop = 0
      drawTabs()
      drawPanel()
      showTab()
    },
    report: (prototype, trial) => showRange({
      spec: trial.spec,
      sheet: trial.sheet,
      prototype: { no: prototype.no, report: trial.range },
    }, `report:${prototype.no}`),
    load: (from) => {
      // The service tank takes the board, under the name the design there has.
      const name = spec.name
      design.spec = cleanSpec(from)
      design.spec.name = name
      spec = design.spec
      commit(() => undefined)
    },
    tender: (tender) => {
      limits = limitsNow(careerLimits(bureau.career()))
      marks = marksNow(tender.marks)
      sheet = buildStatSheet(spec, limits)
      drawTop()
      drawTabs()
      drawBlueprint()
    },
    show: showSection,
    redraw: () => {
      // The guide sits on every page and follows the career.
      if (tab === 'bureau' || bureau.career().tenderNo === GUIDE.tenderNo) drawPanel()
    },
  })

  /** Save slots, the save code and the backup file. */
  const saves = createSaves({
    storage,
    snapshot: () => ({ format: SAVE_FORMAT, career: bureau.career(), designs: store }),
    // The loaded save goes into the browser's storage and the page starts again from it.
    restore: (save) => {
      const ok = storage.replacing(() => {
        const before = storage.getItem(DESIGNS_KEY)
        if (!saveStore(storage, save.designs)) return false
        if (save.career ? saveCareer(storage, save.career) : dropCareer(storage)) return true
        // Both or neither: the plan chest goes back as it was.
        if (before !== null) storage.setItem(DESIGNS_KEY, before)
        else storage.removeItem(DESIGNS_KEY)
        return false
      })
      if (ok) window.location.reload()
      return ok
    },
    redraw: () => {
      drawTabs()
      if (tab === 'saves') drawPanel()
    },
  })

  onKept = () => saves.changed()
  onBehind = () => saves.stop()

  /** The proving ground takes over the whole screen while it is open. */
  const range = el('div', 'range-holder')
  root.append(top, panel, nav, range)

  // --- Folding drawing ----------------------------------------------------
  // On a phone held upright the drawing folds away once the parts are scrolled
  // down, so the list gets the screen; the weight bar and numbers stay. It comes
  // back only when asked, so it never jumps while a finger is on the list.
  // (Held sideways the drawing has its own column, and the style sheet ignores the fold.)
  let folded = false
  /** The highest point the list has been scrolled to since the drawing last opened. */
  let foldFrom = 0
  const setFolded = (on: boolean): void => {
    folded = on
    root.classList.toggle('office-folded', on)
    foldFrom = panel.scrollTop
  }
  panel.addEventListener('scroll', () => {
    if (folded) return
    foldFrom = Math.min(foldFrom, panel.scrollTop)
    if (panel.scrollTop - foldFrom > OFFICE.foldAfterPx) setFolded(true)
  }, { passive: true })
  foldButton.addEventListener('click', () => {
    setFolded(false)
    viewButtons[VIEWS.indexOf(view)]?.focus({ preventScroll: true })
  })

  // --- Drawing ------------------------------------------------------------
  function issuesFor(id: string): Issue[] {
    return sheet.issues.filter((issue) => issue.part === id)
  }

  /** Bring the open system's row into view, unless a part in it has just been marked. */
  function showTab(): void {
    if (panel.querySelector('.ctl-flag')) return
    panel.querySelector<HTMLElement>(`[data-key="open:sys:${tab}"]`)?.scrollIntoView({ block: 'start' })
  }

  /** Bring a section of the open page to the top of the screen. */
  function showSection(key: string): void {
    panel.querySelector<HTMLElement>(`[data-key="${key}"]`)?.scrollIntoView({ block: 'start' })
  }

  /** Open a control's tab and mark the control. */
  function goTo(id: ControlId): void {
    const target = fixTarget(id)
    if (!target) return
    tab = target.tab
    flagged = target.id
    openControl = target.id
    drawBlueprint()
    drawTabs()
    drawPanel()
    showTab()
  }

  /** Work on an armour zone, turning the blueprint to the view that shows it square on. */
  function pickZone(zone: ZoneId): void {
    armourState.zone = zone
    view = ZONE_VIEW[zone] ?? view
    drawBlueprint()
    drawPanel()
  }

  /** The armour zone a fault's part names, if it names one. `armour` alone means the armour as a whole. */
  function armourZoneOf(part: string): ZoneId | 'any' | undefined {
    if (part === 'armour') return 'any'
    return ZONES.find((zone) => part === `armour.${zone}`)
  }

  /** Open the place where a fault is fixed. False when the design office has none for it. */
  function goToPart(part: string): boolean {
    const zone = armourZoneOf(part)
    if (zone) {
      if (zone !== 'any') armourState.zone = zone
      tab = 'armour'
      view = ZONE_VIEW[armourState.zone] ?? view
      panel.scrollTop = 0
      drawBlueprint()
      drawTabs()
      drawPanel()
      showTab()
      panel.focus({ preventScroll: true })
      return true
    }
    const target = fixTarget(part)
    if (target) goTo(target.id)
    return target !== undefined
  }

  /** The reactive tiles to draw on the map, with how a tile stands up to the chosen round. */
  function tilesOnDrawing(threat: Round | undefined): Partial<Record<ZoneId, ZoneTiles>> {
    const verdicts = threat && tiledVerdictsAgainst(sheet.protection, sheet.rollup.era, threat, armourState.rangeM)
    const tiles: Partial<Record<ZoneId, ZoneTiles>> = {}
    for (const zone of ZONES) {
      const grid = tileGrid(zone)
      if (grid && sheet.rollup.era[zone].tiles > 0) tiles[zone] = { grid, fitted: spec.era[zone], verdict: verdicts?.[zone] }
    }
    return tiles
  }

  function drawBlueprint(): void {
    VIEWS.forEach((id, index) => {
      const button = viewButtons[index]
      if (!button) return
      button.classList.toggle('view-on', id === view)
      button.setAttribute('aria-pressed', id === view ? 'true' : 'false')
    })
    // While the armour is being worked on, the drawing is the protection map.
    const threat = armourState.threat === 'none' ? undefined : THREATS[armourState.threat]
    const map = tab === 'armour'
      ? {
          selected: armourState.zone,
          verdicts: threat && verdictsAgainst(sheet.protection, threat, armourState.rangeM),
          tiles: tilesOnDrawing(threat),
          pick: pickZone,
        }
      : undefined
    cutButton.classList.toggle('view-on', cutaway)
    cutButton.setAttribute('aria-pressed', cutaway ? 'true' : 'false')
    blueprint.replaceChildren(...renderBlueprint(spec, sheet.geometry, view, goTo, map, cutaway ? sheet.interior : undefined))
  }

  function drawTitle(): void {
    const project = fill(O.project, { n: String(design.projectNo) })
    projectLine.textContent = daily.on() ? fill(STRINGS.daily.project, { project }) : sandbox.on ? fill(O.sandbox.project, { project }) : project
    nameLine.textContent = spec.name || X.unnamed
  }

  function drawTop(): void {
    drawTitle()
    drawBlueprint()
    const free = !Number.isFinite(limits.maxMassT)
    const scale = free ? Math.max(SANDBOX.barT, sheet.massT) : limits.maxMassT * BAR_SCALE
    limitMark.hidden = free
    AREAS.forEach((area, index) => {
      const segment = segments[index]
      if (segment) segment.style.width = `${fixed(Math.min(100, (sheet.rollup.massT[area] / scale) * 100), 2)}%`
    })
    const spare = limits.maxMassT - sheet.massT
    const over = spare < 0
    bar.classList.toggle('wbar-over', over)
    if (free) {
      bar.setAttribute('aria-label', fill(O.weightBarFree, { mass: fixed(sheet.massT, 1) }))
      barMass.textContent = fill(O.weightFree, { mass: fixed(sheet.massT, 1) })
      barSpare.textContent = O.weightNoLimit
    } else {
      bar.setAttribute('aria-label', fill(O.weightBarLabel, { mass: fixed(sheet.massT, 1), limit: fixed(limits.maxMassT, 1) }))
      barMass.textContent = fill(O.weightOf, { mass: fixed(sheet.massT, 1), limit: fixed(limits.maxMassT, 1) })
      barSpare.textContent = fill(over ? O.weightOver : O.weightSpare, { n: fixed(Math.abs(spare), 1) })
    }

    const u = D.units
    chipCost.textContent = money(sheet.unitCostKr)
    chipSpeed.textContent = fill(u.kmh, { n: fixed(sheet.mobility.topSpeedKmh, 0) })
    chipRange.textContent = fill(u.km, { n: fixed(sheet.mobility.rangeKm, 0) })
    chipPower.textContent = fill(u.hpPerTonne, { n: fixed(sheet.mobility.powerToWeightHpT, 1) })
    chipReliability.textContent = fill(u.outOf100, { n: fixed(sheet.reliabilityIndex, 0) })
    chipSpace.textContent = fill(u.cubicMetres, { n: fixed(sheet.growth.volumeM3, 1) })
    chipSpace.classList.toggle('chip-bad', sheet.growth.volumeM3 < 0)
  }

  /** Has this system something to fix? */
  function systemFaulty(id: System): boolean {
    if (id === 'faults') return sheet.issues.some((issue) => issue.severity === 'error')
    if (id === 'armour') return sheet.issues.some((issue) => armourZoneOf(issue.part) !== undefined)
    if (id === 'readouts') return false
    return CONTROLS.some((control) => control.tab === id && shown(control) && issuesFor(control.id).length > 0)
  }

  /**
   * Does this part get a row? The tracks-or-wheels row only where wheels are
   * allowed (or already fitted); the track parts only on tracks; the search
   * radar only with an anti-aircraft gun (or once fitted, so it can come off).
   */
  function shown(control: Control): boolean {
    const wheeled = wheelsOf(spec) > 0
    if (control.id === 'fireControl.searchRadar') return spec.fireControl.searchRadar || GUNS[spec.gun].antiAir
    if (control.id === 'runningGear.layout') return wheeled || limits.wheels === true
    if (TRACK_ONLY.includes(control.id)) return !wheeled
    return true
  }

  /** What a part holds now, in a few words, for its row. */
  function controlNow(control: Control): string {
    if (control.kind === 'choice') return control.text[control.get(spec)]?.name ?? ''
    if (control.kind === 'number') return fill(O.numberUnits[control.unit], { n: String(control.get(spec)) })
    return control.get(spec) ? O.fitted : O.notFitted
  }

  /** What a system's row says when shut. */
  function systemNow(id: System): string {
    const u = D.units
    if (id === 'readouts') {
      return fill(O.row.readouts, {
        speed: fill(u.kmh, { n: fixed(sheet.mobility.topSpeedKmh, 0) }),
        range: fill(u.km, { n: fixed(sheet.mobility.rangeKm, 0) }),
      })
    }
    if (id === 'faults') return sheet.issues.length > 0 ? fill(O.row.faultCount, { n: String(sheet.issues.length) }) : O.row.noFaults
    if (id === 'armour') return ''
    return CONTROLS.filter((control) => control.tab === id && shown(control)).slice(0, 2).map(controlNow).join(' · ')
  }

  /** The bar along the bottom: which page is open, and whether Saves wants a backup. */
  function drawTabs(): void {
    const page = pageOf(tab)
    if (page === 'design') designTab = tab
    for (const [id, button] of navButtons) {
      const name = O.tabs[id]
      let text: string = name
      let label: string = name
      if (id === 'saves' && saves.due()) {
        text = fill(STRINGS.saves.tabDue, { name })
        label = fill(STRINGS.saves.tabDueLabel, { name })
      } else if (id === 'saves' && saves.paused()) {
        text = fill(STRINGS.saves.tabDue, { name })
        label = fill(STRINGS.saves.tabPausedLabel, { name })
      } else if (id === 'design' && systemFaulty('faults')) {
        text = `${name} !`
        label = fill(O.tabHasFaults, { name })
      }
      button.textContent = text
      button.setAttribute('aria-label', label)
      if (id === page) button.setAttribute('aria-current', 'page')
      else button.removeAttribute('aria-current')
      button.classList.toggle('nav-on', id === page)
    }
  }

  /** Apply a change to the design and redraw everything. */
  function commit(change: (spec: VehicleSpec) => void): void {
    const wasOver = sheet.massT > limits.maxMassT
    change(spec)
    kept = saveStore(storage, store)
    sheet = buildStatSheet(spec, limits)
    officeSound(changeCue(wasOver, sheet.massT > limits.maxMassT))
    drawTop()
    drawTabs()
    drawPanel()
  }

  /**
   * One option on a single line: its name, then the change it makes or "fitted". The note shows
   * only where `withNote` asks (the fitted option of a choice, and every switch), so a list of
   * options stays short. What it would break always shows.
   */
  function optionButton(key: string, on: boolean, text: { name: string; note: string }, change: Preview | undefined, withNote = on): HTMLButtonElement {
    const button = el('button', on ? 'opt opt-on' : 'opt')
    button.type = 'button'
    button.dataset.key = key
    button.setAttribute('aria-checked', on ? 'true' : 'false')
    const headRow = el('span', 'opt-head')
    headRow.append(el('span', 'opt-name', text.name))
    if (on) headRow.append(el('span', 'opt-tag', O.fitted))
    else if (change) headRow.append(el('span', 'opt-delta', deltaText(change)))
    button.append(headRow)
    if (withNote && text.note) button.append(el('span', 'opt-note', text.note))
    // The fitted part's sketch, painted in the page's ink.
    const sketch = on ? SKETCHES[key] : undefined
    if (sketch) {
      const picture = el('span', 'opt-sketch')
      // A full address: a relative one in a CSS variable is looked up beside the stylesheet.
      picture.style.setProperty('--sketch', `url("${pageUrl(sketch, document.baseURI)}")`)
      picture.setAttribute('aria-hidden', 'true')
      button.append(picture)
    }
    const first = change?.newErrors[0]
    if (first) button.append(el('span', 'opt-warn', fill(O.wouldCause, { issue: issueText(first) })))
    return button
  }

  const isTechField = (id: string): id is TechField => (TECH_FIELDS as readonly string[]).includes(id)

  /**
   * A part as one row: its name, then what is fitted (`now`), marked when it has a fault.
   * Tapping the row opens it and closes any other. Only an open row builds its options,
   * so `body` is undefined while it is shut.
   */
  /** A row that opens when tapped: its name, then `now` (what it holds), marked when `faulty`. */
  function foldRow(
    key: string, label: string, now: string | HTMLElement, faulty: boolean,
    level: { open: boolean; toggle: () => void; className: string } = {
      open: openControl === key,
      toggle: () => { openControl = openControl === key ? undefined : key },
      className: 'ctl ctl-row',
    },
  ): { box: HTMLElement; open: boolean } {
    const open = level.open
    const box = el('section', open ? `${level.className} ctl-open` : level.className)
    if (faulty) box.classList.add('ctl-faulty')
    const heading = el('h3', 'ctl-heading')
    const head = el('button', 'ctl-head')
    head.type = 'button'
    head.dataset.key = `open:${key}`
    head.setAttribute('aria-expanded', open ? 'true' : 'false')
    const nowText = typeof now === 'string' ? now : now.textContent ?? ''
    if (nowText) head.setAttribute('aria-label', fill(faulty ? O.row.faultLabel : O.row.label, { name: label, now: nowText }))
    const sum = el('span', 'ctl-sum')
    if (faulty) sum.append(el('span', 'ctl-sum-fault', O.row.fault), ' ')
    sum.append(now)
    head.append(el('span', 'ctl-name', label), sum, el('span', 'ctl-chev'))
    head.addEventListener('click', () => {
      // Keep the tapped row where the finger left it, though the row above may have shut.
      const before = head.getBoundingClientRect().top
      level.toggle()
      drawPanel()
      const again = panel.querySelector<HTMLElement>(`[data-key="open:${key}"]`)
      if (again) panel.scrollTop += again.getBoundingClientRect().top - before
      // That was not a thumb scrolling the list, so it does not fold the drawing.
      foldFrom = panel.scrollTop
    })
    heading.append(head)
    box.append(heading)
    return { box, open }
  }

  /** A readout under the parts, folded into a row titled by its own heading. */
  function foldSection(key: string, section: HTMLElement): HTMLElement {
    const title = section.querySelector('h3')
    const { box, open } = foldRow(key, title?.textContent ?? '', '', false)
    if (!open) return box
    title?.remove()
    const body = el('div', 'ctl-body')
    body.append(section)
    box.append(body)
    return box
  }

  function frame(control: Control, now: string | HTMLElement): { box: HTMLElement; body: HTMLElement | undefined } {
    const text = STRINGS.controls[control.id]
    const issues = issuesFor(control.id)
    const { box, open } = foldRow(control.id, text.label, now, issues.length > 0)
    box.dataset.control = control.id
    if (!open) return { box, body: undefined }
    const body = el('div', 'ctl-body')
    if (text.note) body.append(el('p', 'ctl-note', text.note))
    for (const issue of issues) {
      const line = el('p', 'ctl-issue')
      line.append(el('strong', '', issue.severity === 'error' ? D.error : D.warning), ` ${issueText(issue)}`)
      body.append(line)
    }
    box.append(body)
    return { box, body }
  }

  function drawChoice(control: ChoiceControl): HTMLElement {
    const current = control.get(spec)
    const { box, body } = frame(control, control.text[current]?.name ?? '')
    if (!body) return box
    const group = el('div', 'opts')
    group.setAttribute('role', 'radiogroup')
    group.setAttribute('aria-label', STRINGS.controls[control.id].label)
    for (const option of control.options) {
      const text = control.text[option]
      if (!text) continue
      const on = option === current
      // A casemate is offered only where the tender is for a tank destroyer.
      if (!on && control.id === 'turret.shape' && isCasemate(option) && !limits.casemate) continue
      // Wheels only where the tender is for a wheeled vehicle.
      if (!on && control.id === 'runningGear.layout' && option !== 'tracks' && !limits.wheels) continue
      // So is a howitzer or a cannon only where the tender asks for its calibre.
      if (!on && control.id === 'gun' && isAskedFor(option) && !limits.allowedCalibresMm.includes(GUNS[option as keyof typeof GUNS].calibreMm)) continue
      // A part newer than the tender allows is shown, and cannot be picked.
      const comes = isTechField(control.id) ? generationOf(control.id, option) : 1
      const late = comes > (limits.generation ?? 1)
      // So is one of the tender's own time that the bureau has yet to research.
      const unknown = isTechField(control.id) && (limits.locked ?? []).includes(partKey(control.id, option))
      if (!on && (late || unknown)) {
        const locked = optionButton(`${control.id}:${option}`, false, text, undefined)
        locked.setAttribute('role', 'radio')
        locked.setAttribute('aria-disabled', 'true')
        locked.classList.add('opt-locked')
        locked.querySelector('.opt-head')?.append(el('span', 'opt-tag opt-tag-off', late ? fill(O.generation, { n: String(comes) }) : O.research))
        locked.append(el('span', 'opt-warn', late ? O.notYet : O.notResearched))
        group.append(locked)
        continue
      }
      const change = on ? undefined : preview(spec, limits, sheet, (copy) => control.set(copy, option))
      const button = optionButton(`${control.id}:${option}`, on, text, change)
      button.setAttribute('role', 'radio')
      button.addEventListener('click', () => commit((s) => control.set(s, option)))
      group.append(button)
    }
    body.append(group)
    return box
  }

  function drawToggle(control: ToggleControl): HTMLElement {
    const on = control.get(spec)
    const { box, body } = frame(control, on ? O.fitted : O.notFitted)
    if (!body) return box
    const change = preview(spec, limits, sheet, (copy) => control.set(copy, !on))
    const button = optionButton(control.id, on, control.text, change, true)
    if (!on) button.querySelector('.opt-head')?.append(el('span', 'opt-tag opt-tag-off', O.notFitted))
    button.setAttribute('role', 'switch')
    button.addEventListener('click', () => commit((s) => control.set(s, !on)))
    body.append(button)
    return box
  }

  function drawNumber(control: NumberControl): HTMLElement {
    const label = STRINGS.controls[control.id].label
    const show = (value: number): string => fill(O.numberUnits[control.unit], { n: String(value) })
    // The value sits in the row itself, so it can be read with the row shut and follows the slider.
    const value = el('output', 'num-value', show(control.get(spec)))
    const { box, body } = frame(control, value)
    if (!body) return box

    const row = el('div', 'num')
    const step = (direction: number, text: string, aria: string): HTMLButtonElement => {
      const button = el('button', 'num-step', text)
      button.type = 'button'
      button.dataset.key = `${control.id}:${direction}`
      button.setAttribute('aria-label', fill(aria, { name: label }))
      button.addEventListener('click', () => commit((s) => control.set(s, control.get(s) + direction * control.step)))
      return button
    }
    const slider = el('input', 'num-slider')
    slider.type = 'range'
    slider.min = String(control.min)
    slider.max = String(control.max)
    slider.step = String(control.step)
    slider.value = String(control.get(spec))
    slider.dataset.key = control.id
    slider.setAttribute('aria-label', label)
    // While the thumb is being dragged, only the numbers move. The panel is
    // redrawn when the thumb is let go, so the slider is not replaced mid-drag.
    slider.addEventListener('input', () => {
      control.set(spec, Number(slider.value))
      sheet = buildStatSheet(spec, limits)
      value.textContent = show(control.get(spec))
      drawTop()
      drawTabs()
    })
    slider.addEventListener('change', () => commit(() => undefined))
    row.append(step(-1, '−', O.less), slider, step(1, '+', O.more))
    body.append(row)
    return box
  }

  function drawFaults(): HTMLElement {
    const box = el('div', 'faults')
    const startAgain = el('div', 'again')
    startAgain.append(el('p', 'ctl-note', fill(O.basedOn, { name: BASELINE_SPEC.name })), reset)
    if (sheet.issues.length === 0) {
      box.append(el('p', 'ds-clear', D.noFaults), startAgain)
      return box
    }
    const list = el('ul', 'ds-faults')
    for (const issue of sheet.issues) {
      const item = el('li', `ds-fault ds-fault-${issue.severity}`)
      const words = el('div', 'ds-fault-words')
      words.append(
        el('span', 'ds-fault-kind', issue.severity === 'error' ? D.error : D.warning),
        el('span', 'ds-fault-text', issueText(issue)),
      )
      item.append(words)
      if (fixTarget(issue.part) || armourZoneOf(issue.part)) {
        const fix = el('button', 'fix', O.fixIt)
        fix.type = 'button'
        fix.dataset.key = `fix:${issue.code}:${issue.part}`
        fix.addEventListener('click', () => goToPart(issue.part))
        item.append(fix)
      }
      list.append(item)
    }
    box.append(list)
    box.append(startAgain)
    return box
  }

  /** Takes the screen over the office away. It is told first, so it can stop what it was drawing. */
  function closeRange(): void {
    root.classList.remove('office-away')
    for (const screen of range.children) screen.dispatchEvent(new Event('shut'))
    range.replaceChildren()
  }

  function openRange(): void {
    // The shop builds a prototype of the design as it stands, and keeps it.
    keepRevision(design)
    kept = saveStore(storage, store)
    drawPanel()
    showRange({ spec, sheet }, 'to-range')
  }

  /** The range's report on a tank, over the office. `from` is the button it was opened with. */
  function showRange(run: Pick<RangeScreenArgs, 'spec' | 'sheet' | 'prototype'>, from: string): void {
    const screen = renderRangeScreen({
      ...run,
      limits,
      marks,
      projectNo: design.projectNo,
      paint: paintOf(design),
      graphics: graphicsLink,
      back: () => {
        closeRange()
        panel.querySelector<HTMLElement>(`[data-key="${from}"]`)?.focus({ preventScroll: true })
      },
      fix: (part) => {
        closeRange()
        goToPart(part)
      },
      fixZone: (zone) => {
        closeRange()
        goToPart(`armour.${zone}`)
      },
    })
    range.replaceChildren(screen)
    root.classList.add('office-away')
    screen.focus({ preventScroll: true })
  }

  /** One against one, against the rivals and the threat tanks. */
  function openDuels(): void {
    const screen = renderDuelScreen({
      spec,
      limits,
      projectNo: design.projectNo,
      name: spec.name || X.unnamed,
      back: () => {
        closeRange()
        panel.querySelector<HTMLElement>('[data-key="to-duels"]')?.focus({ preventScroll: true })
      },
      fix: (part) => {
        closeRange()
        goToPart(part)
      },
      fixZone: (zone) => {
        closeRange()
        goToPart(`armour.${zone}`)
      },
    })
    range.replaceChildren(screen)
    root.classList.add('office-away')
    screen.focus({ preventScroll: true })
  }

  /** Three or four of the design against a platoon. */
  function openBattles(): void {
    const screen = renderBattleScreen({
      spec,
      limits,
      projectNo: design.projectNo,
      name: spec.name || X.unnamed,
      paint: paintOf(design),
      graphics: graphicsLink,
      back: () => {
        closeRange()
        panel.querySelector<HTMLElement>('[data-key="to-battles"]')?.focus({ preventScroll: true })
      },
      fix: (part) => {
        closeRange()
        goToPart(part)
      },
      fixZone: (zone) => {
        closeRange()
        goToPart(`armour.${zone}`)
      },
    })
    range.replaceChildren(screen)
    root.classList.add('office-away')
    screen.focus({ preventScroll: true })
  }

  /** The way to the proving ground. A design the shop cannot build does not go. */
  function drawTrials(): HTMLElement {
    const T = O.trials
    const box = el('div', 'trials')
    box.append(el('h3', 'ds-group-title', T.title))
    if (sheet.issues.some((issue) => issue.severity === 'error')) {
      const toFaults = actionButton('to-faults', T.toFaults)
      toFaults.addEventListener('click', () => {
        tab = 'faults'
        panel.scrollTop = 0
        drawTabs()
        drawPanel()
        showTab()
      })
      box.append(el('p', 'ctl-issue', T.blocked), toFaults)
    } else {
      const send = actionButton('to-range', T.send)
      send.classList.add('btn-go')
      send.addEventListener('click', openRange)
      box.append(send)
    }
    // The button first: what the tests are is there to read, not to scroll past.
    box.append(el('p', 'ctl-note', T.about))
    const E = STRINGS.duel.entry
    const duels = el('section', 'protos')
    duels.append(el('h3', 'ds-group-title', E.title), el('p', 'ctl-note', fill(E.about, { n: String(DUEL.runs) })))
    if (sheet.issues.some((issue) => issue.severity === 'error')) duels.append(el('p', 'ctl-issue', T.blocked))
    else {
      const toDuels = actionButton('to-duels', E.send)
      toDuels.addEventListener('click', openDuels)
      duels.append(toDuels)
    }
    box.append(duels)
    const P = STRINGS.battle.entry
    const battles = el('section', 'protos')
    battles.append(el('h3', 'ds-group-title', P.title), el('p', 'ctl-note', fill(P.about, { n: String(BATTLE.runs) })))
    if (sheet.issues.some((issue) => issue.severity === 'error')) battles.append(el('p', 'ctl-issue', T.blocked))
    else {
      const toBattles = actionButton('to-battles', P.send)
      toBattles.addEventListener('click', openBattles)
      battles.append(toBattles)
    }
    box.append(battles)
    box.append(drawPaint())
    box.append(drawQuality())
    box.append(drawPrototypes())
    return box
  }

  /** How finely the 3D views draw: left to the game, or picked. */
  function drawQuality(): HTMLElement {
    const G = STRINGS.graphics
    const box = el('section', 'protos')
    box.append(el('h3', 'ds-group-title', G.title), el('p', 'ctl-note', G.about))
    const group = el('div', 'paints')
    group.setAttribute('role', 'radiogroup')
    group.setAttribute('aria-label', G.listLabel)
    for (const id of GRAPHICS_SETTINGS) {
      const on = id === graphics.setting
      const button = el('button', on ? 'opt opt-on' : 'opt')
      button.type = 'button'
      button.dataset.key = `graphics:${id}`
      button.setAttribute('role', 'radio')
      button.setAttribute('aria-checked', on ? 'true' : 'false')
      const headRow = el('span', 'opt-head')
      headRow.append(el('span', 'opt-name', G.settings[id].name))
      if (on) headRow.append(el('span', 'opt-tag', G.picked))
      const note = id === 'auto' ? fill(G.settings.auto.note, { tier: G.tiers[graphics.auto] }) : G.settings[id].note
      button.append(headRow, el('span', 'opt-note', note))
      button.addEventListener('click', () => {
        if (id === graphics.setting) return
        graphics = pickGraphics(graphics, id)
        saveGraphics(storage, graphics)
        drawPanel()
        panel.querySelector<HTMLElement>(`[data-key="graphics:${id}"]`)?.focus({ preventScroll: true })
      })
      group.append(button)
    }
    const last = graphics.measured
    const line = last ? fill(G.measured, { fps: String(last.fps), tier: G.tiers[last.tier] }) : G.notMeasured
    const said = el('p', 'ctl-note quality-line', line)
    said.dataset.key = 'graphics-measured'
    box.append(group, said)
    return box
  }

  /** The paint shop. Paint is looks only: picking one changes nothing but the 3D views. */
  function drawPaint(): HTMLElement {
    const P = STRINGS.paint
    const box = el('section', 'protos')
    box.append(el('h3', 'ds-group-title', P.title), el('p', 'ctl-note', P.about))
    const group = el('div', 'paints')
    group.setAttribute('role', 'radiogroup')
    group.setAttribute('aria-label', P.listLabel)
    const worn = paintOf(design)
    for (const id of PAINT_IDS) {
      const on = id === worn
      const button = el('button', on ? 'opt opt-on' : 'opt')
      button.type = 'button'
      button.dataset.key = `paint:${id}`
      button.setAttribute('role', 'radio')
      button.setAttribute('aria-checked', on ? 'true' : 'false')
      const headRow = el('span', 'opt-head')
      headRow.append(el('span', 'opt-name', P.schemes[id].name))
      if (on) headRow.append(el('span', 'opt-tag', P.worn))
      // A strip of the colours, in the shares the scheme wears them.
      const strip = el('span', 'paint-strip')
      strip.setAttribute('aria-hidden', 'true')
      const scheme = PAINT[id]
      let rest = 1
      for (const patch of scheme.patches) rest -= patch.share
      for (const part of [{ colour: scheme.body, share: rest }, ...scheme.patches]) {
        const chip = el('span', 'paint-chip')
        chip.style.background = part.colour
        chip.style.flexGrow = String(part.share)
        strip.append(chip)
      }
      button.append(headRow, strip, el('span', 'opt-note', P.schemes[id].note))
      button.addEventListener('click', () => {
        if (id === paintOf(design)) return
        setPaint(design, id)
        kept = saveStore(storage, store)
        drawPanel()
        panel.querySelector<HTMLElement>(`[data-key="paint:${id}"]`)?.focus({ preventScroll: true })
      })
      group.append(button)
    }
    box.append(group)
    return box
  }

  /** Which two builds the comparison is set to, by revision number; nought is the drawing board. */
  let pickEarlier: number | null = null
  let pickLater: number | null = null

  function openCompare(earlier: CompareSide, later: CompareSide): void {
    const screen = renderCompareScreen({
      earlier,
      later,
      limits,
      seed: design.projectNo,
      back: () => {
        closeRange()
        panel.querySelector<HTMLElement>('[data-key="compare-go"]')?.focus({ preventScroll: true })
      },
    })
    range.replaceChildren(screen)
    root.classList.add('office-away')
    screen.focus({ preventScroll: true })
  }

  /** The prototypes built from this design, and the way to set two of them side by side. */
  function drawPrototypes(): HTMLElement {
    const P = O.compare
    const box = el('section', 'protos')
    box.append(el('h3', 'ds-group-title', P.title), el('p', 'ctl-note', P.about))
    const revisions = design.revisions
    const last = lastRevision(design)
    if (!last) {
      box.append(el('p', 'ctl-note', P.none))
      return box
    }
    // The newest revision the board is the same build as, if it is any of them.
    const match = [...revisions].reverse().find((revision) => sameBuild(revision.spec, spec))
    const boardChanged = !match
    const where = match === last ? P.boardSame : match ? P.boardBack : P.boardChanged
    box.append(el('p', 'ctl-note', fill(where, { n: String((match ?? last).no) })))

    const sides = new Map<number, CompareSide>()
    for (const revision of revisions) {
      sides.set(revision.no, {
        label: fill(P.revision, { n: String(revision.no) }),
        build: { spec: revision.spec, sheet: buildStatSheet(revision.spec, limits) },
      })
    }
    if (boardChanged) sides.set(0, { label: P.board, build: { spec, sheet } })

    const list = el('ol', 'proto-list')
    list.setAttribute('aria-label', P.listLabel)
    for (const revision of revisions) {
      const side = sides.get(revision.no)!
      const item = el('li', 'proto')
      const words = el('div', 'proto-words')
      words.append(
        el('span', 'proto-name', revision === last ? `${side.label} · ${P.latest}` : side.label),
        el('span', 'proto-sum', fill(P.summary, { mass: fixed(side.build.sheet.massT, 1), cost: money(side.build.sheet.unitCostKr) })),
      )
      item.append(words)
      if (!sameBuild(revision.spec, spec)) {
        const restore = actionButton(`proto-restore-${revision.no}`, P.restore)
        twoTap(restore, P.restore, P.restoreConfirm, () => {
          restoreRevision(design, revision.no)
          showCurrent()
        })
        item.append(restore)
      }
      list.append(item)
    }
    box.append(list)

    // The order the two are offered in: oldest first, the board last.
    const order = [...sides.keys()].sort((a, b) => (a === 0 ? 1 : b === 0 ? -1 : a - b))
    if (order.length < 2) return box
    if (pickEarlier === null || !sides.has(pickEarlier)) pickEarlier = order[order.length - 2]!
    if (pickLater === null || !sides.has(pickLater)) pickLater = order[order.length - 1]!

    const pickers = el('div', 'proto-pick')
    const picker = (key: string, label: string, chosen: number, set: (no: number) => void): HTMLElement => {
      const wrap = el('label', 'proto-picker')
      wrap.append(el('span', 'proto-pick-label', label))
      const select = el('select', 'proto-select')
      select.dataset.key = key
      for (const no of order) {
        const option = el('option', '', sides.get(no)!.label)
        option.value = String(no)
        option.selected = no === chosen
        select.append(option)
      }
      select.addEventListener('change', () => set(Number(select.value)))
      wrap.append(select)
      return wrap
    }
    pickers.append(
      picker('compare-earlier', P.pickEarlier, pickEarlier, (no) => { pickEarlier = no }),
      picker('compare-later', P.pickLater, pickLater, (no) => { pickLater = no }),
    )
    const go = actionButton('compare-go', P.go)
    go.addEventListener('click', () => {
      const earlier = sides.get(pickEarlier ?? -1)
      const later = sides.get(pickLater ?? -1)
      if (earlier && later) openCompare(earlier, later)
    })
    box.append(pickers, go)
    return box
  }

  /** The rounds the fitted gun fires. Read only for now: the load for a trial is chosen later. */
  function drawAmmo(): HTMLElement {
    const R = STRINGS.ammo
    const gun = GUNS[spec.gun]
    const supplied = limits.allowedCalibresMm.includes(gun.calibreMm)
    const box = el('section', 'ctl')
    box.append(el('h3', 'ctl-label', supplied ? R.title : R.ownTitle))
    if (!supplied) box.append(el('p', 'ctl-note', R.notSupplied))
    const list = el('dl', 'ds-rows')
    for (const { id, issue, round } of gunRounds(spec)) {
      const row = el('div', 'ammo')
      const line = round.kind === 'kinetic'
        ? fill(R.kinetic, {
            kind: R.kinds.kinetic, speed: String(round.speedMs), pen: fixed(round.penMm, 0),
            far: fixed(penetrationAt(round, 2000), 0),
          })
        : fill(issue === 'gunMissile' ? R.missile : R.shaped, { kind: R.kinds.shaped, speed: String(round.speedMs), pen: fixed(round.penMm, 0) })
      const issueName = round.kind === 'kinetic'
        ? STRINGS.parts.kineticIssues[issue as KineticIssue].name
        : STRINGS.parts.shapedIssues[issue as ShapedIssue].name
      const name = issue === 'supplied' ? STRINGS.rounds[id] : fill(R.own, { round: STRINGS.rounds[id], issue: issueName })
      row.append(el('dt', 'opt-name', name), el('dd', 'ammo-line', line))
      list.append(row)
    }
    box.append(list, el('p', 'ctl-note', R.note))
    return box
  }

  /** A button that acts on the second tap, so a slip of the thumb does not lose a design. */
  function twoTap(button: HTMLButtonElement, label: string, confirm: string, action: () => void): void {
    let armed = false
    let disarm: number | undefined
    const rest = (): void => {
      armed = false
      button.textContent = label
      button.classList.remove('btn-armed')
    }
    button.addEventListener('click', () => {
      window.clearTimeout(disarm)
      if (!armed) {
        armed = true
        button.textContent = confirm
        button.classList.add('btn-armed')
        disarm = window.setTimeout(rest, 4000)
        return
      }
      rest()
      action()
    })
  }

  /** Put whichever design the store says is current on the board. */
  function showCurrent(): void {
    design = currentDesign(store)
    pickEarlier = null
    pickLater = null
    spec = design.spec
    panel.scrollTop = 0
    commit(() => undefined)
  }

  function actionButton(key: string, label: string): HTMLButtonElement {
    const button = el('button', 'btn', label)
    button.type = 'button'
    button.dataset.key = key
    return button
  }

  function faultCount(count: number): string {
    if (count === 0) return X.noFaults
    return count === 1 ? X.oneFault : fill(X.manyFaults, { n: String(count) })
  }

  /** This design on Saves: its name, and new, copy and scrap. */
  function drawThisDesign(): HTMLElement[] {
    const naming = el('section', 'ctl')
    const label = el('label', 'ctl-label', X.nameLabel)
    label.htmlFor = 'design-name'
    const input = el('input', 'name-input')
    input.id = 'design-name'
    input.type = 'text'
    input.maxLength = NAME_MAX
    input.placeholder = X.namePlaceholder
    input.autocomplete = 'off'
    input.enterKeyHint = 'done'
    input.value = spec.name
    input.dataset.key = 'design-name'
    // Typing changes the name at once, but the box is only tidied when the
    // player leaves it, so a space can be typed without being trimmed away.
    input.addEventListener('input', () => {
      spec.name = cleanName(input.value)
      kept = saveStore(storage, store)
      drawTitle()
    })
    // The page is not drawn again: that would take away the button whose tap ended the typing.
    input.addEventListener('change', () => {
      input.value = spec.name
      const shown = panel.querySelector('[data-key="fold:design"] .ctl-sum')
      if (shown) shown.textContent = spec.name || X.unnamed
    })
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') input.blur()
    })
    naming.append(label, input)
    const note = el('p', kept ? 'ctl-note' : 'ctl-issue', `${fill(O.project, { n: String(design.projectNo) })}. ${kept ? X.kept : X.notKept}`)
    naming.append(note)

    const actions = el('div', 'actions')
    const full = store.designs.length >= MAX_DESIGNS
    const fresh = actionButton('design-new', X.newDesign)
    const copy = actionButton('design-copy', X.copy)
    fresh.disabled = copy.disabled = full
    fresh.addEventListener('click', () => {
      if (addDesign(store)) showCurrent()
    })
    copy.addEventListener('click', () => {
      const from = structuredClone(spec)
      if (from.name) from.name = fill(X.copyName, { name: from.name })
      const paint = paintOf(design)
      if (addDesign(store, from)) {
        // A copy is painted like the design it was copied from.
        setPaint(currentDesign(store), paint)
        showCurrent()
      }
    })
    const scrap = actionButton('design-scrap', X.scrap)
    const scrapNo = design.projectNo
    twoTap(scrap, X.scrap, X.scrapConfirm, () => {
      scrapDesign(store, scrapNo)
      showCurrent()
    })
    actions.append(fresh, copy, scrap)
    if (full) actions.append(el('p', 'ctl-issue', X.full))
    return [naming, actions]
  }

  /** Every design in the plan chest, to put one on the board. */
  function drawDesignList(): HTMLElement[] {
    const rows = el('div', 'opts')
    for (const item of store.designs) {
      const on = item.projectNo === design.projectNo
      const stats = on ? sheet : buildStatSheet(item.spec, limits)
      const row = el('button', on ? 'opt opt-on' : 'opt')
      row.type = 'button'
      row.dataset.key = `design:${item.projectNo}`
      if (on) row.setAttribute('aria-current', 'true')
      const headRow = el('span', 'opt-head')
      headRow.append(el('span', 'opt-name', item.spec.name || X.unnamed))
      if (on) headRow.append(el('span', 'opt-tag', X.onTheBoard))
      row.append(
        headRow,
        el('span', 'opt-note', fill(O.project, { n: String(item.projectNo) })),
        el('span', 'opt-delta', fill(X.summary, {
          mass: fixed(stats.massT, 1), cost: money(stats.unitCostKr), faults: faultCount(stats.issues.length),
        })),
      )
      row.addEventListener('click', () => {
        openDesign(store, item.projectNo)
        showCurrent()
      })
      rows.append(row)
    }
    return [rows]
  }

  /** Saves: one row open at a time, This design first. */
  function drawSaves(): HTMLElement[] {
    const reminder = saves.reminder()
    const list = drawFolds({
      folds: [
        { key: 'design', title: X.thisDesign, summary: spec.name || X.unnamed, draw: drawThisDesign },
        {
          key: 'designs', title: X.listTitle, draw: drawDesignList,
          summary: fill(X.listCount, { n: String(store.designs.length), max: String(MAX_DESIGNS) }),
        },
        ...saves.folds(),
      ],
      state: savesFold,
      redraw: drawPanel,
      scroller: panel,
      status: saves.status(),
      changed: saves.quiet,
    })
    return reminder ? [reminder, list] : [list]
  }

  /** The first-contract guide, for the top of the page. Null after the first tender. */
  function drawGuide(): HTMLElement | null {
    const faults = sheet.issues.filter((issue) => issue.severity === 'error').length
    const state = sandbox.on || daily.on() ? null : bureau.guide(spec, faults)
    if (!state) return null
    return renderGuide(state, {
      hidden: guideHidden,
      go: (action) => {
        if (action === 'part') {
          goToPart(GUIDE.part)
          return
        }
        if (action === 'report') {
          bureau.report()
          return
        }
        tab = action === 'faults' ? 'faults' : 'bureau'
        panel.scrollTop = 0
        drawTabs()
        drawPanel()
        showTab()
        if (state.step in GUIDE_SECTIONS) showSection(GUIDE_SECTIONS[state.step as keyof typeof GUIDE_SECTIONS])
      },
      hide: (hidden) => {
        guideHidden = hidden
        saveGuideHidden(storage, hidden)
        drawPanel()
      },
    })
  }

  /** The sandbox switch and its weight limit: at the top of the bureau page while it is on, at the foot while it is off. */
  function drawSandbox(): HTMLElement {
    const X = O.sandbox
    const box = el('section', 'ctl')
    box.dataset.key = 'sandbox'
    box.append(el('h3', 'ctl-label', X.title), el('p', 'ctl-note', X.note))
    const change = (next: () => void): void => {
      next()
      saveSandbox(storage, sandbox)
      // One or the other: the sandbox takes the office off the challenge.
      if (sandbox.on) daily.stop()
      limits = limitsNow(careerLimits(bureau.career()))
      marks = marksNow(tenderOf(bureau.career()).marks)
      commit(() => undefined)
    }
    const toggle = optionButton('sandbox-switch', sandbox.on, X.switch, undefined, true)
    toggle.querySelector('.opt-tag')?.remove()
    toggle.querySelector('.opt-head')?.append(el('span', sandbox.on ? 'opt-tag' : 'opt-tag opt-tag-off', sandbox.on ? X.on : X.off))
    toggle.setAttribute('role', 'switch')
    toggle.addEventListener('click', () => change(() => { sandbox.on = !sandbox.on }))
    box.append(toggle)
    if (!sandbox.on) return box
    box.append(el('h3', 'ctl-label', X.limitLabel), el('p', 'ctl-note', X.limitNote))
    const group = el('div', 'opts')
    group.setAttribute('role', 'radiogroup')
    group.setAttribute('aria-label', X.limitLabel)
    for (const id of SANDBOX_LIMIT_IDS) {
      const pact = SANDBOX.limits[id]
      const text = X.limits[id]
      const name = pact ? fill(text.name, { n: fixed(pact.maxMassT, 0) }) : text.name
      const button = optionButton(`sandbox-limit:${id}`, sandbox.limit === id, { name, note: text.note }, undefined)
      const chosen = button.querySelector('.opt-tag')
      if (chosen) chosen.textContent = X.chosen
      button.setAttribute('role', 'radio')
      button.addEventListener('click', () => change(() => { sandbox.limit = id }))
      group.append(button)
    }
    box.append(group)
    return box
  }

  /** One system of the design list: a row that opens to its parts, or its readout. */
  function drawSystem(id: System): HTMLElement {
    const { box, open } = foldRow(`sys:${id}`, O.tabs[id], systemNow(id), systemFaulty(id), {
      open: tab === id,
      toggle: () => {
        tab = tab === id ? 'design' : id
        openControl = undefined
        // The armour's drawing is the protection map: unfold it and turn it to the zone being worked on.
        if (tab === 'armour') {
          view = ZONE_VIEW[armourState.zone] ?? view
          setFolded(false)
        }
        drawBlueprint()
        drawTabs()
      },
      className: 'sys-row',
    })
    if (!open) return box
    const body = el('div', 'sys-body')
    body.append(...systemParts(id))
    box.append(body)
    return box
  }

  /** What an open system holds. */
  function systemParts(id: System): HTMLElement[] {
    if (id === 'readouts') return [renderReadouts(sheet, limits)]
    if (id === 'faults') return [drawFaults()]
    if (id === 'armour') {
      return [renderArmourTab({
        generation: limits.generation ?? 1,
        locked: limits.locked ?? [],
        spec, sheet, state: armourState, commit, goTo, pickZone,
        refresh: () => {
          drawBlueprint()
          drawPanel()
        },
        nudge: (change) => {
          change(spec)
          sheet = buildStatSheet(spec, limits)
          drawTop()
          drawTabs()
          return sheet
        },
      })]
    }
    const parts: HTMLElement[] = []
    for (const control of CONTROLS) {
      if (control.tab !== id || !shown(control)) continue
      if (control.kind === 'choice') parts.push(drawChoice(control))
      else if (control.kind === 'number') parts.push(drawNumber(control))
      else parts.push(drawToggle(control))
    }
    // The readouts under the parts fold too.
    if (id === 'gun') parts.push(foldSection('read:ammo', drawAmmo()))
    if (id === 'gun' || id === 'fireControl') parts.push(foldSection('read:gunnery', renderGunnery(sheet)))
    if (id === 'crew' || id === 'fireControl') parts.push(foldSection('read:stations', renderStations(sheet)))
    return parts
  }

  function drawPanel(): void {
    const scroll = panel.scrollTop
    const active = document.activeElement
    const focusKey = active instanceof HTMLElement && panel.contains(active) ? active.dataset.key : undefined

    const parts: HTMLElement[] = []
    const guide = drawGuide()
    if (guide) parts.push(guide)
    const page = pageOf(tab)
    if (page === 'trials') parts.push(drawTrials())
    else if (page === 'bureau') {
      const extras = [daily.draw(), drawSandbox()]
      const career = daily.on() ? el('p', 'ctl-note', STRINGS.daily.waits) : sandbox.on ? el('p', 'ctl-note', O.sandbox.waits) : bureau.draw()
      // The career comes first, and the challenge and the sandbox wait at the foot until one of them is on.
      if (daily.on() || sandbox.on) parts.push(...extras, career)
      else parts.push(career, ...extras)
    }
    else if (page === 'saves') parts.push(...drawSaves())
    else for (const id of SYSTEMS) parts.push(drawSystem(id))
    // The words on this page that want explaining, for someone new to tanks.
    const words = renderGlossary(pageTextOf(parts), glossaryState)
    if (words) parts.push(words)
    panel.replaceChildren(...parts)
    panel.setAttribute('aria-label', O.tabs[page])
    panel.scrollTop = scroll

    if (flagged) {
      const box = panel.querySelector<HTMLElement>(`[data-control="${flagged}"]`)
      flagged = undefined
      if (box) {
        box.classList.add('ctl-flag')
        box.scrollIntoView({ block: 'start' })
        box.querySelector<HTMLElement>('button, input')?.focus({ preventScroll: true })
      }
    } else if (focusKey) {
      panel.querySelector<HTMLElement>(`[data-key="${focusKey}"]`)?.focus({ preventScroll: true })
    }
  }

  // --- Start again: back to the baseline's parts, keeping the name and number.
  twoTap(reset, O.reset, O.resetConfirm, () => {
    const name = spec.name
    design.spec = cleanSpec(BASELINE_SPEC)
    design.spec.name = name
    spec = design.spec
    commit(() => undefined)
  })

  // A saved career may be on a later tender than the first.
  const now = tenderOf(bureau.career())
  limits = limitsNow(careerLimits(bureau.career()))
  marks = marksNow(now.marks)
  sheet = buildStatSheet(spec, limits)
  drawTop()
  drawTabs()
  drawPanel()

  function openTab(id: 'trials' | 'bureau' | 'saves'): void {
    // Asked for from the menu, a report may be lying over the office.
    closeRange()
    tab = id
    panel.scrollTop = 0
    drawBlueprint()
    drawTabs()
    drawPanel()
    showTab()
  }

  /** The challenge was switched on or off: work to its limits, or the career's again. */
  function challengeChanged(): void {
    if (daily.on() && sandbox.on) {
      sandbox.on = false
      saveSandbox(storage, sandbox)
    }
    limits = limitsNow(careerLimits(bureau.career()))
    marks = marksNow(tenderOf(bureau.career()).marks)
    commit(() => undefined)
  }

  function firstShoot(): void {
    const old = BASELINE_SPEC.fireControl.night
    if (sandbox.on || daily.on() || spec.fireControl.night !== old || !firstShootDue(storage)) return
    const fit = (s: VehicleSpec): void => { s.fireControl.night = FIRST_SHOOT.sight }
    openFirstShoot({
      storage,
      limits,
      marks,
      projectNo: design.projectNo,
      paint: paintOf(design),
      graphics: graphicsLink,
      board: () => ({ spec, sheet }),
      trade: deltaText(preview(spec, limits, sheet, fit)),
      fit: () => commit(fit),
      done: () => root.querySelector<HTMLElement>('[data-key="guide:go"]')?.focus({ preventScroll: true }),
    })
  }

  return {
    root,
    openTab,
    openChallenge: () => {
      daily.start()
      challengeChanged()
      openTab('bureau')
    },
    leaveChallenge: () => {
      if (!daily.on() && !sandbox.on) return
      if (daily.on()) daily.stop()
      if (sandbox.on) {
        sandbox.on = false
        saveSandbox(storage, sandbox)
      }
      challengeChanged()
    },
    restartCareer: () => {
      bureau.restart()
      openTab('bureau')
    },
    savesCard: () => saves.card(),
    openSaves: (row) => {
      savesFold.open = row
      saves.quiet()
      openTab('saves')
    },
    firstShoot,
    career: () => bureau.career(),
  }
}
