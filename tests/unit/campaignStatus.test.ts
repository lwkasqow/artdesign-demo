import { afterEach, describe, expect, it } from 'vitest'

import { daysLeft, getCampaignStatus } from '@/utilities/campaignStatus'
import { campaignRobots } from '@/utilities/seo'

const campaign = { startDate: '2026-12-01T00:00:00.000Z', endDate: '2026-12-31T22:59:59.000Z' }

describe('getCampaignStatus', () => {
  it('ist vor dem Start „upcoming“', () => {
    expect(getCampaignStatus(campaign, new Date('2026-11-30T23:59:59.999Z'))).toBe('upcoming')
  })

  it('läuft ab dem Startzeitpunkt bis einschließlich zum Endzeitpunkt', () => {
    expect(getCampaignStatus(campaign, new Date('2026-12-01T00:00:00.000Z'))).toBe('running')
    expect(getCampaignStatus(campaign, new Date('2026-12-15T12:00:00.000Z'))).toBe('running')
    expect(getCampaignStatus(campaign, new Date('2026-12-31T22:59:59.000Z'))).toBe('running')
  })

  it('ist ab der ersten Millisekunde nach dem Ende „ended“', () => {
    expect(getCampaignStatus(campaign, new Date('2026-12-31T22:59:59.001Z'))).toBe('ended')
  })
})

describe('daysLeft', () => {
  it('zählt volle Tage bis zum Ende und wird nie negativ', () => {
    expect(daysLeft(campaign.endDate, new Date('2026-12-29T23:00:00.000Z'))).toBe(1)
    expect(daysLeft(campaign.endDate, new Date('2027-01-05T00:00:00.000Z'))).toBe(0)
  })
})

describe('campaignRobots', () => {
  const original = process.env.SITE_INDEXABLE
  afterEach(() => {
    process.env.SITE_INDEXABLE = original
  })

  it('setzt beendete Aktionen auf noindex, follow, wenn die Seite indexierbar ist', () => {
    process.env.SITE_INDEXABLE = 'true'
    expect(campaignRobots('ended')).toEqual({ index: false, follow: true })
    expect(campaignRobots('running')).toBeUndefined()
    expect(campaignRobots('upcoming')).toBeUndefined()
  })

  it('macht ohne SITE_INDEXABLE keine eigene Angabe, dann gilt noindex, nofollow aus dem Layout', () => {
    process.env.SITE_INDEXABLE = 'false'
    expect(campaignRobots('ended')).toBeUndefined()
  })
})
