import { describe, expect, it } from 'vitest'

import { formatDays, formatOpeningHours } from '@/utilities/openingHours'

describe('formatDays', () => {
  it('fasst drei und mehr aufeinanderfolgende Tage zu einem Bereich zusammen', () => {
    expect(formatDays(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'])).toBe('Mo–Fr')
  })

  it('zählt zwei aufeinanderfolgende Tage einzeln auf', () => {
    expect(formatDays(['Saturday', 'Sunday'])).toBe('Sa, So')
  })

  it('trennt Lücken und mischt Bereiche mit einzelnen Tagen', () => {
    expect(formatDays(['Monday', 'Wednesday'])).toBe('Mo, Mi')
    expect(formatDays(['Monday', 'Tuesday', 'Wednesday', 'Friday', 'Saturday'])).toBe('Mo–Mi, Fr, Sa')
  })

  it('sortiert nach Wochentag, nicht nach Eingabe', () => {
    expect(formatDays(['Friday', 'Monday', 'Thursday', 'Tuesday', 'Wednesday'])).toBe('Mo–Fr')
  })

  it('liefert für keine Tage einen leeren Text', () => {
    expect(formatDays([])).toBe('')
  })
})

describe('formatOpeningHours', () => {
  it('macht aus den CMS-Daten lesbare Zeilen', () => {
    const lines = formatOpeningHours([
      { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '19:00' },
      { days: ['Saturday'], opens: '10:00', closes: '16:00' },
    ])
    expect(lines).toEqual([
      { days: 'Mo–Fr', hours: '10:00–19:00 Uhr' },
      { days: 'Sa', hours: '10:00–16:00 Uhr' },
    ])
  })
})
