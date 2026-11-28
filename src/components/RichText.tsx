import type { SerializedLinkNode, SerializedUploadNode } from '@payloadcms/richtext-lexical'
import { type JSXConvertersFunction, RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'

import type { Media as MediaDoc, Post } from '@/payload-types'

import { Media } from './Media'

type InternalDoc = NonNullable<SerializedLinkNode['fields']['doc']>

/** Interner Link auf ein Dokument (im Editor ausgewählt statt URL getippt) → Pfad im Frontend */
const docHref = ({ relationTo, value }: InternalDoc) => {
  const slug = typeof value === 'object' ? (value as { slug?: string }).slug : undefined
  if (!slug) return '#'
  if (relationTo === 'posts') return `/ratgeber/${slug}`
  if (relationTo === 'campaigns') return `/aktion/${slug}`
  return '#'
}

/**
 * Zwei Abweichungen von Payloads Standard-Ausgabe:
 * - Bilder über die Media-Komponente (next/image: WebP/AVIF in passender Größe) mit Bildunterschrift
 * - interne Links über next/link (Prefetching, kein kompletter Seitenaufbau)
 */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }) => {
    const { value, fields } = node as SerializedUploadNode & { fields?: { caption?: string | null } }
    if (typeof value !== 'object') return null
    return (
      <figure>
        <Media resource={value as MediaDoc} sizes="(min-width: 768px) 720px, 100vw" className="w-full rounded-xl" />
        {fields?.caption && <figcaption>{fields.caption}</figcaption>}
      </figure>
    )
  },
  link: ({ node, nodesToJSX }) => {
    const { linkType, doc, url, newTab } = (node as SerializedLinkNode).fields
    const href = linkType === 'internal' && doc ? docHref(doc) : (url ?? '#')
    const children = nodesToJSX({ nodes: node.children })

    if (href.startsWith('/') && !newTab) return <Link href={href}>{children}</Link>
    return (
      <a href={href} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    )
  },
})

export function RichText({ data, className }: { data: Post['content']; className?: string }) {
  return <LexicalRichText data={data} converters={converters} className={className} />
}
