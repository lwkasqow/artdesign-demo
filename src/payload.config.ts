import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { de } from '@payloadcms/translations/languages/de'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Campaigns } from './collections/Campaigns'
import { Media } from './collections/Media'
import { Offers } from './collections/Offers'
import { Posts } from './collections/Posts'
import { Stores } from './collections/Stores'
import { Users } from './collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' – Wohnhaus Niederrhein (Demo)',
    },
    dateFormat: 'dd.MM.yyyy, HH:mm',
  },
  // Admin-Oberfläche auf Deutsch. Das ist keine Mehrsprachigkeit der Inhalte (bewusst nicht im Umfang).
  i18n: {
    supportedLanguages: { de },
    fallbackLanguage: 'de',
  },
  collections: [Campaigns, Offers, Stores, Posts, Media, Users],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [],
})
