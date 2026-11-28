/**
 * Layout der Open-Graph-Bilder (1200 × 630), gerendert mit next/og (Satori).
 * Satori kann nur einen Teil von CSS: Flexbox, Inline-Styles, kein Tailwind.
 * Jedes Element mit mehreren Kindern braucht deshalb `display: flex`.
 */
export const ogSize = { width: 1200, height: 630 }

const colors = { sand: '#f3ece1', brand: '#183e3b', brandText: '#1f4e4a', sale: '#b42318', text: '#404040' }

type Props = {
  eyebrow: string
  title: string
  subtitle?: string
  footer?: string
  badge?: string
}

export function OgCard({ eyebrow, title, subtitle, footer, badge }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', background: colors.sand }}>
      <div style={{ display: 'flex', flex: 1, padding: '64px 72px', gap: 48, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 20 }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 2, color: colors.brandText }}>{eyebrow}</div>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, color: colors.brand }}>{title}</div>
          {subtitle && <div style={{ fontSize: 32, lineHeight: 1.3, color: colors.text }}>{subtitle}</div>}
        </div>
        {badge && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              width: 260,
              height: 260,
              borderRadius: 130,
              background: colors.sale,
              color: 'white',
              fontSize: 52,
              fontWeight: 700,
              lineHeight: 1.1,
              padding: 24,
            }}
          >
            {badge}
          </div>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '24px 72px',
          background: colors.brand,
          color: 'white',
          fontSize: 26,
        }}
      >
        <span>{footer ?? 'Aktionen und Filialen am Niederrhein'}</span>
        <span>Demo-Projekt</span>
      </div>
    </div>
  )
}
