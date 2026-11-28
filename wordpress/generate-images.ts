/**
 * Erzeugt die Bilder für das Beispiel-WordPress in wordpress/seed/images/ (Teil von npm run wp:seed).
 * Gleicher Zeichenstil wie die Payload-Demo-Daten, deshalb dieselbe Funktion.
 * Die Dateinamen müssen zu wordpress/seed/seed.php passen; die Alternativtexte stehen dort.
 */
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'

import { renderScene, type Shape } from '../src/seed/images'

type Scene = { shape: Shape; color: string; background: string; floor: string; snow?: boolean }

const WARM = { background: '#EFE6DA', floor: '#DCCAB4' }
const COOL = { background: '#E3EAEE', floor: '#C9D4DB' }

const scenes: Record<string, Scene> = {
  'filiale-wesel': { shape: 'chairs', color: '#2B2B2B', ...WARM },
  'flur-sideboard': { shape: 'sideboard', color: '#6E4B33', ...WARM },
  esstisch: { shape: 'table', color: '#8A6240', ...WARM },
  schlafzimmer: { shape: 'bed', color: '#5B6F82', ...COOL },
  kleiderschrank: { shape: 'wardrobe', color: '#8E9AA3', ...COOL },
  'sofa-ratgeber': { shape: 'sofa', color: '#6B5B4E', ...WARM },
  sessel: { shape: 'armchair', color: '#2F5D62', ...COOL },
  'wohnzimmer-winter': { shape: 'sofa', color: '#2F4858', snow: true, background: '#DCE6EE', floor: '#C3CFD9' },
  stehleuchte: { shape: 'lamp', color: '#4A4A48', ...WARM },
}

const dir = path.resolve(import.meta.dirname, 'seed/images')
await mkdir(dir, { recursive: true })

for (const [name, scene] of Object.entries(scenes)) {
  await writeFile(path.join(dir, `${name}.jpg`), await renderScene(scene))
}

console.log(`${Object.keys(scenes).length} Bilder erzeugt in ${dir}`)
