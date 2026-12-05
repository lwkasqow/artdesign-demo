/**
 * Migration der alten WordPress-Seite nach Payload.
 *
 * 1. Beiträge, Seiten und Kategorien über die WordPress-REST-API lesen
 * 2. Zuordnung alte URL → neue URL aufbauen (wird zur Redirect-Liste)
 * 3. Je Beitrag: Bilder übernehmen, interne Links umschreiben, HTML in Payloads Rich Text (Lexical) umwandeln
 * 4. Beitrag anlegen oder aktualisieren. Erkannt an der WordPress-ID, der Lauf ist also wiederholbar.
 * 5. Redirect-Liste nach src/migration/redirects.json schreiben; next.config.ts macht daraus 301-Weiterleitungen
 *
 * Aufruf: npm run migrate:wordpress (WordPress muss laufen: npm run wp:seed)
 * Achtung: Ein erneuter Lauf überschreibt migrierte Beiträge mit dem Stand aus WordPress.
 */
import config from '@payload-config'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { writeFile } from 'fs/promises'
import { JSDOM } from 'jsdom'
import path from 'path'
import { getPayload, type RichTextField } from 'payload'
import { fileURLToPath } from 'url'

import { postCategories } from '@/fields/postCategories'
import type { Post } from '@/payload-types'
import { slugify } from '@/utilities/slugify'

import { type ContentImage, htmlToText, prepareContent } from './html'
import type { LegacyRedirect } from './types'
import { createWordPressClient } from './wordpress'

const WORDPRESS_URL = process.env.WORDPRESS_URL || 'http://localhost:8080'
const REDIRECTS_FILE = fileURLToPath(new URL('./redirects.json', import.meta.url))

/** Seiten gibt es im neuen Auftritt nicht als Inhalt, sondern als eigene Routen. Zuordnung von Hand. */
const PAGE_TARGETS: Record<string, string> = {
  'unsere-filialen': '/filialen',
  angebote: '/',
}

const payload = await getPayload({ config })
const log = (message: string) => payload.logger.info(`Migration: ${message}`)
const warn = (message: string) => payload.logger.warn(`Migration: ${message}`)
const wp = createWordPressClient(WORDPRESS_URL)

// ---------- 1) Lesen ----------

const [posts, pages, categories] = await Promise.all([wp.posts(), wp.pages(), wp.categories()])
log(`${posts.length} Beiträge, ${pages.length} Seiten, ${categories.length} Kategorien in WordPress gefunden`)

// ---------- 2) Alte URL → neue URL ----------

/** Der Pfad aus `link` ist genau die Adresse, die Google und Backlinks kennen. */
const oldPath = (link: string) => new URL(link).pathname
/** WordPress speichert Umlaute im Slug kodiert (%c3%bc), im neuen Auftritt werden sie ausgeschrieben (ue). */
const newSlug = (wordpressSlug: string) => slugify(decodeURIComponent(wordpressSlug))

const redirects: LegacyRedirect[] = posts.map((post) => ({
  from: oldPath(post.link),
  to: `/ratgeber/${newSlug(post.slug)}`,
  type: 'post',
}))

for (const page of pages) {
  const target = PAGE_TARGETS[page.slug]
  if (target) redirects.push({ from: oldPath(page.link), to: target, type: 'page' })
  // Ohne passendes Ziel lieber ein ehrlicher 404 als eine Weiterleitung auf die Startseite (für Google ein „Soft 404“)
  else warn(`Seite „${page.slug}“ hat kein Ziel im neuen Auftritt. Bitte in PAGE_TARGETS ergänzen.`)
}

// Kategorie-Archive mit Beiträgen → Ratgeber-Übersicht
for (const category of categories) {
  if (category.count > 0) redirects.push({ from: oldPath(category.link), to: '/ratgeber', type: 'category' })
}

const redirectMap = new Map(redirects.map(({ from, to }) => [from, to]))
const wordpressOrigin = new URL(WORDPRESS_URL).origin

/** Interne Links im Inhalt zeigen direkt auf die neue Adresse, nicht erst über eine Weiterleitung. */
const rewriteLink = (href: string) => {
  const url = new URL(href, WORDPRESS_URL)
  if (url.origin !== wordpressOrigin) return href
  return (redirectMap.get(url.pathname) ?? url.pathname + url.search) + url.hash
}

// ---------- 3) Bilder ----------

const imageIds = new Map<string, number>()

/**
 * Übernimmt ein Bild in die Payload-Mediathek und gibt dessen ID zurück.
 * Nimmt das Original, nicht die verkleinerte Variante (-1024x768.jpg), die WordPress im Text verlinkt.
 * Schon übernommene Bilder werden am Dateinamen erkannt (Präfix wp-<ID>-), ein zweiter Lauf legt keine Duplikate an.
 */
