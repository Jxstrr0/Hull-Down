// A button that ends or replaces something asks for a second tap (its class
// is `btn-armed` while it waits for it). The second tap has to be an answer
// to those words, so one that lands before they can be read is ignored: a
// double tap used to wipe a career. One listener covers every such button.

/** A tap this soon after the last one is still the same tap, or its echo. In milliseconds. */
export const TOO_SOON_MS = 600

type Tap = Pick<Event, 'target' | 'timeStamp' | 'preventDefault' | 'stopImmediatePropagation'>

/** The listener, with its own memory of the last tap. */
export function confirmGuard(): (tap: Tap) => void {
  let last = -Infinity
  return (tap) => {
    const soon = tap.timeStamp - last < TOO_SOON_MS
    last = tap.timeStamp
    const armed = (tap.target as Element | null)?.closest?.('.btn-armed')
    if (!soon || !armed) return
    tap.preventDefault()
    tap.stopImmediatePropagation()
  }
}

/** Call once. It listens ahead of every button on the page. */
export function guardConfirms(): void {
  document.addEventListener('click', confirmGuard(), true)
}
