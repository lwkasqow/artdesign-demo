import Link from 'next/link'

const nav = [
  { href: '/', label: 'Aktionen' },
  { href: '/ratgeber', label: 'Ratgeber' },
  { href: '/filialen', label: 'Filialen' },
]

export function SiteHeader() {
  return (
    <header className="border-b border-sand-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4">
        <Link href="/" className="flex flex-col leading-tight">
          <span className="text-lg font-bold text-brand-800">Wohnhaus Niederrhein</span>
          <span className="text-xs font-medium uppercase tracking-wide text-neutral-600">Demo-Projekt</span>
        </Link>
        <nav aria-label="Hauptnavigation">
          <ul className="flex gap-1">
            {nav.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="block rounded-md px-3 py-2 font-medium text-neutral-800 hover:bg-brand-50 hover:text-brand-800"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
