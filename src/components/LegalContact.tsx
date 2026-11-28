import type { Impressum } from '@/payload-types'

/** Name, Anschrift und Kontakt aus dem Global „impressum“, gemeinsam für Impressum und Datenschutz. */
export function LegalContact({ impressum }: { impressum: Impressum }) {
  return (
    <address className="not-italic">
      {impressum.name}
      <br />
      {impressum.street}
      <br />
      {impressum.postalCode} {impressum.city}
      <br />
      E-Mail: <a href={`mailto:${impressum.email}`}>{impressum.email}</a>
      {impressum.phone && (
        <>
          <br />
          Telefon: <a href={`tel:${impressum.phone.replace(/[^\d+]/g, '')}`}>{impressum.phone}</a>
        </>
      )}
    </address>
  )
}
