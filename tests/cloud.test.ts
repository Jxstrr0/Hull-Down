import { describe, expect, it } from 'vitest'
import { STRINGS } from '../src/data/strings'
import { cleanCloudCode, fingerprint, newCloudCode, readCloudState, showCloudCode } from '../src/persist/cloud'

describe('cloud backup', () => {
  it('makes 16 readable characters and cleans what people type', () => {
    const code = newCloudCode()
    expect(code).toMatch(/^[2-9A-HJKMNP-Z]{16}$/)
    expect(cleanCloudCode(showCloudCode(code).toLowerCase())).toBe(code)
    expect(cleanCloudCode('K7QF-2MXP-9WCD-HT4')).toBeNull()
    expect(cleanCloudCode('O0I1-2MXP-9WCD-HT4R')).toBeNull()
    // An object with a bent toString used to throw and stop the game at launch (red-team round, 9 Dec 2026).
    expect(cleanCloudCode({ toString: 1 })).toBeNull()
    expect(readCloudState(JSON.stringify({ on: true, code: { toString: 1 } })).code).toBeNull()
    expect(cleanCloudCode(STRINGS.saves.cloud.findPlaceholder)).toBe('K7QF2MXP9WCDHT4R')
  })

  it('reads odd stored settings as off with no code', () => {
    expect(readCloudState('{"on":"yes","code":"<b>","last":-5,"fp":"zz"}')).toEqual({ code: null, on: false, last: 0, fp: '' })
    expect(readCloudState('not json')).toEqual({ code: null, on: false, last: 0, fp: '' })
    expect(readCloudState(null)).toEqual({ code: null, on: false, last: 0, fp: '' })
  })

  it('spots a change in the copy', () => {
    expect(fingerprint('HD1:a')).not.toBe(fingerprint('HD1:b'))
    expect(fingerprint('HD1:a')).toBe(fingerprint('HD1:a'))
  })

  it('keeps the cloud code out of the save: the cloud key is not one the save code carries', async () => {
    const source = (await import('node:fs')).readFileSync(new URL('../src/persist/saveCode.ts', import.meta.url), 'utf8')
    expect(source).not.toContain('hulldown.cloud')
  })
})
