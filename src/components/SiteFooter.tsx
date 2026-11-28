import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-sand-200 bg-sand-50">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-neutral-700 sm:grid-cols-2">
        <div>
          <p className="font-semibold text-neutral-900">Wohnhaus Niederrhein (Demo)</p>
          <p className="mt-2 max-w-prose">
            Erfundener Möbelhändler für ein Demo-Projekt. Produkte, Preise und Adressen sind ausgedacht. Gebaut mit
            Next.js und Payload CMS.
          </p>
        </div>
        <nav aria-label="Fußzeile" className="sm:justify-self-end">
          <ul className="space-y-2">
            <li>
              <Link href="/" className="underline-offset-4 hover:underline">
                Aktuelle Aktionen
              </Link>
            </li>
            <li>
              <Link href="/filialen" className="underline-offset-4 hover:underline">
                Filialen und Öffnungszeiten
              </Link>
            </li>
            <li>
              <Link href="/impressum" className="underline-offset-4 hover:underline">
                Impressum
              </Link>
            </li>
            <li>
              <Link href="/datenschutz" className="underline-offset-4 hover:underline">
                Datenschutz
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
