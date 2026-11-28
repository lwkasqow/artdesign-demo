import { withPayload } from '@payloadcms/next/withPayload'
import { existsSync, readFileSync } from 'fs'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import type { LegacyRedirect } from './src/migration/types'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

/**
 * Weiterleitungen der alten WordPress-URLs, erzeugt vom Migrationsskript (npm run migrate:wordpress).
 * Als Datei im Repo statt in der Datenbank: Änderungen sind im Git-Diff prüfbar, und Next.js
 * leitet weiter, bevor überhaupt eine Seite gerendert oder die Datenbank gefragt wird.
 */
const redirectsFile = path.join(dirname, 'src/migration/redirects.json')
const legacyRedirects: LegacyRedirect[] = existsSync(redirectsFile)
  ? JSON.parse(readFileSync(redirectsFile, 'utf8'))
  : []

/**
 * Alte Pfade wörtlich nehmen: Zeichen wie : ( ) * + ? haben in Next.js-Pfaden eine Sonderbedeutung.
 * Das abschließende „/“ wird optional ({/}?), damit auch Links ohne Schrägstrich ankommen.
 */
const legacySource = (from: string) => `${from.replace(/\/$/, '').replace(/[:()*+?{}]/g, '\\$&')}{/}?`

const nextConfig: NextConfig = {
  // Erzeugt .next/standalone mit minimalem Node-Server, siehe Dockerfile
  output: 'standalone',
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  /*
   * Next.js entfernt den Schrägstrich am Ende von URLs normalerweise selbst, aber VOR allen eigenen
   * Redirects. Aus /2024/03/sofa-kaufen-ratgeber/ würde sonst erst /2024/03/sofa-kaufen-ratgeber (308)
   * und danach /ratgeber/… (301): zwei Sprünge statt einem. Deshalb abgeschaltet und unten als
   * letzte Regel selbst nachgebaut.
   */
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      // 301 statt Next.js-Standard 308: der klassische Code für „dauerhaft umgezogen“, den jedes SEO-Tool kennt
      ...legacyRedirects.map(({ from, to }) => ({ source: legacySource(from), destination: to, statusCode: 301 as const })),
      { source: '/:path+/', destination: '/:path+', permanent: true },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
