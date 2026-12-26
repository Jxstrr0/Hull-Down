// The coached first shoot. A newcomer's first minute is not a page of parts:
// it is the army's Type 1 on the night range, missing what its old sight
// cannot see. One tap fits the better sight, the tank shoots again, and the
// new sight stays on the drawing board, so the first-contract guide carries
// on from there. The shoots are the proving ground's own, run by the same sim.
//
// Shown once on a phone (`hulldown.firstShoot`, never in a save, a code or
// the cloud copy) and only on a career that has not started. Skip leaves at
// any time, and a phone with no 3D goes straight to the design office.
import { createShootEar, createShootOfficer, droneAt, voiceOf } from '../audio/cues'
import { officeSound, sound } from '../audio/gameSound'
import { BASELINE_SPEC } from '../data/baseline'
import { FEEL, FIRST_SHOOT } from '../data/feel'
import type { PaintId } from '../data/paint'
import type { Marks } from '../data/range'
import { STRINGS, fill } from '../data/strings'
import type { KeyValue } from '../persist/designs'
import type { RangeView } from '../render/rangeScene'
import type { ReelFrame } from '../render/shootReel'
import { sameTank } from '../sim/career/career'
import type { GunneryResult } from '../sim/trials'
import type { Limits, StatSheet, VehicleSpec } from '../sim/vehicle'
import { el } from './dom'
import { jolt, momentOfCue, stampOver } from './feel'
import { runRange } from './rangeRunner'
import type { GraphicsLink } from './rangeScreen'

const F = STRINGS.firstShoot

export const FIRST_SHOOT_KEY = 'hulldown.firstShoot'
const DONE = 'done'

/** True until the shoot has been seen or skipped here. Where nothing can be kept it is not offered, or it would come back every time. */
export function firstShootDue(storage: KeyValue): boolean {
  try {
    return storage.getItem(FIRST_SHOOT_KEY) !== DONE
  } catch {
    return false
  }
}

export interface FirstShootArgs {
  storage: KeyValue
  limits: Limits
  marks: Marks
  projectNo: number
  paint: PaintId
  graphics: GraphicsLink
  /** The design on the board now, and what it comes to. */
  board(): { spec: VehicleSpec; sheet: StatSheet }
  /** What the better sight would change, in tonnes and money. */
  trade: string
  /** Fit the better sight to the design on the board. */
  fit(): void
  /** It is over, or was skipped: the design office is next. */
  done(): void
}

/** How each target stands at a moment of the reel: hit, missed, or null while it is still to come. */
export function boardsAt(run: Pick<GunneryResult, 'targets'>, reel: Pick<ReelFrame, 'targetIndex' | 'phase' | 'struck' | 'done'>): (boolean | null)[] {
  return run.targets.map((target, index) => {
    if (reel.done || index < reel.targetIndex) return target.hit
    if (index > reel.targetIndex) return null
    if (reel.phase === 'unseen' || reel.phase === 'tooSlow') return false
    return reel.struck ? true : null
  })
}

