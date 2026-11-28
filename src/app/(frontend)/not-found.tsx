import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-3xl font-bold">Seite nicht gefunden</h1>
      <p className="mt-4 text-lg text-neutral-700">
        Diese Aktion gibt es nicht (mehr). Vielleicht finden Sie unter den aktuellen Aktionen etwas Passendes.
      </p>
      <p className="mt-8">
        <Link href="/" className="inline-block rounded-md bg-brand-700 px-5 py-3 font-semibold text-white hover:bg-brand-800">
          Zu den aktuellen Aktionen
        </Link>
      </p>
    </div>
  )
}