const importImage = async ({ wordpressId, src, alt, caption }: ContentImage, fallbackAlt: string) => {
  const key = wordpressId ? `wp:${wordpressId}` : src
  const known = imageIds.get(key)
  if (known) return known

  const media = wordpressId ? await wp.media(wordpressId) : null
  const sourceURL = media?.source_url ?? new URL(src, WORDPRESS_URL).href
  const filename = `wp-${wordpressId ? `${wordpressId}-` : ''}${path.posix.basename(new URL(sourceURL).pathname)}`

  const {
    docs: [existing],
  } = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })

  let id = existing?.id
  if (!id) {
    // Alternativtext ist in Payload Pflicht, fehlt in WordPress aber oft: dann Bildunterschrift oder Beitragstitel
    let altText = (media?.alt_text || alt).trim()
    if (!altText) {
      altText = caption || fallbackAlt
      warn(`${filename} hat keinen Alternativtext, übernommen wird „${altText}“. Bitte im Admin prüfen.`)
    }
    const { data, mimetype } = await wp.download(sourceURL)
    id = (
      await payload.create({
        collection: 'media',
        data: { alt: altText },
        file: { data, mimetype, name: filename, size: data.length },
      })
    ).id
  }

  imageIds.set(key, id)
  return id
}

// ---------- 4) Beiträge ----------

// Dieselbe Editor-Konfiguration wie das Inhaltsfeld, damit der Konverter alle Knotentypen kennt
const contentField = payload.collections.posts.config.flattenedFields.find((field) => field.name === 'content')
const editorConfig = editorConfigFactory.fromField({ field: contentField as RichTextField })

type LexicalNode = { type: string; children?: LexicalNode[]; [key: string]: unknown }

/** Upload-Knoten nachbearbeiten: Postgres erwartet die Bild-ID als Zahl, dazu kommt die Bildunterschrift. */
const finishUploads = (node: LexicalNode, captions: Map<number, string>) => {
  if (node.type === 'upload') {
    const id = Number(node.value)
    node.value = id
    node.fields = { caption: captions.get(id) ?? null }
  }
  node.children?.forEach((child) => finishUploads(child, captions))
}

/** Kurzbeschreibung aus dem WordPress-Auszug: ohne automatisches „[…]“ und höchstens 300 Zeichen. */
const toExcerpt = (html: string) => {
  const text = htmlToText(html).replace(/\s*\[…\]$/, '')
  return text.length <= 300 ? text : `${text.slice(0, 297).replace(/\s+\S*$/, '')} …`
}

const categorySlugs = new Map(categories.map((category) => [category.id, category.slug]))
const knownCategories = new Set(postCategories.map((option) => option.value))
let created = 0
let updated = 0

for (const post of posts) {
  const title = htmlToText(post.title.rendered)

  const heroImage = post.featured_media
    ? await importImage({ wordpressId: post.featured_media, src: '', alt: '', caption: '' }, title)
    : null
  if (!heroImage) warn(`„${title}“ hat kein Beitragsbild.`)

  const { html, captions } = await prepareContent(post.content.rendered, {
    importImage: (image) => importImage(image, title),
    rewriteLink,
  })
  const content = convertHTMLToLexical({ editorConfig, html, JSDOM })
  finishUploads(content.root as unknown as LexicalNode, captions)

  const category = categorySlugs.get(post.categories[0])
  const data = {
    title,
    slug: newSlug(post.slug),
    publishedAt: new Date(`${post.date_gmt}Z`).toISOString(),
    // Letzte Änderung aus WordPress statt Migrationsdatum; der Hook übernimmt es wegen context.migration
    modifiedAt: new Date(`${post.modified_gmt}Z`).toISOString(),
    category: category && knownCategories.has(category) ? (category as Post['category']) : null,
    heroImage,
    excerpt: toExcerpt(post.excerpt.rendered),
    content: content as unknown as Post['content'],
    wordpress: { postId: post.id, url: post.link },
    _status: 'published' as const,
  }

  const {
    docs: [existing],
  } = await payload.find({ collection: 'posts', where: { 'wordpress.postId': { equals: post.id } }, limit: 1, depth: 0 })

  // context.migration: setPostModifiedAt übernimmt modifiedAt aus WordPress, statt es auf jetzt zu setzen
  if (existing) {
    await payload.update({ collection: 'posts', id: existing.id, data, context: { migration: true } })
    updated++
  } else {
    await payload.create({ collection: 'posts', data, context: { migration: true } })
    created++
  }
  log(`${existing ? 'aktualisiert' : 'angelegt'}: ${oldPath(post.link)} → /ratgeber/${data.slug}`)
}

// ---------- 5) Redirect-Liste ----------

redirects.sort((a, b) => a.from.localeCompare(b.from))
await writeFile(REDIRECTS_FILE, `${JSON.stringify(redirects, null, 2)}\n`)

log(`${created} Beiträge angelegt, ${updated} aktualisiert, ${imageIds.size} Bilder, ${redirects.length} Redirects`)
log(`Redirect-Liste: ${path.relative(process.cwd(), REDIRECTS_FILE)} (greift nach Neustart von next dev bzw. im nächsten Build)`)
