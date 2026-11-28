import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LegalContact } from '@/components/LegalContact'
import { getImpressum } from '@/data/queries'

// Pro Request gerendert, immer der aktuelle Stand aus dem CMS (Begründung in layout.tsx)
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Datenschutz',
  alternates: { canonical: '/datenschutz' },
  robots: { index: false, follow: true },
}

/**
 * Bewusst kurz, weil die Website wenig Daten verarbeitet. Jeder Satz beschreibt, was der Code
 * und der Server tatsächlich tun. Wer Tracking, externe Schriften oder Karten einbaut,
 * muss diese Seite anpassen.
 */
export default async function DatenschutzPage() {
  const impressum = await getImpressum()
  if (!impressum) notFound()

  return (
    <article className="prose prose-neutral mx-auto max-w-3xl px-4 py-12 prose-headings:text-brand-900 prose-a:text-brand-700 prose-a:underline-offset-4">
      <h1>Datenschutzerklärung</h1>

      <h2>Verantwortlich</h2>
      <LegalContact impressum={impressum} />

      <h2>Das Wichtigste in Kürze</h2>
      <ul>
        <li>Keine Cookies für Besucherinnen und Besucher.</li>
        <li>Keine Analyse- oder Tracking-Werkzeuge und keine Werbung.</li>
        <li>
          Keine Inhalte von Drittanbietern: Schriften, Bilder und Skripte kommen vom eigenen Server.
        </li>
        <li>Keine Zugriffsprotokolle mit IP-Adressen.</li>
      </ul>

      <h2>Hosting und Auslieferung der Seiten</h2>
      <p>
        Die Website läuft auf einem gemieteten Server der Contabo GmbH (München) in einem
        Rechenzentrum in der EU. Damit eine Seite angezeigt werden kann, verarbeitet der Server
        kurzzeitig Ihre IP-Adresse und die aufgerufene Adresse. Diese Daten werden nur zum
        Ausliefern der Seite genutzt; die Website speichert sie nicht in Zugriffsprotokollen.
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, das berechtigte Interesse liegt im sicheren
        und zuverlässigen Betrieb der Website. Die Verbindung ist per TLS (HTTPS) verschlüsselt.
      </p>

      <h2>Cookies</h2>
      <p>
        Beim Besuch der Website werden keine Cookies gesetzt. Nur im Redaktionsbereich (/admin)
        setzt das Content-Management-System Cookies, die für die Anmeldung technisch erforderlich
        sind (§ 25 Abs. 2 Nr. 2 TDDDG). Sie betreffen ausschließlich Personen mit Zugang zum
        Redaktionsbereich.
      </p>

      <h2>Filialfinder: „Meinen Standort verwenden“</h2>
      <p>
        Nach einem Klick auf „Meinen Standort verwenden“ fragt Ihr Browser, ob er Ihren Standort
        freigeben darf. Stimmen Sie zu, werden die Filialen nach Entfernung sortiert. Die Berechnung
        findet nur in Ihrem Browser statt, Ihr Standort wird weder an den Server übertragen noch
        gespeichert. Rechtsgrundlage ist Ihre Einwilligung über die Abfrage des Browsers (Art. 6
        Abs. 1 lit. a DSGVO).
      </p>

      <h2>Links zu Google Maps</h2>
      <p>
        Der Link „Route planen“ öffnet Google Maps in einem neuen Tab. Erst mit diesem Klick werden
        Daten an Google übertragen; ab dann gilt die Datenschutzerklärung von Google.
      </p>

      <h2>Ihre Rechte</h2>
      <p>
        Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art.
        17), Einschränkung der Verarbeitung (Art. 18) und Widerspruch (Art. 21). Schreiben Sie dafür
        an die oben genannte E-Mail-Adresse. Außerdem können Sie sich bei einer
        Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO).
      </p>

      <p className="text-sm text-neutral-700">Stand: November 2026</p>
    </article>
  )
}
