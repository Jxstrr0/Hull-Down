// Adapted from Bump Stop src/persist/cloud.ts (8 December 2026)
// Cloud backup: a copy of the save code kept online, so the career and the
// plan chest survive a lost phone or a cleared browser. Off until the player
// switches it on (Kelbo, 8 December 2026: free cloud saves in every game).
// The copy is the HD1: code of what this device keeps now (the same save a
// backup file holds); its words live in src/data/strings.ts (saves.cloud).
//
// Server: Longlight's cloud saves Worker at saves.longlight.games (source
// and tests in Jxstrr0/Kelbo.Website, .github/worker/saves.js).
// PUT /v1/<game>/<cloud code> with { savedAt, code }; GET the same address
// brings it back. The Worker only checks the copy looks like this game's
// code: the game runs it through its own restore, with every save check,
// before using it.
//
// Two phones (26 December 2026): the game looks at the copy up there before
// each send, and the send names the copy it saw (`over`, the Worker's
// receivedAt, or 0 for none). If another has landed since, the Worker writes
// nothing and answers 409, and the game looks again.
//
// The cloud code: 16 letters and numbers made on this phone (about 79 bits,
// so nobody can guess one). It is the only key to the copy, so it lives in
// its own storage key on this phone only, like the Passport stamp: never in
// a backup code or the save, and never sent in a body (the Worker files
// copies under a hash). Every storage call is wrapped: private windows and
// full storage never stop the game.

import { STRINGS, fill } from '../data/strings'

const C = STRINGS.saves.cloud

const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ' // no 0, 1, I, L or O to misread
const KEEPALIVE_MAX = 60_000 // a keepalive request may carry about 64 KB at most
const MAX_TIME = 8.64e15
const TRIES_MAX = 4
const LOOKED_MS = 5 * 60_000 // a copy may go up as the page closes only this long after the last look at what is there

export interface CloudState {
  code: string | null
  on: boolean
  last: number
  fp: string
  /** Copies sent with no answer heard yet. If one turns out to be up there, this is how the phone knows it as its own. */
  tries?: string[]
}

export interface CloudOptions {
  /** e.g. 'https://saves.longlight.games/v1/ontherecord/' */
  url: string
  /** this phone's storage key for the cloud settings */
  key: string
  /** the game's backup copy as it stands, or null when there is nothing worth keeping */
  backup: () => Promise<string | null>
  /** true while the game is mid-moment (a fight, a run) and a send should wait */
  busy?: () => boolean
  /** told after every change of state, so an open screen can redraw */
  changed?: () => void
  /** quiet time before a copy goes up, ms */
  wait?: number
}

export type CloudFind = { ok: true; backup: string; savedAt: number } | { ok: false; reason: string }

export function cleanCloudCode(text: unknown): string | null {
  // Text only: String() on an object with a bent toString threw and stopped the game at launch (red-team round, 9 Dec 2026).
  const c = (typeof text === 'string' ? text : '').toUpperCase().replace(/[^0-9A-Z]/g, '')
  return c.length === 16 && [...c].every((ch) => ABC.includes(ch)) ? c : null
}

/** "K7QF2MXP9WCDHT4R" -> "K7QF-2MXP-9WCD-HT4R" */
export const showCloudCode = (code: string): string => code.replace(/(.{4})(?=.)/g, '$1-')

export function newCloudCode(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  let out = ''
  while (out.length < 16) {
    for (const b of random(24)) if (b < 248 && out.length < 16) out += ABC[b % 31] // 248 = 8 x 31: every letter equally likely
  }
  return out
}

/** cyrb128: spots a change, nothing more (the Worker checks every copy on its own). */
export function fingerprint(str: string): string {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i)
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067)
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233)
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213)
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179)
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067)
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233)
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213)
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179)
  h1 ^= h2 ^ h3 ^ h4
  h2 ^= h1
  h3 ^= h1
  h4 ^= h1
  return [h1, h2, h3, h4].map((h) => (h >>> 0).toString(16).padStart(8, '0')).join('')
}

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= MAX_TIME

