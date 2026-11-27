const UMLAUTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }

/**
 * Macht aus einem Titel einen URL-tauglichen Slug, mit deutscher Umschreibung:
 * „Möbel-Wochen 2026“ → „moebel-wochen-2026“.
 * Payloads Standard-Slugify würde Umlaute einfach entfernen („mbel-wochen“).
 */
export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[äöüß]/g, (char) => UMLAUTS[char] ?? char)
    .normalize('NFKD') // é → e + Akzent …
    .replace(/[̀-ͯ]/g, '') // … Akzent entfernen
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
