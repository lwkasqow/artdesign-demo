import Image from 'next/image'

import type { Media as MediaDoc } from '@/payload-types'

type Props = {
  /** Upload-Feld aus Payload: bei depth ≥ 1 das Bild-Dokument, sonst nur die ID */
  resource: number | MediaDoc | null | undefined
  /** Welche Breite das Bild im Layout einnimmt, damit der Browser die passende Größe lädt */
  sizes: string
  className?: string
  /** Für das größte Bild „above the fold“ (LCP): sofort und mit hoher Priorität laden */
  isLCP?: boolean
}

/**
 * Bild aus der Payload-Mediathek über next/image: liefert automatisch WebP/AVIF in passenden
 * Größen. Der in Payload gesetzte Fokuspunkt bestimmt den Bildausschnitt bei object-cover.
 */
export function Media({ resource, sizes, className, isLCP = false }: Props) {
  if (!resource || typeof resource === 'number' || !resource.url) return null

  const { url, alt, width, height, focalX, focalY } = resource

  return (
    <Image
      src={url}
      alt={alt}
      width={width ?? 1200}
      height={height ?? 900}
      sizes={sizes}
      className={className}
      style={{ objectPosition: `${focalX ?? 50}% ${focalY ?? 50}%` }}
      {...(isLCP ? { loading: 'eager', fetchPriority: 'high' } : {})}
    />
  )
}
