import sharp from 'sharp'

/**
 * Erzeugt einfache Möbel-Illustrationen als JPEG, damit das Repo ohne fremde Fotos auskommt
 * (keine Lizenzfragen, keine großen Binärdateien im Git). Bewusst ohne Text im Bild,
 * weil Schriften im Docker-Image nicht garantiert vorhanden sind.
 */

export type Shape =
  | 'sofa'
  | 'armchair'
  | 'bed'
  | 'table'
  | 'chairs'
  | 'wardrobe'
  | 'sideboard'
  | 'lamp'
  | 'coffeeTable'

type SceneOptions = {
  shape: Shape
  background: string
  floor: string
  color: string
  /** Breite der Szene; Möbel sind für 1200 px gezeichnet und werden mittig gesetzt. */
  width?: number
  snow?: boolean
}

const HEIGHT = 900

const highlight = (svg: string) => `<g fill="#fff" opacity="0.14">${svg}</g>`

const shapes: Record<Shape, (c: string) => string> = {
  sofa: (c) => `
    <g fill="${c}">
      <rect x="250" y="380" width="700" height="170" rx="28"/>
      <rect x="220" y="470" width="760" height="150" rx="24"/>
      <rect x="200" y="430" width="110" height="200" rx="40"/>
      <rect x="890" y="430" width="110" height="200" rx="40"/>
      <rect x="260" y="620" width="22" height="50" rx="6"/>
      <rect x="918" y="620" width="22" height="50" rx="6"/>
    </g>
    ${highlight('<rect x="330" y="490" width="255" height="60" rx="20"/><rect x="615" y="490" width="255" height="60" rx="20"/>')}`,
  armchair: (c) => `
    <g fill="${c}">
      <rect x="430" y="360" width="340" height="190" rx="30"/>
      <rect x="410" y="470" width="380" height="150" rx="24"/>
      <rect x="380" y="430" width="100" height="200" rx="40"/>
      <rect x="720" y="430" width="100" height="200" rx="40"/>
      <rect x="430" y="620" width="20" height="50" rx="6"/>
      <rect x="750" y="620" width="20" height="50" rx="6"/>
    </g>
    ${highlight('<rect x="490" y="490" width="220" height="60" rx="20"/>')}`,
  bed: (c) => `
    <g fill="${c}">
      <rect x="200" y="340" width="60" height="330" rx="10"/>
      <rect x="240" y="580" width="760" height="60" rx="10"/>
      <rect x="980" y="520" width="30" height="150" rx="8"/>
      <rect x="260" y="640" width="20" height="30"/>
    </g>
    <rect x="250" y="500" width="740" height="90" rx="20" fill="#fff" opacity="0.55"/>
    <rect x="290" y="455" width="190" height="55" rx="26" fill="#fff" opacity="0.8"/>
    <rect x="500" y="490" width="490" height="70" rx="18" fill="${c}" opacity="0.55"/>`,
  table: (c) => `
    <g fill="${c}">
      <rect x="330" y="470" width="540" height="32" rx="8"/>
      <rect x="370" y="500" width="26" height="170"/>
      <rect x="804" y="500" width="26" height="170"/>
      <rect x="170" y="540" width="140" height="20" rx="4"/>
      <rect x="170" y="400" width="20" height="270" rx="4"/>
      <rect x="290" y="560" width="16" height="110"/>
      <rect x="890" y="540" width="140" height="20" rx="4"/>
      <rect x="1010" y="400" width="20" height="270" rx="4"/>
      <rect x="894" y="560" width="16" height="110"/>
    </g>`,
  chairs: (c) => [260, 520, 780]
    .map(
      (x) => `
    <g fill="${c}">
      <rect x="${x}" y="520" width="160" height="22" rx="5"/>
      <rect x="${x + 140}" y="360" width="20" height="310" rx="5"/>
      <rect x="${x}" y="540" width="18" height="130"/>
    </g>`,
    )
    .join(''),
  wardrobe: (c) => `
    <g fill="${c}">
      <rect x="400" y="190" width="400" height="460" rx="10"/>
      <rect x="420" y="650" width="20" height="20"/>
      <rect x="760" y="650" width="20" height="20"/>
    </g>
    ${highlight('<rect x="597" y="205" width="6" height="430"/><rect x="570" y="400" width="12" height="70" rx="6"/><rect x="618" y="400" width="12" height="70" rx="6"/>')}`,
  sideboard: (c) => `
    <g fill="${c}">
      <rect x="260" y="430" width="680" height="200" rx="10"/>
      <rect x="290" y="630" width="20" height="40"/>
      <rect x="890" y="630" width="20" height="40"/>
    </g>
    ${highlight('<rect x="485" y="445" width="5" height="170"/><rect x="710" y="445" width="5" height="170"/><rect x="455" y="510" width="10" height="40" rx="5"/><rect x="680" y="510" width="10" height="40" rx="5"/><rect x="905" y="510" width="10" height="40" rx="5"/>')}
    <rect x="400" y="390" width="70" height="40" rx="6" fill="#fff" opacity="0.6"/>
    <circle cx="790" cy="395" r="35" fill="${c}" opacity="0.6"/>`,
  lamp: (c) => `
    <g fill="${c}">
      <ellipse cx="600" cy="660" rx="90" ry="14"/>
      <rect x="592" y="290" width="16" height="370"/>
    </g>
    <path d="M470 300 L730 300 L670 160 L530 160 Z" fill="#fff" opacity="0.85"/>
    <path d="M470 300 L730 300 L670 160 L530 160 Z" fill="${c}" opacity="0.25"/>`,
  coffeeTable: (c) => `
    <g fill="${c}">
      <rect x="380" y="560" width="440" height="28" rx="8"/>
      <rect x="410" y="586" width="22" height="84"/>
      <rect x="768" y="586" width="22" height="84"/>
    </g>
    <rect x="560" y="520" width="80" height="40" rx="6" fill="#fff" opacity="0.6"/>`,
}

/** Feste Positionen statt Zufall, damit jeder Seed-Lauf identische Bilder erzeugt. */
const snowflakes = (width: number) =>
  Array.from({ length: 36 }, (_, i) => {
    const x = (i * 197) % width
    const y = (i * 89) % 420
    const r = 4 + (i % 4) * 2
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="0.7"/>`
  }).join('')

export const renderScene = async ({
  shape,
  background,
  floor,
  color,
  width = 1200,
  snow = false,
}: SceneOptions): Promise<Buffer> => {
  const offsetX = (width - 1200) / 2
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}">
      <rect width="${width}" height="${HEIGHT}" fill="${background}"/>
      ${snow ? snowflakes(width) : ''}
      <rect y="670" width="${width}" height="${HEIGHT - 670}" fill="${floor}"/>
      <g transform="translate(${offsetX} 0)">${shapes[shape](color)}</g>
    </svg>`

  return sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
}
