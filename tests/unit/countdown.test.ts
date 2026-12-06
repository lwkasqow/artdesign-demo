import { describe, expect, it } from 'vitest'

import { countdownState } from '@/utilities/countdown'

const dates = { startDate: '2026-12-10T08:00:00.000Z', endDate: '2026-12-20T22:59:00.000Z' }
const at = (iso: string) => Date.parse(iso)

describe('countdownState', () => {
  it('zählt vor dem Start bis zum Start, nicht bis zum Ende', () => {
    expect(countdownState(dates, at('2026-12-09T12:00:00.000Z'))).toEqual({
      phase: 'upcoming',
      target: dates.startDate,
    })
  })

  it('zählt ab dem Start bis zum Ende', () => {
    expect(countdownState(dates, at(dates.startDate))).toEqual({ phase: 'running', target: dates.endDate })
    expect(countdownState(dates, at('2026-12-15T12:00:00.000Z'))).toEqual({ phase: 'running', target: dates.endDate })
  })

  it('ist ab dem Ende beendet', () => {
    expect(countdownState(dates, at(dates.endDate))).toEqual({ phase: 'ended' })
    expect(countdownState(dates, at('2027-01-01T00:00:00.000Z'))).toEqual({ phase: 'ended' })
  })

  it('wechselt ohne neuen Seitenaufruf, sobald die Zeit weiterläuft', () => {
    const states = [-1_000, 0, 1_000].map((offset) => countdownState(dates, at(dates.endDate) + offset).phase)
    expect(states).toEqual(['running', 'ended', 'ended'])
  })

  it('nutzt einen eigenen Zielzeitpunkt, solange die Aktion läuft', () => {
    const withTarget = { ...dates, targetDate: '2026-12-12T18:00:00.000Z' }
    expect(countdownState(withTarget, at('2026-12-11T00:00:00.000Z'))).toEqual({
      phase: 'running',
      target: withTarget.targetDate,
    })
    // Vor dem Start zählt er trotzdem bis zum Start
    expect(countdownState(withTarget, at('2026-12-01T00:00:00.000Z')).phase).toBe('upcoming')
  })

  it('zeigt nach abgelaufenem eigenem Zielzeitpunkt nicht „beendet“, solange die Aktion läuft', () => {
    const withTarget = { ...dates, targetDate: '2026-12-12T18:00:00.000Z' }
    expect(countdownState(withTarget, at('2026-12-13T00:00:00.000Z'))).toEqual({ phase: 'expired' })
  })
})
