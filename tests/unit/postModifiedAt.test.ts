import type { PayloadRequest, SanitizedCollectionConfig } from 'payload'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { setPostModifiedAt } from '@/hooks/setPostModifiedAt'
import { postModifiedAt } from '@/utilities/structuredData'

const NOW = '2026-12-05T12:00:00.000Z'

/** Ruft den Hook so auf, wie Payload es vor dem Speichern tut; hier zählen nur data und context. */
const runHook = (data: Record<string, unknown>, context: Record<string, unknown> = {}) =>
  setPostModifiedAt({
    data,
    context,
    operation: 'update',
    collection: {} as SanitizedCollectionConfig,
    req: {} as PayloadRequest,
    originalDoc: undefined,
  })

describe('setPostModifiedAt', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(NOW))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('übernimmt beim Migrationslauf das Änderungsdatum aus WordPress', () => {
    const data = runHook({ title: 'Sofa kaufen', modifiedAt: '2025-02-10T13:20:00.000Z' }, { migration: true })
    expect(data.modifiedAt).toBe('2025-02-10T13:20:00.000Z')
  })

  it('setzt bei jeder anderen Änderung das aktuelle Datum, auch wenn ein Wert mitgeschickt wird', () => {
    expect(runHook({ title: 'Sofa kaufen' }).modifiedAt).toBe(NOW)
    expect(runHook({ modifiedAt: '2020-01-01T00:00:00.000Z' }).modifiedAt).toBe(NOW)
  })

  it('setzt das aktuelle Datum, wenn die Migration keinen Wert liefert', () => {
    expect(runHook({ title: 'Ohne Datum' }, { migration: true }).modifiedAt).toBe(NOW)
  })
})

describe('postModifiedAt', () => {
  it('nimmt das inhaltliche Änderungsdatum und nur ersatzweise updatedAt', () => {
    expect(postModifiedAt({ modifiedAt: '2025-02-10T13:20:00.000Z', updatedAt: NOW })).toBe('2025-02-10T13:20:00.000Z')
    expect(postModifiedAt({ modifiedAt: null, updatedAt: NOW })).toBe(NOW)
  })
})
