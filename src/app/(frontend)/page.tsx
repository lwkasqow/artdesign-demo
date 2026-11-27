import Link from 'next/link'

// Platzhalter, bis am 01.12. die echte Startseite mit laufenden Aktionen kommt.
export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-neutral-600">Demo-Projekt</p>
      <h1 className="text-4xl font-bold">Wohnhaus Niederrhein (Demo)</h1>
      <p className="text-lg text-neutral-700">
        Erfundener Möbelhändler. Hier entstehen Aktionsseiten, die Redakteur:innen in Payload CMS aus Blöcken
        selbst zusammenbauen.
      </p>
      <Link
        className="w-fit rounded-md bg-neutral-900 px-5 py-3 font-medium text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        href="/admin"
      >
        Zum Payload-Admin
      </Link>
    </div>
  )
}
