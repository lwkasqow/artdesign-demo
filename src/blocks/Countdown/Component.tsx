import type { CountdownBlock as CountdownBlockProps } from '@/payload-types'

import type { BlockContext } from '../types'
import { CountdownTimer } from './CountdownTimer'

export function CountdownBlock({ headline, targetDate, campaign, now }: CountdownBlockProps & BlockContext) {
  // Unvollständiger Entwurf in der Live-Vorschau
  if (!campaign.startDate || !campaign.endDate) return null

  return (
    <CountdownTimer
      dates={{ startDate: campaign.startDate, endDate: campaign.endDate, targetDate }}
      headline={headline}
      initialNow={now}
    />
  )
}
