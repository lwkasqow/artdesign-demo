import { ImageResponse } from 'next/og'

import { OgCard, ogSize } from '@/components/OgCard'

/** Standard-Vorschaubild für Startseite und Filialseite. Ohne Datenbank, wird beim Build erzeugt. */
export const alt = 'Wohnhaus Niederrhein (Demo) – Aktionen und Filialen am Niederrhein'
export const size = ogSize
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    <OgCard
      eyebrow="WOHNHAUS NIEDERRHEIN"
      title="Möbel-Aktionen am Niederrhein"
      subtitle="Sofas, Betten und Esszimmer zu Aktionspreisen in allen Filialen."
    />,
    size,
  )
}
