import type { Campaign } from '@/payload-types'

import { CountdownBlock } from './Countdown/Component'
import { FAQBlock } from './FAQ/Component'
import { HeroBlock } from './Hero/Component'
import { OfferGridBlock } from './OfferGrid/Component'
import { StoreFinderBlock } from './StoreFinder/Component'
import type { BlockContext } from './types'

type Props = BlockContext & { blocks: Campaign['layout'] }

/** Setzt die im CMS angelegten Abschnitte in der gewählten Reihenfolge um. */
export function RenderBlocks({ blocks, ...context }: Props) {
  if (!blocks?.length) return null

  return (
    <div className="flex flex-col gap-12 py-12 md:gap-16 md:py-16">
      {blocks.map((block) => {
        switch (block.blockType) {
          case 'hero':
            return <HeroBlock key={block.id} {...block} />
          case 'offerGrid':
            return <OfferGridBlock key={block.id} {...block} {...context} />
          case 'countdown':
            return <CountdownBlock key={block.id} {...block} {...context} />
          case 'storeFinder':
            return <StoreFinderBlock key={block.id} {...block} />
          case 'faq':
            return <FAQBlock key={block.id} {...block} />
          default:
            return null
        }
      })}
    </div>
  )
}
