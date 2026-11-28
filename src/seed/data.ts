import type { Campaign, Offer, Store } from '@/payload-types'

import type { Shape } from './images'

/**
 * Demo-Inhalte für den erfundenen Möbelhändler „Wohnhaus Niederrhein“.
 * Produktnamen sind Orte am Niederrhein, Straßennamen sind erkennbar ausgedacht.
 */

// ---------- Bilder ----------

const WINTER = { background: '#DCE6EE', floor: '#C3CFD9' }
const AUTUMN = { background: '#EEDFCF', floor: '#DCC6AE' }

export type ImageSpec = {
  key: string
  alt: string
  shape: Shape
  color: string
  background: string
  floor: string
  width?: number
  snow?: boolean
}

export const images: ImageSpec[] = [
  // Seitenköpfe und Hero-Block (16:9)
  { key: 'hero-winter', alt: 'Illustration: Sofa in winterlichem Raum mit Schneeflocken', shape: 'sofa', color: '#2F4858', width: 1600, snow: true, ...WINTER },
  { key: 'hero-bed', alt: 'Illustration: Boxspringbett mit Kissen und Decke', shape: 'bed', color: '#5B6F82', width: 1600, ...WINTER },
  { key: 'hero-autumn', alt: 'Illustration: Couchtisch in herbstlich warmem Raum', shape: 'coffeeTable', color: '#7A4E2D', width: 1600, ...AUTUMN },
  // Angebote (4:3)
  { key: 'sofa-rheinberg', alt: 'Illustration: Dreisitzer-Sofa in Taupe', shape: 'sofa', color: '#6B5B4E', background: '#EDE6DD', floor: '#D8CCBE' },
  { key: 'sessel-issum', alt: 'Illustration: Sessel in Petrol', shape: 'armchair', color: '#2F5D62', background: '#E3ECEA', floor: '#C9D8D5' },
  { key: 'bett-alpen', alt: 'Illustration: Boxspringbett mit Kopfteil in Anthrazit', shape: 'bed', color: '#3E4349', background: '#E6E4EC', floor: '#CFCBD9' },
  { key: 'tisch-kevelaer', alt: 'Illustration: Esstisch aus Eiche mit zwei Stühlen', shape: 'table', color: '#8A6240', background: '#F1E7DA', floor: '#DCCAB4' },
  { key: 'stuehle-geldern', alt: 'Illustration: drei Esszimmerstühle in Schwarz', shape: 'chairs', color: '#2B2B2B', background: '#ECE8E1', floor: '#D6D0C5' },
  { key: 'schrank-xanten', alt: 'Illustration: zweitüriger Kleiderschrank in Weiß und Grau', shape: 'wardrobe', color: '#8E9AA3', background: '#E7ECEF', floor: '#CDD6DC' },
  { key: 'sideboard-orsoy', alt: 'Illustration: Sideboard mit drei Türen in Nussbaum', shape: 'sideboard', color: '#6E4B33', background: '#F0E6DC', floor: '#DCCBBB' },
  { key: 'leuchte-sonsbeck', alt: 'Illustration: Stehleuchte mit Stoffschirm', shape: 'lamp', color: '#4A4A48', background: '#EFEBE3', floor: '#D9D2C4' },
  { key: 'couchtisch-hamminkeln', alt: 'Illustration: niedriger Couchtisch aus Holz', shape: 'coffeeTable', color: '#7A4E2D', ...AUTUMN },
  { key: 'leuchte-uedem', alt: 'Illustration: Leuchte mit hellem Schirm in Messing', shape: 'lamp', color: '#9C7A3C', ...AUTUMN },
]

// ---------- Filialen ----------

const weekdays: Store['openingHours'] = [
  { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '19:00' },
  { days: ['Saturday'], opens: '10:00', closes: '18:00' },
]

export const stores: Omit<Store, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Wohnhaus Niederrhein Kamp-Lintfort',
    address: { street: 'Musterstraße 1', postalCode: '47475', city: 'Kamp-Lintfort' },
    openingHours: weekdays,
    coordinates: { lat: 51.5035, lng: 6.5455 },
  },
  {
    name: 'Wohnhaus Niederrhein Moers',
    address: { street: 'Beispielallee 12', postalCode: '47441', city: 'Moers' },
    openingHours: weekdays,
    coordinates: { lat: 51.4508, lng: 6.6267 },
  },
  {
    name: 'Wohnhaus Niederrhein Wesel',
    address: { street: 'Demoweg 5', postalCode: '46483', city: 'Wesel' },
    openingHours: [
      { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '19:00' },
      { days: ['Saturday'], opens: '10:00', closes: '16:00' },
    ],
    coordinates: { lat: 51.6588, lng: 6.6178 },
  },
]

// ---------- Aktionen und Angebote ----------

/**
 * Bild-Schlüssel statt IDs: Das Seed-Skript ersetzt sie nach dem Upload durch die echten IDs
 * und bricht ab, wenn ein Schlüssel in `images` fehlt.
 */
type ImageKey = string

type SeedOffer = Pick<Offer, 'name' | 'oldPrice' | 'price' | 'category'> & { image: ImageKey }

type SeedBlock =
  | { blockType: 'hero'; image: ImageKey; headline: string; subline?: string; buttonLabel?: string; buttonLink?: string }
  | { blockType: 'offerGrid'; headline: string; category?: Offer['category'] }
  | { blockType: 'countdown'; headline: string }
  | { blockType: 'storeFinder'; headline: string }
  | { blockType: 'faq'; headline: string; items: { question: string; answer: string }[] }

