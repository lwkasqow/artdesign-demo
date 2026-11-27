import type { Metadata } from 'next'
import React from 'react'
import './styles.css'

export const metadata: Metadata = {
  title: 'Wohnhaus Niederrhein (Demo)',
  description: 'Aktionsseiten für einen erfundenen Möbelhändler – Demo-Projekt mit Next.js und Payload CMS.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="bg-white text-neutral-900 antialiased">
        <main>{children}</main>
      </body>
    </html>
  )
}
