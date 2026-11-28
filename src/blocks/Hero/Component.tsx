import Link from 'next/link'

import { Media } from '@/components/Media'
import type { HeroBlock as HeroBlockProps } from '@/payload-types'

export function HeroBlock({ image, headline, subline, buttonLabel, buttonLink }: HeroBlockProps) {
  const isInternal = buttonLink?.startsWith('/')
  const buttonClass =
    'inline-block rounded-md bg-brand-700 px-5 py-3 font-semibold text-white hover:bg-brand-800'

  return (
    <section className="mx-auto max-w-6xl px-4">
      <div className="grid overflow-hidden rounded-2xl bg-brand-50 md:grid-cols-2">
        <Media resource={image} sizes="(min-width: 1152px) 576px, (min-width: 768px) 50vw, 100vw" className="h-full w-full object-cover" />
        <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
          <h2 className="text-2xl font-bold text-brand-900 md:text-3xl">{headline}</h2>
          {subline && <p className="text-lg text-neutral-700">{subline}</p>}
          {buttonLabel && buttonLink && (
            <p>
              {isInternal ? (
                <Link href={buttonLink} className={buttonClass}>
                  {buttonLabel}
                </Link>
              ) : (
                <a href={buttonLink} className={buttonClass} rel="noopener">
                  {buttonLabel}
                </a>
              )}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
