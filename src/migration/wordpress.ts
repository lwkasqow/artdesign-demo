/**
 * Kleiner, nur lesender Client für die WordPress-REST-API.
 * Ohne Login: Veröffentlichte Beiträge, Seiten und Bilder sind öffentlich abrufbar.
 * Typen nur mit den Feldern, die die Migration braucht.
 */

type Rendered = { rendered: string }

export type WPPost = {
  id: number
  slug: string
  /** Öffentliche URL, z. B. http://localhost:8080/2024/03/sofa-kaufen-ratgeber/ */
  link: string
  date_gmt: string
  /** Letzte Änderung in WordPress, UTC ohne Zeitzonen-Angabe, z. B. 2024-03-18T09:12:00 */
  modified_gmt: string
  title: Rendered
  excerpt: Rendered
  content: Rendered
  categories: number[]
  featured_media: number
}

export type WPPage = Pick<WPPost, 'id' | 'slug' | 'link' | 'title'>

export type WPCategory = { id: number; slug: string; name: string; link: string; count: number }

export type WPMedia = { id: number; source_url: string; alt_text: string }

export const createWordPressClient = (baseURL: string) => {
  const endpoint = (path: string, params: Record<string, string | number> = {}) => {
    const url = new URL(`/wp-json/wp/v2/${path}`, baseURL)
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value))
    return url
  }

  const request = async (url: URL | string) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`WordPress antwortet mit ${response.status} auf ${url}`)
    return response
  }

  /** Alle Einträge einer Liste: WordPress liefert höchstens 100 pro Anfrage, den Rest auf weiteren Seiten. */
  const all = async <T>(path: string, params: Record<string, string> = {}): Promise<T[]> => {
    const items: T[] = []
    let totalPages = 1
    for (let page = 1; page <= totalPages; page++) {
      const response = await request(endpoint(path, { ...params, per_page: 100, page }))
      totalPages = Number(response.headers.get('x-wp-totalpages') ?? 1)
      items.push(...((await response.json()) as T[]))
    }
    return items
  }

  return {
    // Älteste zuerst: So bekommen die Beiträge in Payload aufsteigende IDs in derselben Reihenfolge
    posts: () => all<WPPost>('posts', { orderby: 'date', order: 'asc' }),
    pages: () => all<WPPage>('pages'),
    categories: () => all<WPCategory>('categories'),
    media: async (id: number) => (await (await request(endpoint(`media/${id}`))).json()) as WPMedia,
    download: async (url: string) => {
      const response = await request(url)
      return {
        data: Buffer.from(await response.arrayBuffer()),
        mimetype: response.headers.get('content-type') ?? 'application/octet-stream',
      }
    },
  }
}
