// The page menu: the ☰ button in the top bar opens a sheet that doubles as
// the pause screen (opening it holds any trial that is playing). It follows
// the layout every Longlight game shares (Kelbo, 8 December 2026; each game
// keeps its own look): Back to the game first, then a Saves card (On this
// phone, Backup code, Cloud backup, each with its state, and a "Safe in N
// places" or "Only on this phone" badge; a row opens that part of the Saves
// tab), then rows in the shared order Sound, Display, Game, Help and about
// (Play counts, the Longlight Passport, then the credits),
// one open at a time, each closed row saying what is set. Keep new settings
// in one of those rows.

import { STRINGS, fill } from '../data/strings'
import { sound, switchSound } from '../audio/gameSound'
import { countsWanted, onItch, setCountsOn } from './analytics'
import { canOpenPassport, sendToPassport } from '../persist/passport'
import type { Office } from '../office/designScreen'
import { drawCreditsBody } from './credits'
import { el } from './dom'
import { drawFolds, type FoldState } from './fold'
import { holdAll } from './hold'
import { applyTheme, loadTheme, otherTheme, type Theme } from './theme'

const M = STRINGS.menu

function themeName(theme: Theme): string {
  return theme === 'paper' ? STRINGS.theme.toPaper : STRINGS.theme.toBlueprint
}

function row(label: string, control: HTMLElement): HTMLElement {
  const line = el('div', 'mn-row')
  line.append(el('span', 'mn-label', label), control)
  return line
}

function button(key: string, text: string, className = 'btn mn-btn'): HTMLButtonElement {
  const out = el('button', className, text)
  out.type = 'button'
  out.dataset.key = key
  return out
}

