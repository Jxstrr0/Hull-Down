// Adapted from Burn Rate src/app/slider.js (26 December 2026)
// A finger on a slider. A phone's browser moves a slider the moment a finger
// lands on it, so scrolling the page from one used to change the tank. Here
// every slider waits to see what the finger does:
//   up or down   the page scrolls and the slider stays where it was
//   sideways     the slider follows the finger, as before
//   a tap        sets the slider when the finger lifts
// The mouse and the keyboard never come through here. The browser is told
// the same by `touch-action` in style.css.

/** Pixels a finger may wander and still be a tap. */
const SLOP = 6

interface Touch {
  slider: HTMLInputElement
  x: number
  y: number
  /** The value before the touch, and the one the browser wants. */
  was: string
  want: string
  what: 'wait' | 'drag' | 'scroll'
  /** True once the slider has had its last `change`. */
  kept: boolean
}

/** Call once. It listens ahead of every slider on the page. */
export function guardSliders(): void {
  let touch: Touch | null = null
  const send = (slider: HTMLInputElement, type: string): void => {
    slider.dispatchEvent(new Event(type, { bubbles: true }))
  }
  const take = (t: Touch): void => {
    t.what = 'drag'
    t.slider.value = t.want
    send(t.slider, 'input')
  }
  // The browser sends its own last `change` just after the finger lifts, so the touch is forgotten a moment later.
  const done = (): void => {
    const t = touch
    if (!t) return
    setTimeout(() => {
      if (touch !== t) return
      touch = null
      if (t.what === 'drag' && !t.kept && t.slider.isConnected) send(t.slider, 'change')
    })
  }
  document.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary) return
    const at = event.target
    touch = event.pointerType === 'touch' && at instanceof HTMLInputElement && at.type === 'range'
      ? { slider: at, x: event.clientX, y: event.clientY, was: at.value, want: at.value, what: 'wait', kept: false }
      : null
  }, true)
  document.addEventListener('pointermove', (event) => {
    if (touch?.what !== 'wait' || !event.isPrimary) return
    const across = Math.abs(event.clientX - touch.x)
    const along = Math.abs(event.clientY - touch.y)
    if (Math.max(across, along) < SLOP) return
    if (across > along) take(touch)
    else touch.what = 'scroll'
  }, true)
  document.addEventListener('pointerup', (event) => {
    if (touch?.what === 'wait' && event.isPrimary && touch.want !== touch.was) take(touch)
  }, true)
  // The browser took the finger to scroll the page.
  document.addEventListener('pointercancel', (event) => {
    if (touch?.what === 'wait' && event.isPrimary) touch.what = 'scroll'
  }, true)
  document.addEventListener('touchend', done, true)
  document.addEventListener('touchcancel', done, true)
  for (const type of ['input', 'change']) {
    document.addEventListener(type, (event) => {
      if (!touch || event.target !== touch.slider) return
      if (touch.what === 'drag') {
        if (type === 'change') touch.kept = true
        return
      }
      if (type === 'input' && touch.what === 'wait') touch.want = touch.slider.value
      touch.slider.value = touch.was
      event.stopImmediatePropagation()
    }, true)
  }
}