export function openFirstShoot(args: FirstShootArgs): void {
  const need = args.marks.hits.night
  const box = el('dialog', 'feel-page first-shoot')
  box.setAttribute('aria-label', F.label)
  const head = el('div', 'first-head')
  const skip = el('button', 'btn', F.skip)
  skip.type = 'button'
  head.append(el('p', 'first-kicker', F.kicker), skip)
  const stage = el('div', 'rg-view-stage first-stage')
  const boards = el('ol', 'first-boards')
  const line = el('p', 'first-line', F.loading)
  line.setAttribute('role', 'status')
  const way = el('div', 'first-way')
  box.append(head, stage, boards, line, way)

  // The tank on the board may already be the player's own.
  const theirs = sameTank(args.board().spec, BASELINE_SPEC)
  const intro = fill(theirs ? F.intro : F.introOwn, { need: String(need) })

  let view: RangeView | undefined
  let over = false
  /** Counts the shoots, so nothing left over from the first speaks into the second. */
  let shootNo = 0
  let timer = 0
  let playing = false

  const close = (): void => {
    if (over) return
    over = true
    window.clearTimeout(timer)
    view?.dispose()
    sound.still()
    try {
      args.storage.setItem(FIRST_SHOOT_KEY, DONE)
    } catch {
      // Not kept: the career has not started, so it may be offered once more.
    }
    box.close()
    box.remove()
    args.done()
  }
  skip.addEventListener('click', close)
  box.addEventListener('cancel', (event) => {
    event.preventDefault()
    close()
  })

  const say = (words: string): void => {
    if (line.textContent !== words) line.textContent = words
  }

  const drawBoards = (run: GunneryResult, marks: readonly (boolean | null)[]): void => {
    const now = marks.join()
    if (boards.dataset.now === now) return
    boards.dataset.now = now
    boards.replaceChildren(...run.targets.map((target, index) => {
      const mark = marks[index]
      const item = el('li', mark === null || mark === undefined ? 'first-board' : mark ? 'first-board first-hit' : 'first-board first-miss')
      item.append(
        el('span', 'first-mark', mark === null || mark === undefined ? '·' : mark ? '✓' : '✗'),
        el('span', 'first-range', fill(F.range, { n: String(target.rangeM) })),
      )
      return item
    }))
  }

  const button = (label: string, small: string, act: () => void): void => {
    const go = el('button', 'btn btn-go first-go')
    go.type = 'button'
    go.append(el('strong', '', label), el('small', '', small))
    go.addEventListener('click', act)
    way.replaceChildren(go)
    go.focus({ preventScroll: true })
  }

  /** What to say while the reel runs. */
  const words = (second: boolean, reel: ReelFrame, run: GunneryResult): string => {
    if (reel.phase === 'unseen') return F.unseen
    if (reel.phase === 'strike') return reel.struck ? F.hit : reel.shotIndex + 1 < (run.targets[reel.targetIndex]?.shots.length ?? 0) ? F.miss : F.missedLast
    if (reel.shotIndex > 0) return F.another
    if (reel.targetIndex === 0) return second ? F.again : intro
    return second ? F.sees : F.looking
  }

  const shoot = async (second: boolean): Promise<void> => {
    const mine = ++shootNo
    const { spec, sheet } = args.board()
    view?.dispose()
    view = undefined
    way.replaceChildren()
    say(F.loading)
    const stale = (): boolean => over || mine !== shootNo
    try {
      const kitComing = import('../render/kitPieces').then((kit) => kit.loadTankKit())
      const [report, { openRangeView }] = await Promise.all([
        runRange({ spec, limits: args.limits, setup: { seed: args.projectNo, marks: args.marks } }),
        import('../render/rangeScene'),
        kitComing,
      ])
      if (stale()) return
      const run = report.gunnery.night
      const voice = voiceOf(spec)
      const ear = createShootEar()
      const officer = createShootOfficer()
      let directed = false
      const finish = (): void => {
        const passed = run.passed
        drawBoards(run, run.targets.map((target) => target.hit))
        stampOver(stage, passed, passed ? STRINGS.range.passed : STRINGS.range.failed, fill(F.score, { hits: String(run.hits), n: String(run.targets.length) }))
        say(passed ? fill(F.passed, { hits: String(run.hits) }) : fill(second ? F.failedAgain : theirs ? F.failed : F.failedOwn, { hits: String(run.hits), need: String(need) }))
        // The result is seen before the way on.
        timer = window.setTimeout(() => {
          if (second || passed) return button(F.toOffice, F.toOfficeSub, close)
          button(F.fit, args.trade, () => {
            args.fit()
            officeSound('pencil')
            void shoot(true)
          })
        }, FEEL.holdMs)
      }
      view = openRangeView({
        host: stage,
        label: STRINGS.range.view.label.night,
        source: { test: 'night', run, fire: sheet.fire },
        view: 'behind',
        spec,
        geometry: sheet.geometry,
        paint: args.paint,
        quality: args.graphics.tier(),
        onMeasured: (fps) => view?.setQuality(args.graphics.measured(fps)),
        onFrame: (frame) => {
          const reel = frame.shoot
          if (stale() || !reel || reel.done) return
          if (playing) {
            sound.drone(voice, droneAt(voice, frame.speedKmh))
            sound.air()
          }
          for (const cue of ear.hear(run, reel, playing)) {
            sound.cue(cue, { calibreMm: voice.calibreMm })
            const moment = momentOfCue(cue)
            if (moment) jolt(stage, moment)
          }
          // The first round is seen from beside the tank; from then on the director cuts between the two.
          if (!directed && reel.landed > 0) {
            directed = true
            view?.setView('director')
          }
          for (const each of officer.hear(run, reel, playing)) sound.say(each)
          drawBoards(run, boardsAt(run, reel))
          say(words(second, reel, run))
        },
        onState: (state) => {
          playing = state.playing
          if (stale()) return
          if (state.ended) finish()
        },
      })
      // Held still for a moment, so the first line can be read with the tank in the picture.
      view.pause()
      say(second ? F.again : intro)
      timer = window.setTimeout(() => view?.play(), second ? FIRST_SHOOT.againMs : FIRST_SHOOT.introMs)
    } catch {
      // No 3D on this device, or the code could not be fetched: the office says it all in words.
      if (!stale()) close()
    }
  }

  document.body.append(box)
  box.showModal()
  // Opened by a tap, which is when a browser lets sound begin.
  sound.wake()
  sound.loadVoice()
  void shoot(false)
}
