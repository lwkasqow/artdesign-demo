import type { Campaign } from '@/payload-types'

export type CampaignStatus = 'upcoming' | 'running' | 'ended'

/**
 * Status einer Aktion anhand ihres Zeitraums. Wird bei jedem Request neu berechnet,
 * deshalb verschwindet eine Aktion nach ihrem Ende automatisch von der Startseite.
 */
export const getCampaignStatus = (
  campaign: Pick<Campaign, 'startDate' | 'endDate'>,
  now: Date = new Date(),
): CampaignStatus => {
  if (now < new Date(campaign.startDate)) return 'upcoming'
  if (now > new Date(campaign.endDate)) return 'ended'
  return 'running'
}

/** Volle verbleibende Tage bis zum Ende, mindestens 0. */
export const daysLeft = (endDate: string, now: Date = new Date()): number =>
  Math.max(0, Math.floor((new Date(endDate).getTime() - now.getTime()) / 86_400_000))
