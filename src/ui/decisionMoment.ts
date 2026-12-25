// The army's decision as it is read out: the order of merit from the bottom
// up, one bid at a time, then the stamp. It only shows a decision already
// made and kept; the Bureau tab has the whole of it afterwards.
import { sound } from '../audio/gameSound'
import { FEEL } from '../data/feel'
import { STRINGS, fill } from '../data/strings'
import type { Tender } from '../data/tenders'
import type { Outcome } from '../sim/career/career'
import { bidderName, bidLine, reasonLine, verdictLine } from './careerWords'
import { el } from './dom'
import { buzz, lessMotion } from './feel'

const D = STRINGS.career.decision

export function showDecision(outcome: Outcome, tender: Tender, closed: () => void): void {
  const box = el('dialog', 'feel-page feel-decision')
  box.setAttribute('aria-label', D.heading)
  const list = el('ol', 'feel-bids')
  const lines = outcome.bids.map((line, index) => {
    const item = el('li', line.who === 'bureau' ? 'feel-bid feel-bid-mine' : 'feel-bid')
    item.append(
      el('span', 'feel-bid-place', fill(D.place, { n: String(index + 1) })),
      el('span', 'feel-bid-name', bidderName(line.who)),
      el('span', 'feel-bid-sum', bidLine(line)),
    )
    list.append(item)
    return item
  })
  const verdict = el('div', `feel-verdict ${outcome.won ? 'feel-good' : 'feel-bad'}`)
  verdict.append(el('strong', '', `${outcome.won ? '✓' : '✗'} ${outcome.won ? D.stampWon : D.stampLost}`))
  const words = el('p', 'feel-line', verdictLine(outcome))
  const go = el('button', 'btn btn-go feel-go', D.read)
  go.type = 'button'
  go.addEventListener('click', () => box.close())
  const end = el('div', 'feel-end')
  const reason = reasonLine(outcome, tender)
  end.append(verdict, words, ...(reason ? [el('p', 'feel-line', reason)] : []), go)
  box.append(el('h2', 'feel-title', D.heading), list, end)

  let timer = 0
  let next = lines.length - 1
  /** Everything on the page, and the stamp down. */
  const finish = (): void => {
    window.clearTimeout(timer)
    if (box.classList.contains('feel-read')) return
    for (const line of lines) line.classList.add('feel-shown')
    box.classList.add('feel-read')
    sound.cue('stamp')
    sound.cue(outcome.won ? 'won' : 'lost')
    buzz(FEEL.buzzMs.stamp)
    go.focus({ preventScroll: true })
  }
  const read = (): void => {
    const line = lines[next--]
    if (!line) return finish()
    line.classList.add('feel-shown')
    sound.cue('pencil')
    timer = window.setTimeout(read, next < 0 ? FEEL.verdictMs : FEEL.bidMs)
  }
  // A tap hurries it along.
  box.addEventListener('pointerdown', finish)
  box.addEventListener('close', () => {
    window.clearTimeout(timer)
    box.remove()
    closed()
  })
  document.body.append(box)
  box.showModal()
  if (lessMotion()) finish()
  else timer = window.setTimeout(read, FEEL.bidMs)
}
