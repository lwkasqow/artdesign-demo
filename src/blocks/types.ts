import type { Campaign } from '@/payload-types'
import type { CampaignStatus } from '@/utilities/campaignStatus'

/** Was jeder Block über die Aktion wissen darf, in der er steht. */
export type BlockContext = {
  campaign: Campaign
  status: CampaignStatus
  /** Zeitpunkt des Requests (ms). Einmal bestimmt, damit alle Blöcke mit derselben Zeit rechnen. */
  now: number
  /** Live-Vorschau: Blöcke lesen auch Daten, die Besucher:innen noch nicht sehen dürfen. */
  draft: boolean
}
