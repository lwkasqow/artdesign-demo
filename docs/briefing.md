# Briefing

Mit diesem Briefing hat das Projekt am 28.11.2026 begonnen. Es legt Ziel, Umfang, Abbruchkriterien und Zeitplan fest,
bevor die erste Zeile Code entstand. Übernommen aus der Datei `Demo-Projekt-artdesign.md`; weggelassen sind nur meine
Notizen zum Ablauf des Bewerbungsvideos und zur Gesprächsvorbereitung.

Was daraus geworden ist und womit jedes Kriterium belegt ist: [abnahme.md](abnahme.md).

## Ziel

Eine Arbeitsprobe, die genau den Stack und die Aufgaben aus der Stellenanzeige „Fullstack-Entwickler:in – Next.js,
TypeScript & PHP“ von art&design digital (Kamp-Lintfort) zeigt. Die Anzeige nennt vier Kernaufgaben, und das Projekt
deckt jede davon mit einem sichtbaren Ergebnis ab:

| Aufgabe laut Anzeige | Nachweis im Demo-Projekt |
|---|---|
| Websites und Webanwendungen mit Next.js, React, TypeScript und Tailwind | Aktionsseiten-Frontend mit App Router |
| Payload-CMS-Backends, damit Kund:innen Inhalte selbst pflegen | Redakteure bauen Aktionsseiten aus Blöcken selbst zusammen |
| Alte PHP-Seiten (WordPress, TYPO3) weiterführen und Schritt für Schritt migrieren | Importskript: WordPress-REST-API → Payload, inkl. Redirect-Liste |
| Deployment über Coolify auf eigenen Servern | Dockerfile und Deployment über Coolify auf einem eigenen VPS, live erreichbar |

Dazu kommt: Die Agentur hat ein eigenes SEO- und GEO-Team. Saubere technische SEO (Metadaten, strukturierte Daten,
Sitemap, Core Web Vitals) soll deshalb sichtbar sein.

## Thema

Aktionsseiten für einen erfundenen Möbelhändler, „Wohnhaus Niederrhein (Demo)“. Möbelhändler sind laut Anzeige
Kunden der Agentur. Die Marke ist erfunden und überall als Demo gekennzeichnet, kein echtes Möbelhaus, kein echtes Logo.

Beispiel-Inhalt: eine Aktion „Winter-Sale“ mit Zeitraum, Angebotsraster, Countdown, Filialfinder und FAQ.

## Stack

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- Payload CMS 3 (läuft direkt in Next.js), Datenbank Postgres
- Docker / docker-compose für lokal und Server
- Deployment: Coolify auf einem günstigen VPS, eigene Subdomain
- Git mit sauberen, kleinen Commits; öffentliches Repo auf GitHub

## Umfang (MVP, nicht mehr)

### 1. Payload-Datenmodell

- **Aktionen:** Titel, Slug, Zeitraum (Start/Ende), Hero (Bild, Headline, Unterzeile), Blöcke
- **Angebote:** Produktname, Bild, alter Preis, Aktionspreis, Kategorie, Verweis auf Aktion
- **Filialen:** Name, Adresse, Öffnungszeiten, Koordinaten
- **Blöcke** für die Aktionsseite: Hero, Angebotsraster, Countdown, Filialfinder, FAQ (genau diese fünf)
- Live-Vorschau bzw. Draft-Modus: Redakteur ändert etwas, die Seite aktualisiert sich

### 2. Frontend

- Startseite mit laufenden Aktionen, Aktionsseite `/aktion/[slug]`, Filialseite
- Abgelaufene Aktionen werden automatisch ausgeblendet oder als beendet markiert
- Mobil zuerst, barrierearm (Kontraste, Alt-Texte, Tastaturbedienung)

### 3. SEO / GEO

- `generateMetadata` pro Seite, Open-Graph-Bilder
- `sitemap.ts` und `robots.ts`
- JSON-LD: `Offer`/`Product` für Angebote, `LocalBusiness`/`FurnitureStore` für Filialen, `FAQPage` für den FAQ-Block
- Lighthouse mobil: Performance, Accessibility, Best Practices und SEO jeweils ≥ 95

### 4. WordPress-Migration

- Lokale WordPress-Instanz per Docker mit ein paar Beispielbeiträgen und -seiten
- Skript (TypeScript), das Beiträge über die WP-REST-API holt, Inhalte und Bilder in Payload anlegt und eine
  Redirect-Liste alt → neu erzeugt
- Redirects in Next.js aktiv (301)

### 5. Deployment und Doku

- Live-URL über Coolify
- README: Architektur-Skizze, lokales Setup in wenigen Befehlen, Entscheidungen und warum, ehrlicher Abschnitt
  „So habe ich mit Claude Code gearbeitet“

## Bewusst nicht im Umfang

Login für Endkunden, Warenkorb/Shop, Zahlungen, Mehrsprachigkeit, TYPO3, eigenes Design-System. Wer das anfängt, wird
bis zum 14.12. nicht fertig.

## „Gut genug“: Abbruchkriterien

Das Projekt ist fertig, wenn alle Punkte erfüllt sind. Danach wird nichts mehr optimiert:

1. Eine Aktion lässt sich komplett im Payload-Admin anlegen und erscheint live.
2. Alle fünf Blöcke funktionieren und sehen auf dem Handy ordentlich aus.
3. Lighthouse mobil ≥ 95 in allen vier Kategorien auf der Aktionsseite.
4. Das Migrationsskript importiert mindestens 5 WP-Beiträge inkl. Bilder und Redirects.
5. Live-URL erreichbar, README vollständig, Repo öffentlich.

## Zeitplan

Die Bewerbungsphase endet am 14.12.2026.

| Zeitraum | Inhalt |
|---|---|
| 28.11.–30.11. | Setup (Next.js + Payload + Postgres in Docker), Datenmodell, Seed-Daten |
| 01.12.–03.12. | Frontend und die fünf Blöcke |
| 04.12. | SEO/GEO (Metadaten, JSON-LD, Sitemap), Lighthouse-Runde |
| 05.12.–06.12. | WordPress-Migration und Redirects |
| 07.12. | Deployment über Coolify, README |
| 08.12. | Demo-Video aufnehmen (2–3 Minuten) |
| 09.12.–10.12. | Bewerbung vor Ort abgeben |
| 11.12.–13.12. | Puffer |

Hängt der Plan am 03.12. mehr als einen Tag hinterher, fällt zuerst die Migration auf „3 Beiträge ohne Bilder“ zurück,
nicht das Deployment.

Tatsächlich war der Umfang am 28.11. fertig und live. Am 04.12. folgte eine unabhängige Prüfung, deren Befunde am
05.12. behoben wurden. Eine zweite Prüfung am 05.12. prüfte diese Fixes; ihre Befunde sind seit dem 06.12. behoben
([pruefung.md](pruefung.md)).
