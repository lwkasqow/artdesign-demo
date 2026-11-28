import type { Graph, Thing, WithContext } from 'schema-dts'

/**
 * Strukturierte Daten als <script type="application/ld+json">.
 * `<` wird maskiert, damit Text aus dem CMS (z. B. „</script>“) kein HTML einschleusen kann.
 */
export function JsonLd({ data }: { data: WithContext<Thing> | Graph }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
