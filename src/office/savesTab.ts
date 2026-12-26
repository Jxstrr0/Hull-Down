// Saves, in three rows: On this phone (three slots on this device), Backup
// code (a save code to copy anywhere and a backup file to keep outside the
// browser, with loading either back), and Cloud backup (off until switched
// on; persist/cloud.ts). A phone's browser can clear a site's storage without
// asking, so the game reminds the player to take a backup.
import { SAVES } from '../data/saves'
import { STRINGS, fill } from '../data/strings'
import {
  askToPersist, backupDue, backupFileName, backupFileText, codeIn, daysSinceBackup, daysSinceTaken, downloadText, noteBackup, noteFirstPlayed,
} from '../persist/backup'
import type { KeyValue } from '../persist/designs'
import { ago, Cloud, showCloudCode } from '../persist/cloud'
import { decodeSave, encodeSave, SAVE_LIMITS, type SaveFile } from '../persist/saveCode'
import { listSlots, openBackend, readSlot, writeSlot, type SlotBackend, type SlotInfo } from '../persist/slots'
import { el } from '../ui/dom'
import type { Fold } from '../ui/fold'
import { drawOffline, offlineSummary } from '../ui/offline'
import { choiceLine, slotLine } from '../ui/saveWords'

const S = STRINGS.saves

export interface SavesOptions {
  storage: KeyValue
  /** Everything worth keeping, as it stands now. */
  snapshot: () => SaveFile
  /** Put a save in place of what is here. False when the browser would not keep it. */
  restore: (save: SaveFile) => boolean
  redraw: () => void
}

export interface Saves {
  /** The Saves page's own rows, after the designs: slots, backup, code, offline. */
  folds: () => Fold[]
  /** The backup reminder for the top of the page, when one is due. */
  reminder: () => HTMLElement | null
  /** What the last action came to, for the top of the open row. */
  status: () => HTMLElement | null
  /** Forget what the last action came to: another row has opened. */
  quiet: () => void
  /** True when it is time to remind the player to take a backup. */
  due: () => boolean
  /** The game just kept the career or the plan chest: cloud backup sends a copy once things go quiet. */
  changed: () => void
  /** Another tab has a newer save: nothing more goes to the cloud from here. */
  stop: () => void
  /** True while cloud backup waits for the player to pick between two saves. */
  paused: () => boolean
  /** The menu's Saves card: each place the game is kept, in a few words. */
  card: () => SavesCard
}

/** The Saves card at the top of the menu (the layout every Longlight game shares). */
export interface SavesCard {
  phone: string
  code: string
  /** True when no backup has been taken yet, or one is due. */
  codeFlag: boolean
  cloud: string
  /** True when cloud backup is off or its last copy didn't go. */
  cloudFlag: boolean
  /** This phone, plus a backup taken in the last 30 days, plus a working cloud copy. */
  places: number
}

/** Where the cloud copy goes: Longlight's shared saves Worker (Kelbo.Website, .github/worker/saves.js). */
const CLOUD_URL = 'https://saves.longlight.games/v1/hulldown/'
const CLOUD_KEY = 'hulldown.cloud'