/** This phone's cloud settings from storage text; anything odd reads as "off, no code". */
export function readCloudState(raw: string | null): CloudState {
  let o: unknown
  try {
    o = JSON.parse(raw ?? 'null')
  } catch {
    o = null
  }
  const r = (o && typeof o === 'object' && !Array.isArray(o) ? o : {}) as Record<string, unknown>
  const print = (v: unknown): string => (typeof v === 'string' ? v.replace(/[^0-9a-f]/g, '').slice(0, 32) : '')
  // One print, tryFp, until 1.16.4.0.
  const tries = [r.tryFp, ...(Array.isArray(r.tries) ? r.tries.slice(-TRIES_MAX) : [])].map(print).filter((t) => t !== '')
  return {
    code: cleanCloudCode(r.code),
    on: r.on === true,
    last: num(r.last) ? r.last : 0,
    fp: print(r.fp),
    ...(tries.length ? { tries } : {}),
  }
}

/** The Worker's own time for a copy, or undefined when an answer has none (some old copies). */
const received = (d: { receivedAt?: unknown } | null): number | undefined =>
  num(d?.receivedAt) && Number.isSafeInteger(d.receivedAt) ? d.receivedAt : undefined

/** "just now", "5 min ago", "on 2026-12-26". */
export const ago = (at: number): string => {
  const m = Math.round((Date.now() - at) / 60000)
  if (m < 1) return C.when.now
  if (m < 60) return fill(C.when.min, { n: String(m) })
  if (m < 24 * 60) return fill(C.when.hours, { n: String(Math.round(m / 60)) })
  return fill(C.when.date, { date: new Date(at).toLocaleDateString('en-CA') })
}

export class Cloud {
  private s: CloudState | null = null
  private timer: ReturnType<typeof setTimeout> | undefined
  private sending = false
  private dirty = false
  private force = false
  /** Stopped for good: another tab has a newer save, or this one is about to load again. */
  private stopped = false
  /** When what is in the cloud was last known to be this phone's own copy. */
  private okAt = 0
  /** The Worker's time for that copy, 0 for none there, undefined when it did not say. */
  private seen: number | undefined
  /** False when the browser would not keep the settings, so what is stored is older than what is in hand. */
  private stored = true
  /** '', 'offline', 'failed', 'big', or 'newer': paused, because the copy in the cloud came from somewhere else. */
  error = ''
  /** That other copy, until the player has picked one. */
  there: { backup: string; savedAt: number } | null = null
  /** An open screen that shows the cloud's state sets this to redraw itself. */
  onChange: (() => void) | null = null

  private readonly o: CloudOptions