/** The ☰ button for the top bar. The sheet it opens is added to the page beside it. */
export function createMenu(office: Office): HTMLElement {
  const opener = button('menu', M.button, 'bar-theme bar-menu')
  opener.setAttribute('aria-label', M.open)
  opener.setAttribute('aria-haspopup', 'dialog')
  opener.setAttribute('aria-expanded', 'false')

  const veil = el('div', 'mn-veil')
  veil.hidden = true
  const sheet = el('div', 'mn-sheet')
  sheet.setAttribute('role', 'dialog')
  sheet.setAttribute('aria-modal', 'true')
  sheet.setAttribute('aria-labelledby', 'mn-title')
  veil.append(sheet)

  let theme = loadTheme()
  applyTheme(theme)
  let restartArmed = false
  /** The open row: none to begin with, so the sheet is a short list; the last one opened is kept while the game is open. */
  const fold: FoldState = { open: null }

  const close = (): void => {
    if (veil.hidden) return
    veil.hidden = true
    restartArmed = false
    opener.setAttribute('aria-expanded', 'false')
    opener.focus({ preventScroll: true })
  }
  const go = (action: () => void): void => {
    close()
    action()
  }

  function draw(): void {
    const C = STRINGS.career.restart
    const head = el('div', 'mn-head')
    const title = el('h2', 'mn-title', M.title)
    title.id = 'mn-title'
    const back = button('menu:back', M.back, 'btn btn-go mn-back')
    back.addEventListener('click', close)
    head.append(title, back)

    // The Saves card: where the game is kept, each row opening that part of the Saves tab.
    const savesCard = (): HTMLElement => {
      const c = office.savesCard()
      const card = el('section', 'mn-saves')
      card.setAttribute('aria-label', M.savesHead)
      const top = el('div', 'mn-saves-head')
      top.append(el('h3', '', M.savesHead), el('span', c.places > 1 ? 'mn-badge mn-ok' : 'mn-badge mn-warn', c.places > 1 ? fill(M.safeIn, { n: String(c.places) }) : M.onlyPhone))
      card.append(top)
      const line = (key: 'slots' | 'code' | 'cloud', name: string, now: string, flag: boolean): void => {
        const b = button(`menu:saves:${key}`, '', 'mn-save-row')
        const words = el('span', 'mn-save-words')
        words.append(el('b', '', name), el('small', flag ? 'mn-flag' : '', now))
        b.append(words)
        b.addEventListener('click', () => go(() => office.openSaves(key)))
        card.append(b)
      }
      line('slots', STRINGS.saves.slots.heading, c.phone, false)
      line('code', STRINGS.saves.code.heading, c.code, c.codeFlag)
      line('cloud', STRINGS.saves.cloud.heading, c.cloud, c.cloudFlag)
      return card
    }

    const soundRow = (): HTMLElement[] => {
      const mute = button('menu:sound', sound.on() ? STRINGS.sound.on : STRINGS.sound.off)
      mute.setAttribute('aria-pressed', String(sound.on()))
      mute.setAttribute('aria-label', sound.on() ? STRINGS.sound.turnOff : STRINGS.sound.turnOn)
      mute.addEventListener('click', () => {
        switchSound(!sound.on())
        redraw('menu:sound')
      })
      return [row(M.sound, mute)]
    }

    const display = (): HTMLElement[] => {
      const look = button('menu:look', fill(M.lookNow, { name: themeName(theme), other: themeName(otherTheme(theme)) }))
      look.setAttribute('aria-label', fill(STRINGS.theme.switchTo, { name: themeName(otherTheme(theme)) }))
      look.addEventListener('click', () => {
        theme = otherTheme(theme)
        applyTheme(theme)
        redraw('menu:look')
      })
      const graphics = button('menu:graphics', M.graphicsGo)
      graphics.addEventListener('click', () => go(() => office.openTab('trials')))
      return [row(M.look, look), row(M.graphics, graphics), el('p', 'ctl-note', M.graphicsNote)]
    }

    // The game: a quick way to the bureau, and a new career (tap twice to throw this one away).
    const game = (): HTMLElement[] => {
      const bureau = button('menu:bureau', M.bureau)
      bureau.addEventListener('click', () => go(() => office.openTab('bureau')))
      const links = el('div', 'mn-links')
      links.append(bureau)
      const again = button('menu:restart', restartArmed ? C.confirm : C.button, restartArmed ? 'btn mn-btn btn-armed' : 'btn mn-btn')
      again.addEventListener('click', () => {
        if (!restartArmed) {
          restartArmed = true
          redraw('menu:restart')
          return
        }
        go(() => office.restartCareer())
      })
      return [links, el('p', 'ctl-note', C.about), again]
    }

    // Play counts (1.12.0.0): anonymous, On unless the player switches them off. Never shown on itch.io.
    const playCounts = (): HTMLElement[] => {
      if (onItch(window.location.hostname)) return []
      const P = M.playCounts
      const on = countsWanted()
      const flip = button('menu:counts', on ? P.on : P.off)
      flip.setAttribute('aria-pressed', String(on))
      flip.setAttribute('aria-label', on ? P.turnOff : P.turnOn)
      flip.addEventListener('click', () => {
        setCountsOn(!countsWanted())
        redraw('menu:counts')
      })
      const hint = el('p', 'ctl-note', `${P.hint} `)
      const privacy = el('a', 'crd-link', P.privacy)
      privacy.href = P.privacyLink
      privacy.target = '_blank'
      privacy.rel = 'noopener'
      hint.append(privacy)
      return [row(P.label, flip), hint]
    }

    // The Longlight Passport (1.13.0.0), a studio piece: the career's best numbers, kept and then sent by link.
    // openPassport runs inside the tap itself (no await before it), so the browser lets the new tab open.
    const passport = (): HTMLElement[] => {
      if (!canOpenPassport()) return []
      const P = STRINGS.passport
      const send = button('menu:passport', P.button, 'btn mn-btn mn-passport')
      const note = el('p', 'ctl-note', '')
      note.setAttribute('aria-live', 'polite')
      send.addEventListener('click', () => {
        note.textContent = ''
        const sent = sendToPassport(office.career(), () => { note.textContent = P.failed })
        if (!sent) note.textContent = P.none
      })
      return [el('h4', 'sv-sub', P.heading), el('p', 'ctl-note', P.about), send, note]
    }

    const rows = drawFolds({
      folds: [
        { key: 'sound', title: M.soundFold, summary: sound.on() ? STRINGS.sound.on : STRINGS.sound.off, draw: soundRow },
        { key: 'display', title: M.display, summary: themeName(theme), draw: display },
        { key: 'game', title: M.game, summary: M.gameSum, draw: game },
        // Play counts, the Longlight Passport, who made it, and which version this is.
        { key: 'help', title: M.helpAbout, summary: fill(M.helpSum, { v: __GAME_VERSION__ }), draw: () => [...playCounts(), ...passport(), ...drawCreditsBody()] },
      ],
      state: fold,
      redraw: draw,
      scroller: sheet,
      changed: () => { restartArmed = false },
    })

    sheet.replaceChildren(head, el('p', 'ctl-note mn-held', M.held), savesCard(), rows)
  }

  /** Draw the sheet again and put the finger's focus back where it was. */
  function redraw(key: string): void {
    draw()
    sheet.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true })
  }

  opener.addEventListener('click', () => {
    holdAll()
    restartArmed = false
    draw()
    veil.hidden = false
    opener.setAttribute('aria-expanded', 'true')
    sheet.querySelector<HTMLElement>('[data-key="menu:back"]')?.focus({ preventScroll: true })
  })
  // A tap outside the sheet, or Escape, closes it.
  veil.addEventListener('click', (event) => {
    if (event.target === veil) close()
  })
  veil.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close()
    if (event.key !== 'Tab') return
    // Keep the keyboard inside the sheet while it is open.
    const stops = [...sheet.querySelectorAll<HTMLElement>('button, summary, a[href]')]
    const first = stops[0]
    const last = stops[stops.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  })

  const holder = el('div', 'bar-menu-holder')
  holder.append(opener, veil)
  return holder
}
