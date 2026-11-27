/**
 * Setzt die Demo-Inhalte zurück: löscht alle Aktionen, Angebote und Filialen sowie die
 * Seed-Bilder und legt sie neu an. Benutzer:innen und selbst hochgeladene Bilder bleiben.
 *
 * Aufruf: npm run seed
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { campaigns, images, stores } from './data'
import { renderScene } from './images'

const SEED_PREFIX = 'seed-'

if (process.env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
  console.error('Seed ist in Produktion gesperrt. Mit --force trotzdem ausführen.')
  process.exit(1)
}

const payload = await getPayload({ config })
const log = (message: string) => payload.logger.info(`Seed: ${message}`)

// 1) Aufräumen. Reihenfolge wegen Beziehungen: erst Angebote, dann Aktionen.
log('lösche alte Demo-Daten …')
const everything = { id: { exists: true } }
await payload.delete({ collection: 'offers', where: everything })
await payload.delete({ collection: 'campaigns', where: everything })
await payload.delete({ collection: 'stores', where: everything })
await payload.delete({ collection: 'media', where: { filename: { like: SEED_PREFIX } } })

// 2) Bilder erzeugen und hochladen
log(`erzeuge ${images.length} Bilder …`)
const imageIds = new Map<string, number>()
for (const { key, alt, ...scene } of images) {
  const data = await renderScene(scene)
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'image/jpeg', name: `${SEED_PREFIX}${key}.jpg`, size: data.length },
  })
  imageIds.set(key, doc.id)
}

const imageId = (key: string): number => {
  const id = imageIds.get(key)
  if (id === undefined) throw new Error(`Seed: Bild „${key}“ fehlt in data.ts`)
  return id
}

// 3) Filialen
log(`lege ${stores.length} Filialen an …`)
for (const store of stores) {
  await payload.create({ collection: 'stores', data: store })
}

// 4) Aktionen (veröffentlicht) und ihre Angebote
for (const { offers, hero, layout, ...campaign } of campaigns) {
  log(`lege Aktion „${campaign.title}“ mit ${offers.length} Angeboten an …`)
  const doc = await payload.create({
    collection: 'campaigns',
    data: {
      ...campaign,
      _status: 'published',
      hero: { ...hero, image: imageId(hero.image) },
      layout: layout.map((block) => (block.blockType === 'hero' ? { ...block, image: imageId(block.image) } : block)),
    },
  })

  for (const offer of offers) {
    await payload.create({
      collection: 'offers',
      data: { ...offer, image: imageId(offer.image), campaign: doc.id },
    })
  }
}

log('fertig.')