  constructor(o: CloudOptions) {
    this.o = o
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => {
        if (this.dirty) void this.send(true)
      })
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.dirty) void this.send(true)
      })
      window.addEventListener('online', () => {
        if (this.dirty) void this.send(false)
      })
    }
  }

  get state(): CloudState {
    if (!this.s) {
      let raw: string | null
      try {
        raw = localStorage.getItem(this.o.key)
      } catch {
        raw = null
      }
      try {
        this.s = readCloudState(raw)
      } catch {
        this.s = { code: null, on: false, last: 0, fp: '' }
      }
    }
    return this.s
  }

  /** The settings in storage now: another tab of the game, the same phone, may have written since. */
  private kept(): CloudState | null {
    try {
      const raw = localStorage.getItem(this.o.key)
      return raw === null ? null : readCloudState(raw)
    } catch {
      return null // Blocked storage: what is in hand is all there is.
    }
  }

  private store(): void {
    try {
      localStorage.setItem(this.o.key, JSON.stringify(this.state))
      this.stored = true
    } catch {
      this.stored = false
      // Storage full or blocked: the switch still works for this visit.
    }
  }

  private tell(): void {
    try {
      this.o.changed?.()
      this.onChange?.()
    } catch {
      // A screen that can't redraw never stops a backup.
    }
  }

  /** True when cloud backup is on and its last copy is newer than `days`. */
  fresh(days: number): boolean {
    const c = this.state
    return c.on && !!c.code && c.last > 0 && Date.now() - c.last < days * 864e5
  }

  /** The game just saved: a copy goes up once things go quiet. */
  soon(): void {
    if (!this.state.on) return
    this.dirty = true
    if (this.error === 'newer') return
    if (this.timer === undefined) this.timer = setTimeout(() => void this.send(false), this.o.wait ?? 15000)
  }

  setOn(on: boolean): void {
    this.state.on = on
    this.error = ''
    this.there = null
    this.store()
    if (on) {
      this.dirty = true
      void this.send(false)
    }
    this.tell()
  }

  /** "Back up now": send even an unchanged game. */
  now(): void {
    this.force = true
    this.dirty = true
    void this.send(false)
  }

  /** The player keeps this phone's save: it goes up in place of the other one. */
  keepMine(): void {
    if (!this.there) return
    this.state.fp = fingerprint(this.there.backup)
    this.there = null
    this.error = ''
    this.store()
    this.now()
    this.tell()
  }

  /** Send nothing more until the page is loaded again. */
  stop(): void {
    this.stopped = true
    clearTimeout(this.timer)
  }

  /**
   * Is the copy in the cloud still the one this phone sent or restored? The
   * text there is exactly what was sent, so its fingerprint says. Dates are
   * no help: two phones' clocks disagree. Throws when the cloud does not answer.
   */
  private async look(c: CloudState): Promise<boolean> {
    const r = await fetch(this.o.url + c.code, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
    if (r.status === 404) this.seen = 0
    else {
      if (!r.ok) throw new Error(`cloud ${r.status}`)
      const d = (await r.json()) as { code?: unknown; savedAt?: unknown; receivedAt?: unknown } | null
      this.seen = received(d)
      if (typeof d?.code === 'string' && d.code) {
        const fp = fingerprint(d.code)
        const kept = this.kept()
        if (fp !== c.fp && [...(c.tries ?? []), kept?.fp, ...(kept?.tries ?? [])].includes(fp)) {
          // One of this phone's own whose answer never came.
          c.fp = fp
          delete c.tries
        }
        if (fp !== c.fp) {
          this.okAt = 0
          this.there = { backup: d.code, savedAt: num(d.savedAt) ? Math.min(d.savedAt, Date.now()) : Date.now() }
          return false
        }
      }
    }
    this.okAt = Date.now()
    return true
  }

  async send(leaving: boolean): Promise<void> {
    clearTimeout(this.timer)
    this.timer = undefined
    if (this.stopped || this.error === 'newer') return
    if (this.stored && !this.sending) {
      this.s = this.kept() ?? this.s
    }
    let c = this.state
    if (!c.on || (!this.dirty && !this.force)) return
    const busy = this.o.busy?.() ?? false
    if (!leaving && (this.sending || busy)) {
      this.timer = setTimeout(() => void this.send(false), this.o.wait ?? 15000)
      return
    }
    if (leaving && busy) return
    let code: string | null
    try {
      code = await this.o.backup()
    } catch {
      code = null
    }
    // A closing page fires two events: the second may have read the settings again while the copy was being built.
    c = this.state
    if (!code) {
      this.dirty = false
      return
    }
    const fp = fingerprint(code)
    if (fp === c.fp && !this.force) {
      this.dirty = false
      return
    }
    if (this.stopped) return
    // Too big to go as the page closes, or no time left to look first: it goes when the page is back, or next time.
    if (leaving && (code.length > KEEPALIVE_MAX || this.sending || Date.now() - this.okAt > LOOKED_MS)) {
      this.timer = setTimeout(() => void this.send(false), this.o.wait ?? 15000)
      return
    }
    if (!c.code) {
      c.code = newCloudCode()
      this.store()
    }
    this.dirty = false
    this.sending = true
    const was = this.force
    this.force = false
    try {
      for (let again = false; ; again = true) {
        if (!leaving && !(await this.look(c))) {
          this.error = 'newer'
          this.dirty = true
          return
        }
        if (this.stopped || !c.on) return
        c.tries = [...new Set([...(this.kept()?.tries ?? []), ...(c.tries ?? []), fp])].slice(-TRIES_MAX)
        this.store()
        const r = await fetch(this.o.url + c.code, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          // JSON leaves an undefined `over` out: then the copy replaces whatever is there.
          body: JSON.stringify({ savedAt: Date.now(), code, over: this.seen }),
          keepalive: leaving,
          cache: 'no-store',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        })
        if (r.status === 409 || r.status === 413) {
          // Not kept, so nothing to know it by later.
          c.tries = c.tries.filter((t) => t !== fp)
          this.store()
        }
        if (r.status === 409) {
          // Another copy landed since the look. Look again, once: it is this phone's own, or the player is asked.
          if (!leaving && !again) continue
          if (!leaving) throw new Error('cloud 409')
          this.dirty = true
          this.timer ??= setTimeout(() => void this.send(false), this.o.wait ?? 15000)
          return
        }
        if (r.status === 413) this.error = 'big'
        else if (!r.ok) throw new Error(`cloud ${r.status}`)
        else {
          this.seen = received((await r.json().catch(() => null)) as { receivedAt?: unknown } | null)
          c.last = Date.now()
          c.fp = fp
          delete c.tries
          // No time given: the next copy waits for a look, even as the page closes.
          this.okAt = this.seen === undefined ? 0 : Date.now()
          this.error = ''
          this.store()
        }
        return
      }
    } catch {
      this.dirty = true
      this.force = was
      this.error = typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'failed'
      if (!leaving) this.timer = setTimeout(() => void this.send(false), 60000)
    } finally {
      this.sending = false
      this.tell()
    }
  }

  /** Fetch the copy filed under a typed cloud code. The backup text is
   *  someone else's data until the game's own restore has checked it. */
  async find(text: string): Promise<CloudFind> {
    const code = cleanCloudCode(text)
    if (!code) return { ok: false, reason: C.badCode }
    try {
      const r = await fetch(this.o.url + code, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
      if (r.status === 404) return { ok: false, reason: C.notFound }
      if (!r.ok) throw new Error(`cloud ${r.status}`)
      const data: unknown = await r.json()
      const d = (data && typeof data === 'object' && !Array.isArray(data) ? data : {}) as Record<string, unknown>
      if (typeof d.code !== 'string' || !d.code) return { ok: false, reason: C.unreadable }
      return { ok: true, backup: d.code, savedAt: num(d.savedAt) ? Math.min(d.savedAt, Date.now()) : Date.now() }
    } catch {
      return {
        ok: false,
        reason: typeof navigator !== 'undefined' && navigator.onLine === false ? C.findOffline : C.noAnswer,
      }
    }
  }

  /** After a cloud copy has been checked and restored: this phone backs up to that code from now on. */
  adopt(text: string, savedAt: number, copy: string): void {
    const code = cleanCloudCode(text)
    if (!code) return
    // The save on this device are now the copy in the cloud: nothing to send until they change.
    this.s = { code, on: true, last: savedAt, fp: fingerprint(copy) }
    this.dirty = false
    this.error = ''
    this.there = null
    this.store()
    this.tell()
  }

  /** One short word or two for the heading: "Off", "Backed up 3 min ago". */
  status(): string {
    const c = this.state
    if (!c.on) return C.status.off
    if (this.error === 'offline') return C.status.offline
    if (this.error === 'newer') return C.status.newer
    if (this.error) return C.status.failed
    return c.last ? fill(C.status.done, { when: ago(c.last) }) : C.status.on
  }

  /** The line under the heading. */
  info(): string {
    const c = this.state
    if (!c.on) return c.code ? C.info.offWithCode : C.info.off
    if (this.error === 'offline') return C.info.offline
    if (this.error === 'big') return C.info.big
    if (this.error === 'newer') return C.info.newer
    if (this.error) return C.info.failed
    return c.code ? C.info.keep : C.info.soon
  }
}
