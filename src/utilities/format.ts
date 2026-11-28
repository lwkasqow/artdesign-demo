/**
 * Formatierung für die Anzeige. Zeitzone fest auf Europe/Berlin, weil der Server
 * (Docker-Container) in UTC läuft – sonst stünde „23:59“ als „22:59“ auf der Seite.
 */
const TIME_ZONE = 'Europe/Berlin'

const priceFormat = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })

const dateFormat = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: TIME_ZONE,
})

const dateTimeFormat = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

/** 1499 → „1.499,00 €“ */
export const formatPrice = (value: number): string => priceFormat.format(value)

/** → „10.01.2027“ */
export const formatDate = (value: string | Date): string => dateFormat.format(new Date(value))

/** → „10.01.2027, 23:59“ */
export const formatDateTime = (value: string | Date): string => dateTimeFormat.format(new Date(value))

/** Rabatt in ganzen Prozent: (1499, 999) → 33 */
export const discountPercent = (oldPrice: number, price: number): number =>
  oldPrice > 0 ? Math.round((1 - price / oldPrice) * 100) : 0