export function createSaves(options: SavesOptions): Saves {
  const { storage } = options
  noteFirstPlayed(storage, new Date())

  let backend: Promise<SlotBackend> | null = null
  /** False when this browser keeps the slots only while the page is open. */
  let lasting = true
  let slots: (SlotInfo | null)[] | null = null
  /** The action whose button has been tapped once: it wants a second tap. */
  let armed: string | null = null
  /** What the last action came to, and whether it went wrong. */
  let said: { text: string; bad: boolean } | null = null
  let code: string | null = null
  let pasted = ''
  /** Null until the browser has been asked to keep the game's storage. */
  let persisted: boolean | null = null

  const open = (): Promise<SlotBackend> => (backend ??= openBackend())

  // The cloud copy is what this device keeps now, as a backup file would hold it; nothing before any work.
  const cloud = new Cloud({
    url: CLOUD_URL,
    key: CLOUD_KEY,
    backup: async () => {
      const save = options.snapshot()
      return save.career || save.designs.designs.length > 0 ? encodeSave(save) : null
    },
    changed: () => options.redraw(),
  })
  let cloudFind = ''
  // A save loaded from a slot or a code, or one that never went up last time, goes up now: nothing is sent when it is the copy already there.
  cloud.soon()
  /** What the other save in the cloud holds, once it has been read. */
  let there: { backup: string; words: string } | null = null

  function say(text: string, bad = false): void {
    said = { text, bad }
    armed = null
    options.redraw()
  }

  async function refresh(): Promise<void> {
    const from = await open()
    lasting = from.lasting
    slots = await listSlots(from)
    options.redraw()
  }

  /** Read the slots the first time they are wanted. */
  let reading = false
  function readOnce(): void {
    if (reading) return
    reading = true
    void refresh()
  }

  /** The first time something is saved, ask the browser not to throw it away. */
  async function ask(): Promise<void> {
    if (persisted === null) persisted = await askToPersist()
  }

  function button(key: string, label: string, className = 'btn'): HTMLButtonElement {
    const node = el('button', className, label)
    node.type = 'button'
    node.dataset.key = key
    return node
  }

  /** A button that does nothing until it is tapped twice. */
  function twoTap(key: string, label: string, confirm: string, act: () => void): HTMLButtonElement {
    const on = armed === key
    const node = button(key, on ? confirm : label, on ? 'btn btn-armed' : 'btn')
    node.addEventListener('click', () => {
      if (!on) {
        armed = key
        options.redraw()
        return
      }
      armed = null
      act()
    })
    return node
  }

  function load(save: SaveFile): void {
    if (options.restore(save)) cloud.stop()
    else say(S.notRestored, true)
  }

  /** Fetch the copy under a cloud code, run it through every save check, then load it. */
  async function restoreCloud(text: string): Promise<void> {
    say(S.cloud.looking)
    const found = await cloud.find(text)
    if (!found.ok) return say(found.reason, true)
    const read = await decodeSave(codeIn(found.backup))
    if (!read.ok) return say(S.errors[read.error], true)
    // Only once the restore is kept does this device back up to that code (red-team round, 9 Dec 2026:
    // adopting first tied the phone to the code even when storage refused the save). The reload the
    // restore asks for runs after this task, so the code is stored first.
    if (!options.restore(read.save)) return say(S.notRestored, true)
    cloud.adopt(text, found.savedAt, found.backup)
  }

  async function loadCode(text: string): Promise<void> {
    // Far past any real save: turned away before the text is even searched for a code.
    if (text.length > SAVE_LIMITS.codeChars) return say(S.errors.tooBig, true)
    const read = await decodeSave(codeIn(text))
    if (read.ok) load(read.save)
    else say(S.errors[read.error], true)
  }

  function drawReminder(): HTMLElement | null {
    if (!backupDue(storage, new Date())) return null
    const days = daysSinceBackup(storage, new Date()) ?? SAVES.remindDays
    return el('p', 'ctl-issue', fill(S.reminder, { n: String(days) }))
  }

  function drawSlots(): HTMLElement {
    const box = el('section', 'bu')
    box.append(el('p', 'ctl-note', S.slots.about))
    if (slots === null) {
      box.append(el('p', 'bu-busy', S.slots.reading))
      readOnce()
      return box
    }
    if (!lasting) box.append(el('p', 'ctl-issue', S.slots.notLasting))
    const list = el('ul', 'bu-protos')
    slots.forEach((info, index) => {
      const slot = index + 1
      const item = el('li', 'bu-proto')
      item.append(el('p', 'bu-proto-name', fill(S.slots.name, { n: String(slot) })))
      item.append(el('p', 'bu-proto-sum', info ? slotLine(info) : S.slots.empty))
      const row = el('div', 'sv-actions')
      const save = async (): Promise<void> => {
        await ask()
        const ok = await writeSlot(await open(), slot, options.snapshot(), new Date())
        said = ok ? { text: fill(S.slots.saved, { n: String(slot) }), bad: false } : { text: S.notKept, bad: true }
        await refresh()
      }
      row.append(info
        ? twoTap(`save:${slot}`, S.slots.save, S.slots.overwrite, () => void save())
        : (() => {
            const node = button(`save:${slot}`, S.slots.save)
            node.addEventListener('click', () => void save())
            return node
          })())
      if (info) {
        row.append(twoTap(`load:${slot}`, S.slots.load, S.confirmLoad, () => {
          void (async () => {
            const kept = await readSlot(await open(), slot)
            if (kept) load(kept.save)
            else say(S.slots.unreadable, true)
          })()
        }))
      }
      item.append(row)
      list.append(item)
    })
    box.append(list)
    return box
  }

  function drawCode(): HTMLElement {
    const X = S.code
    const box = el('section', 'bu')
    box.append(el('p', 'ctl-note', X.about))
    drawBackup(box)
    const show = button('code:show', X.show)
    show.addEventListener('click', () => {
      void (async () => {
        code = await encodeSave(options.snapshot())
        said = null
        options.redraw()
      })()
    })
    box.append(show)
    if (code !== null) {
      const text = code
      const out = el('textarea', 'sv-code')
      out.readOnly = true
      out.rows = 5
      out.value = text
      out.setAttribute('aria-label', X.heading)
      out.dataset.key = 'code:out'
      out.addEventListener('focus', () => out.select())
      const copy = button('code:copy', X.copy)
      copy.addEventListener('click', () => {
        void (async () => {
          try {
            await navigator.clipboard.writeText(text)
            say(X.copied)
          } catch {
            out.focus()
            out.select()
            say(X.copyByHand, true)
          }
        })()
      })
      box.append(out, copy)
    }

    box.append(el('p', 'bu-sub', X.loadHeading))
    const label = el('label', 'ctl-note', X.pasteLabel)
    label.htmlFor = 'save-paste'
    const input = el('textarea', 'sv-code')
    input.id = 'save-paste'
    input.rows = 4
    input.placeholder = X.pastePlaceholder
    input.autocomplete = 'off'
    input.spellcheck = false
    input.value = pasted
    input.dataset.key = 'code:in'
    input.addEventListener('input', () => {
      pasted = input.value
    })
    box.append(label, input, twoTap('code:load', X.load, S.confirmLoad, () => {
      if (pasted.trim() === '') say(X.nothing, true)
      else void loadCode(pasted)
    }))
    drawBackupLoad(box)
    return box
  }

  function drawBackup(box: HTMLElement): void {
    const B = S.backup
    const days = daysSinceBackup(storage, new Date())
    if (days !== null) box.append(el('p', 'ctl-note', fill(days === 1 ? B.oneDay : B.days, { n: String(days) })))
    const take = button('backup:take', B.take, 'btn btn-go')
    take.addEventListener('click', () => {
      void (async () => {
        await ask()
        const now = new Date()
        try {
          downloadText(backupFileName(now), backupFileText(await encodeSave(options.snapshot()), now, B.fileHeading, B.fileHint))
          noteBackup(storage, now)
          say(fill(B.taken, { name: backupFileName(now) }))
        } catch {
          say(B.failed, true)
        }
      })()
    })
    box.append(take)
  }

  function drawBackupLoad(box: HTMLElement): void {
    const B = S.backup
    const label = el('label', 'bu-sub', B.loadLabel)
    label.htmlFor = 'save-file'
    const file = el('input', 'sv-file')
    file.id = 'save-file'
    file.type = 'file'
    file.accept = '.txt,text/plain'
    file.dataset.key = 'backup:file'
    file.addEventListener('change', () => {
      const picked = file.files?.[0]
      if (!picked) return
      // A file's size is in bytes, and a letter can take up to four: a file past this is never read in.
      if (picked.size > SAVE_LIMITS.codeChars * 4) return say(S.errors.tooBig, true)
      void (async () => {
        try {
          await loadCode(await picked.text())
        } catch {
          say(S.errors.notACode, true)
        }
      })()
    })
    box.append(label, el('p', 'ctl-note', B.loadAbout), file)
    if (persisted !== null) box.append(el('p', 'ctl-note', persisted ? B.persisted : B.notPersisted))
  }

  /** Another device's save is in the cloud: which one to keep. */
  function drawChoice(other: { backup: string; savedAt: number }, cloudCode: string): HTMLElement[] {
    const N = S.cloud.newer
    if (there?.backup !== other.backup) {
      const next = { backup: other.backup, words: '…' }
      there = next
      void decodeSave(codeIn(other.backup)).then((read) => {
        next.words = read.ok ? choiceLine(read.save) : N.unread
        options.redraw()
      })
    }
    return [
      el('p', 'bu-proto-sum', fill(N.there, { when: ago(other.savedAt), what: there?.words ?? '' })),
      el('p', 'bu-proto-sum', fill(N.here, { what: choiceLine(options.snapshot()) })),
      twoTap('cloud:get', N.get, S.confirmLoad, () => void restoreCloud(showCloudCode(cloudCode))),
      twoTap('cloud:keep', N.keep, N.keepConfirm, () => cloud.keepMine()),
    ]
  }

  function drawCloud(): HTMLElement {
    const C = S.cloud
    const c = cloud.state
    const box = el('section', 'bu')
    // The row's heading already says how it stands (Off, Backed up 3 min ago): the note says what to do.
    box.append(el('p', 'ctl-note', cloud.info()))
    const row = el('div', 'sv-actions')
    row.setAttribute('role', 'group')
    row.setAttribute('aria-label', C.switchLabel)
    for (const on of [true, false]) {
      const node = button(on ? 'cloud:on' : 'cloud:off', on ? C.on : C.off, c.on === on ? 'btn btn-go' : 'btn')
      node.setAttribute('aria-pressed', String(c.on === on))
      node.addEventListener('click', () => {
        said = null
        cloud.setOn(on)
      })
      row.append(node)
    }
    box.append(row)
    if (c.code) {
      const shown = showCloudCode(c.code)
      const out = el('input', 'sv-code sv-cloud-code')
      out.readOnly = true
      out.value = shown
      out.setAttribute('aria-label', C.codeLabel)
      out.dataset.key = 'cloud:code'
      out.addEventListener('focus', () => out.select())
      const copy = button('cloud:copy', C.copy)
      copy.addEventListener('click', () => {
        void (async () => {
          try {
            await navigator.clipboard.writeText(shown)
            say(C.copied)
          } catch {
            out.focus()
            out.select()
          }
        })()
      })
      const line = el('div', 'sv-actions sv-cloud-row')
      line.append(out, copy)
      box.append(line)
    }
    if (cloud.there && c.code) box.append(...drawChoice(cloud.there, c.code))
    else if (c.on) {
      const now = button('cloud:now', C.now)
      now.addEventListener('click', () => cloud.now())
      box.append(now)
    }
    box.append(el('p', 'bu-sub', C.restoreHeading))
    const label = el('label', 'ctl-note', C.findLabel)
    label.htmlFor = 'cloud-find'
    const input = el('input', 'sv-code sv-cloud-code')
    input.id = 'cloud-find'
    input.placeholder = C.findPlaceholder
    input.autocomplete = 'off'
    input.spellcheck = false
    input.value = cloudFind
    input.dataset.key = 'cloud:find'
    input.addEventListener('input', () => {
      cloudFind = input.value
    })
    box.append(label, input, twoTap('cloud:restore', C.restore, S.confirmLoad, () => void restoreCloud(cloudFind)))
    return box
  }

  function status(): HTMLElement | null {
    if (!said) return null
    const line = el('p', said.bad ? 'ctl-issue' : 'sv-said', said.text)
    line.setAttribute('role', 'status')
    return line
  }

  /** How many slots hold a save, once they have been read. */
  function slotsSummary(): string {
    if (slots === null) {
      readOnce()
      return ''
    }
    return fill(S.slots.summary, { n: String(slots.filter(Boolean).length), max: String(slots.length) })
  }

  function folds(): Fold[] {
    const due = backupDue(storage, new Date())
    return [
      { key: 'slots', title: S.slots.heading, summary: slotsSummary(), draw: () => [drawSlots()] },
      { key: 'code', title: S.code.heading, summary: due ? S.backup.due : '', flag: due, draw: () => [drawCode()] },
      { key: 'cloud', title: S.cloud.heading, summary: cloud.status(), flag: cloud.there !== null, draw: () => [drawCloud()] },
      { key: 'offline', title: STRINGS.offline.heading, summary: offlineSummary(), draw: () => [drawOffline(options.redraw)] },
    ]
  }

  function card(): SavesCard {
    const W = STRINGS.menu.card
    const days = daysSinceTaken(storage, new Date())
    const c = cloud.state
    // Cloud counts once a copy has gone up (last > 0), not just because the switch is on.
    const cloudOk = c.on && !cloud.error && c.last > 0
    let places = 1
    if (days !== null && days < 30) places++
    if (cloudOk) places++
    const used = slots === null ? null : slots.filter(Boolean).length
    return {
      phone: used === null ? W.phoneAuto : fill(W.phone, { n: String(used), max: String(slots?.length ?? 3) }),
      code: days === null ? W.never : days === 0 ? W.today : days === 1 ? W.yesterday : fill(W.days, { n: String(days) }),
      codeFlag: days === null || backupDue(storage, new Date()),
      cloud: c.on ? cloud.status() : W.cloudOff,
      cloudFlag: !cloudOk,
      places,
    }
  }

  return {
    card,
    folds,
    reminder: drawReminder,
    status,
    quiet: () => {
      said = null
      armed = null
    },
    due: () => backupDue(storage, new Date()),
    changed: () => {
      // The code on show was made from the save as it was.
      code = null
      cloud.soon()
    },
    stop: () => cloud.stop(),
    paused: () => cloud.there !== null,
  }
}
