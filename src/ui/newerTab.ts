// Said when another tab has gone further than this one: the only way on is
// to load what that one kept (persist/oneTab.ts).
import { STRINGS } from '../data/strings'
import { el } from './dom'
import { holdAll } from './hold'

const N = STRINGS.newerTab

export function showNewerTab(): void {
  holdAll()
  const box = el('dialog', 'feel-page feel-decision')
  box.dataset.key = 'newer-tab'
  box.setAttribute('aria-label', N.title)
  const go = el('button', 'btn btn-go feel-go', N.go)
  go.type = 'button'
  go.addEventListener('click', () => window.location.reload())
  box.append(el('h2', 'feel-title', N.title), el('p', 'feel-line', N.text), go)
  box.addEventListener('cancel', (event) => event.preventDefault())
  document.body.append(box)
  box.showModal()
}
