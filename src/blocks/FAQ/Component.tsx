import type { FAQBlock as FAQBlockProps } from '@/payload-types'

/**
 * Natives <details>/<summary>: per Tastatur bedienbar, für Screenreader verständlich und
 * ohne eine Zeile JavaScript. Die Antworten stehen im HTML, Suchmaschinen sehen sie also auch.
 */
export function FAQBlock({ headline, items, id }: FAQBlockProps) {
  return (
    <section className="mx-auto max-w-3xl px-4" aria-labelledby={`faq-${id}`}>
      <h2 id={`faq-${id}`} className="text-2xl font-bold md:text-3xl">
        {headline || 'Häufige Fragen'}
      </h2>
      <div className="mt-6 divide-y divide-sand-200 rounded-xl border border-sand-200">
        {items.map((item) => (
          <details key={item.id ?? item.question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
              {item.question}
              <span aria-hidden="true" className="text-xl text-brand-700 transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="px-5 pb-5 text-neutral-700">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
