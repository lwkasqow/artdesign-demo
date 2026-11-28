'use client'

import { useId, useMemo, useState } from 'react'

import type { OpeningHoursLine } from '@/utilities/openingHours'

export type StoreListItem = {
  id: number
  name: string
  street: string
  postalCode: string
  city: string
  phone: string | null
  lat: number
  lng: number
  openingHours: OpeningHoursLine[]
}

type Position = { lat: number; lng: number }

/** Luftlinie in km (Haversine-Formel). Für ein paar Filialen reicht das, ohne Karten-Dienst. */
const distanceKm = (a: Position, b: Position) => {
  const rad = (deg: number) => (deg * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

const kmFormat = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 })

/**
 * Client-Komponente, weil sie auf Eingaben reagiert: Suche nach PLZ/Ort und Sortierung nach
 * Entfernung zum eigenen Standort. Ohne JavaScript bleibt die vollständige Liste sichtbar.
 * Bewusst keine eingebettete Karte: spart Ladezeit und Drittanbieter-Anfragen (Datenschutz).
 */
export function StoreList({ stores, itemHeading: ItemHeading }: { stores: StoreListItem[]; itemHeading: 'h2' | 'h3' }) {
  const inputId = useId()
  const [query, setQuery] = useState('')
  const [position, setPosition] = useState<Position | null>(null)
  const [geoMessage, setGeoMessage] = useState('')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q
      ? stores.filter(
          (s) => s.postalCode.startsWith(q) || s.city.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
        )
      : stores

    return filtered
      .map((store) => ({ ...store, distance: position ? distanceKm(position, store) : null }))
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
  }, [stores, query, position])

  const locate = () => {
    if (!('geolocation' in navigator)) {
      setGeoMessage('Ihr Browser unterstützt keine Standortabfrage.')
      return
    }
    setGeoMessage('Standort wird ermittelt …')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ lat: coords.latitude, lng: coords.longitude })
        setGeoMessage('Filialen sind nach Entfernung sortiert.')
      },
      () => setGeoMessage('Standort konnte nicht ermittelt werden. Suchen Sie stattdessen nach PLZ oder Ort.'),
      { maximumAge: 600_000, timeout: 10_000 },
    )
  }

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor={inputId} className="block font-medium">
            PLZ oder Ort
          </label>
          <input
            id={inputId}
            type="search"
            inputMode="search"
            autoComplete="postal-code"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="z. B. 47475 oder Moers"
            className="mt-1 w-full rounded-md border border-neutral-400 px-3 py-2"
          />
        </div>
        <button
          type="button"
          onClick={locate}
          className="rounded-md border border-brand-700 px-4 py-2 font-medium text-brand-800 hover:bg-brand-50"
        >
          Meinen Standort verwenden
        </button>
      </div>

      {/* Ergebnisse und Standort-Status werden Screenreadern angesagt */}
      <p aria-live="polite" className="mt-3 text-sm text-neutral-700">
        {visible.length === 1 ? '1 Filiale gefunden.' : `${visible.length} Filialen gefunden.`} {geoMessage}
      </p>

      <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((store) => (
          <li
            key={store.id}
            id={`filiale-${store.id}`} // Sprungziel, passt zur @id im JSON-LD
            className="flex scroll-mt-4 flex-col gap-3 rounded-xl border border-sand-200 bg-sand-50 p-5"
          >
            <div>
              <ItemHeading className="font-semibold">{store.name}</ItemHeading>
              {store.distance !== null && (
                <p className="text-sm text-brand-700">ca. {kmFormat.format(store.distance)} km entfernt</p>
              )}
            </div>
            <address className="not-italic text-neutral-800">
              {store.street}
              <br />
              {store.postalCode} {store.city}
              {store.phone && (
                <>
                  <br />
                  <a href={`tel:${store.phone.replace(/[^\d+]/g, '')}`} className="underline underline-offset-4">
                    {store.phone}
                  </a>
                </>
              )}
            </address>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-sm">
              {store.openingHours.map((line) => (
                <div key={line.days} className="contents">
                  <dt className="font-medium">{line.days}</dt>
                  <dd>{line.hours}</dd>
                </div>
              ))}
            </dl>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}`}
              className="mt-auto font-medium text-brand-700 underline underline-offset-4"
              target="_blank"
              rel="noopener noreferrer"
            >
              Route planen<span className="sr-only"> zu {store.name} (öffnet Google Maps in neuem Tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