export type SeedCampaign = Pick<Campaign, 'title' | 'slug' | 'startDate' | 'endDate'> & {
  hero: { image: ImageKey; headline: string; subline: string }
  layout: SeedBlock[]
  offers: SeedOffer[]
}

const demoQuestion = {
  question: 'Gibt es Wohnhaus Niederrhein wirklich?',
  answer:
    'Nein. Wohnhaus Niederrhein ist ein erfundener Möbelhändler für ein Demo-Projekt. Produkte, Preise und Adressen sind ausgedacht.',
}

export const campaigns: SeedCampaign[] = [
  {
    title: 'Winter-Sale',
    slug: 'winter-sale',
    startDate: new Date('2026-11-20T00:00:00+01:00').toISOString(),
    endDate: new Date('2027-01-10T23:59:00+01:00').toISOString(),
    hero: {
      image: 'hero-winter',
      //   = geschütztes Leerzeichen, damit „33 %“ nicht umbricht
      headline: 'Winter-Sale: bis zu 33 % auf Lieblingsstücke',
      subline: 'Sofas, Betten und Esszimmer zu Winterpreisen – nur für kurze Zeit in allen Filialen am Niederrhein.',
    },
    layout: [
      { blockType: 'countdown', headline: 'Der Winter-Sale endet in' },
      { blockType: 'offerGrid', headline: 'Alle Angebote im Winter-Sale' },
      {
        blockType: 'hero',
        image: 'hero-bed',
        headline: 'Besser schlafen im Winter',
        subline: 'Boxspringbetten jetzt in allen drei Filialen probeliegen.',
        buttonLabel: 'Filiale finden',
        buttonLink: '/filialen',
      },
      { blockType: 'storeFinder', headline: 'Filiale in Ihrer Nähe' },
      {
        blockType: 'faq',
        headline: 'Häufige Fragen zum Winter-Sale',
        items: [
          {
            question: 'Wie lange läuft der Winter-Sale?',
            answer: 'Vom 20. November 2026 bis einschließlich 10. Januar 2027, solange der Vorrat reicht.',
          },
          {
            question: 'Gelten die Preise auch online?',
            answer: 'Die Aktionspreise gelten in allen Filialen. Einen Onlineshop gibt es in dieser Demo nicht.',
          },
          {
            question: 'Kann ich Aktionsware liefern lassen?',
            answer: 'Ja, im Umkreis von 30 km um jede Filiale. Die Kosten richten sich nach Entfernung und Aufbauwunsch.',
          },
          {
            question: 'Lassen sich Aktionspreise mit anderen Rabatten kombinieren?',
            answer: 'Nein, Aktionspreise sind nicht mit Gutscheinen oder anderen Rabatten kombinierbar.',
          },
          demoQuestion,
        ],
      },
    ],
    offers: [
      { name: 'Sofa Rheinberg, Dreisitzer', image: 'sofa-rheinberg', oldPrice: 1499, price: 999, category: 'living' },
      { name: 'Sessel Issum', image: 'sessel-issum', oldPrice: 449, price: 329, category: 'living' },
      { name: 'Boxspringbett Alpen, 180 × 200 cm', image: 'bett-alpen', oldPrice: 1299, price: 899, category: 'bedroom' },
      { name: 'Esstisch Kevelaer, Eiche massiv', image: 'tisch-kevelaer', oldPrice: 899, price: 649, category: 'dining' },
      { name: 'Stuhl Geldern, 4er-Set', image: 'stuehle-geldern', oldPrice: 396, price: 279, category: 'dining' },
      { name: 'Kleiderschrank Xanten', image: 'schrank-xanten', oldPrice: 799, price: 599, category: 'storage' },
      { name: 'Sideboard Orsoy', image: 'sideboard-orsoy', oldPrice: 549, price: 399, category: 'storage' },
      { name: 'Stehleuchte Sonsbeck', image: 'leuchte-sonsbeck', oldPrice: 129, price: 89, category: 'decor' },
    ],
  },
  {
    // Bereits beendet: zeigt, dass abgelaufene Aktionen automatisch ausgeblendet bzw. markiert werden
    title: 'Herbst-Wochen',
    slug: 'herbst-wochen',
    startDate: new Date('2026-10-01T00:00:00+02:00').toISOString(),
    endDate: new Date('2026-10-31T23:59:00+01:00').toISOString(),
    hero: {
      image: 'hero-autumn',
      headline: 'Herbst-Wochen: gemütlich wohnen',
      subline: 'Couchtische und Leuchten für lange Abende.',
    },
    layout: [
      { blockType: 'offerGrid', headline: 'Angebote der Herbst-Wochen' },
      {
        blockType: 'faq',
        headline: 'Häufige Fragen',
        items: [
          { question: 'Wie lange liefen die Herbst-Wochen?', answer: 'Vom 1. bis 31. Oktober 2026.' },
          demoQuestion,
        ],
      },
    ],
    offers: [
      { name: 'Couchtisch Hamminkeln', image: 'couchtisch-hamminkeln', oldPrice: 299, price: 219, category: 'living' },
      { name: 'Tischleuchte Uedem', image: 'leuchte-uedem', oldPrice: 89, price: 59, category: 'decor' },
    ],
  },
]
