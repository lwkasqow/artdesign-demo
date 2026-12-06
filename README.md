# Wohnhaus Niederrhein (Demo)

[![CI](https://github.com/lwkasqow/artdesign-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/lwkasqow/artdesign-demo/actions/workflows/ci.yml)

Aktionsseiten für einen **erfundenen Möbelhändler**, gebaut mit Next.js, TypeScript, Tailwind und Payload CMS,
deployt über Coolify auf einem eigenen Server. Dazu eine Migration von Beiträgen aus WordPress mit 301-Weiterleitungen.

**Live:** https://wohnhaus-demo.lukas-klenner.de

> Firma, Filialen, Produkte und Preise sind ausgedacht. Die Seite ist deshalb auf `noindex` gestellt und erscheint
> nicht in Suchmaschinen. Es gibt keinen Shop und nichts zu kaufen.

Entstanden als Arbeitsprobe für eine Bewerbung. Den gesamten Code hat Claude Code geschrieben, siehe
[So habe ich mit Claude Code gearbeitet](#so-habe-ich-mit-claude-code-gearbeitet). Ausgangspunkt war ein
[Briefing](docs/briefing.md); jedes Abnahmekriterium ist in [docs/abnahme.md](docs/abnahme.md) belegt, und was eine
unabhängige Prüfung gefunden hat, steht in [docs/pruefung.md](docs/pruefung.md).

## Inhalt

- [Was die Demo zeigt](#was-die-demo-zeigt)
- [Architektur](#architektur)
- [Lokal starten](#lokal-starten)
- [WordPress-Migration ausprobieren](#wordpress-migration-ausprobieren)
- [Deployment mit Coolify](#deployment-mit-coolify)
- [Entscheidungen und warum](#entscheidungen-und-warum)
- [Messwerte](#messwerte)
- [So habe ich mit Claude Code gearbeitet](#so-habe-ich-mit-claude-code-gearbeitet)
- [Grenzen und nächste Schritte](#grenzen-und-nächste-schritte)

## Was die Demo zeigt

| Aufgabe | Umsetzung |
|---|---|
| Websites mit Next.js, React, TypeScript, Tailwind | App Router, Server Components, TypeScript strict, Tailwind 4 |
| Inhalte selbst pflegen mit Payload CMS | Redakteur:innen bauen Aktionsseiten aus fünf Blöcken (Hero, Angebotsraster, Countdown, Filialfinder, FAQ), mit Entwürfen und Live-Vorschau |
| Alte WordPress-Seiten migrieren | Skript holt Beiträge über die WordPress-REST-API, übernimmt Texte, Bilder und interne Links nach Payload und erzeugt 301-Weiterleitungen für alle alten Adressen |
| Deployment über Coolify | Docker-Image, Postgres, Bilder-Volume, HTTPS, automatisches Deployment bei jedem Push |
| Technische SEO | Metadaten und Open-Graph-Bilder pro Seite, JSON-LD (Produkte mit Angeboten, Filialen, FAQ, Artikel, Brotkrumen), Sitemap, robots.txt, Lighthouse mobil 98–100 (SEO 100 nur in der indexierbaren Messung, siehe [Messwerte](#messwerte)) |

**Seiten:** Startseite mit laufenden Aktionen, Aktionsseite `/aktion/[slug]`, Filialen, Ratgeber (aus WordPress
übernommen), Impressum und Datenschutz. Beendete Aktionen bleiben erreichbar, zeigen einen Hinweis und graue Preise,
fliegen aus der Sitemap und bekommen `noindex`. Kommende Aktionen kündigen ihren Start an.

## Architektur

```mermaid
flowchart TB
  Nutzer(["Besucher:innen und Redaktion"]) --> Proxy["Traefik in Coolify<br/>HTTPS, Let's Encrypt"]
  subgraph App["Next.js 16 im Container"]
    Frontend["Frontend<br/>Server Components"] -- "Local API" --> Payload["Payload CMS 3<br/>Admin und API"]
  end
  Proxy --> Frontend
  Proxy --> Payload
  Payload --> DB[("PostgreSQL 18")]
  Payload --> Media[("Volume<br/>/app/media")]
  GitHub["Push auf GitHub"] -- "Webhook" --> Coolify["Coolify baut<br/>das Image"]
  Coolify -.-> App
  WordPress["WordPress<br/>lokal in Docker"] -- "REST-API" --> Migration["Migrations-<br/>skript"]
  Migration -.-> Payload
```

- **Ein Prozess für alles:** Payload läuft innerhalb von Next.js. Das Frontend fragt Daten über die Local API ab,
  also direkt aus der Datenbank ohne HTTP-Umweg (`src/data/queries.ts`).
- **Server Components zuerst:** Nur drei Teile laufen im Browser: der tickende Countdown, die Filialsuche
  (Standort, Filter) und der Listener für die Live-Vorschau. Alles andere kommt als fertiges HTML.
- **Jede Seite pro Aufruf gerendert:** Kein Seiten-Cache. So stimmen auch zeitabhängige Angaben wie „läuft“,
  „beendet“ und `noindex` schon beim ersten Aufruf, siehe [Entscheidungen](#entscheidungen-und-warum).

### Projektstruktur

```text
src/
├── app/
│   ├── (frontend)/        Seiten der Website (App Router)
│   └── (payload)/         Admin-Oberfläche und API von Payload
├── blocks/                Die fünf Blöcke: Konfiguration fürs CMS + React-Komponente
├── collections/           Aktionen, Angebote, Filialen, Ratgeber, Bilder, Benutzer
├── globals/               Impressum (Anbieterangaben)
├── hooks/                 „Zuletzt geändert“ von Ratgeber-Beiträgen
├── data/queries.ts        Alle Datenbankabfragen des Frontends
├── utilities/             SEO, JSON-LD, Datumsformate, Aktionsstatus
├── migration/             WordPress → Payload, inkl. redirects.json
├── migrations/            Datenbank-Migrationen für die Produktion
└── seed/                  Demo-Inhalte, Bilder werden per Code erzeugt
wordpress/                 Beispiel-WordPress als Quelle der Migration (Docker)
deploy/                    Export der Inhalte für den Server
```

## Lokal starten

Voraussetzungen: Node.js 22, 24 oder 26 und Docker.

```bash
git clone https://github.com/lwkasqow/artdesign-demo.git
cd artdesign-demo
cp .env.example .env        # danach PAYLOAD_SECRET auf einen langen Zufallswert setzen
docker compose up -d postgres
npm ci
npm run dev
```

1. http://localhost:3000/admin öffnen und das erste Konto anlegen.
2. Demo-Inhalte anlegen: `npm run seed` (2 Aktionen, 10 Angebote, 3 Filialen, Bilder).
3. http://localhost:3000 zeigt die laufende Aktion „Winter-Sale“, `/aktion/herbst-wochen` eine beendete.

Lokal passt Payload das Datenbankschema automatisch an die Collections an. In Produktion laufen stattdessen
Migrationen, siehe [Entscheidungen](#entscheidungen-und-warum).

Das Produktions-Image lässt sich lokal genauso bauen und starten wie auf dem Server:
`docker compose --profile prod up --build` (nutzt eine eigene Datenbank `artdesign_prod`).

### Umgebungsvariablen

| Variable | Wofür |
|---|---|
| `DATABASE_URL` | Verbindung zu Postgres |
| `PAYLOAD_SECRET` | Signiert Logins im Admin, langer Zufallswert |
| `SERVER_URL` | Öffentliche Adresse für Canonical-URLs, Sitemap, Open Graph und Live-Vorschau. Wird zur Laufzeit gelesen |
| `SITE_INDEXABLE` | `false` = `noindex` (Standard). Nur für Messungen auf `true` |
| `WORDPRESS_URL` | Nur für die Migration: Adresse der alten WordPress-Seite |

### Skripte

| Befehl | Was er tut |
|---|---|
| `npm run dev` | Entwicklungsserver |
| `npm run seed` | Demo-Aktionen, Angebote und Filialen neu anlegen (in Produktion gesperrt) |
| `npm run wp:seed` | Beispiel-WordPress starten und mit Beiträgen, Seiten und Bildern füllen |
| `npm run migrate:wordpress` | Beiträge aus WordPress nach Payload übernehmen und `redirects.json` schreiben |
| `npm run content:export` | Inhalte und Bilder für den Server exportieren |
| `npm run payload migrate:create <name>` | Neue Datenbank-Migration nach Schemaänderungen |
| `npm run lint` / `npm run typecheck` | ESLint und Typprüfung |
| `npm test` | Alle Tests: Unit, Integration und E2E (braucht Postgres, startet den Dev-Server selbst) |
| `npm run test:unit` | Unit-Tests (Vitest), ohne Datenbank |
| `npm run test:int` | Integrationstests gegen die Datenbank aus `DATABASE_URL` |
| `npm run test:e2e` | E2E-Tests (Playwright) gegen `npm run dev` mit `SITE_INDEXABLE=true`. Browser: Playwright-Chromium (`npx playwright install chromium`) oder ein installiertes Google Chrome |

**CI:** Bei jedem Push und Pull Request laufen Lint, Typprüfung, Unit-Tests und der Produktions-Build sowie die
Integrationstests gegen eine frische Postgres-Datenbank ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

## WordPress-Migration ausprobieren

```bash
npm run wp:seed              # WordPress auf http://localhost:8080 mit 6 Beiträgen, 2 Seiten, 4 Kategorien
npm run migrate:wordpress    # übernimmt alles nach Payload
```

Was das Skript (`src/migration/`) macht:

1. Holt Beiträge, Seiten, Kategorien und Bilder über die REST-API, mit Seitenweise-Abruf.
2. Wandelt das HTML in Payloads Rich-Text-Format (Lexical) um. Bilder im Text werden als Uploads übernommen,
   samt Bildunterschrift. Fehlt ein Alternativtext, wird die Bildunterschrift genutzt und eine Warnung ausgegeben.
3. Schreibt interne Links auf die neuen Adressen um. Veröffentlichungs- und Änderungsdatum kommen aus WordPress,
   damit `dateModified` nicht das Datum der Migration zeigt.
4. Ist wiederholbar: Ein zweiter Lauf aktualisiert, statt Duplikate anzulegen (Abgleich über die WordPress-ID).
5. Schreibt `src/migration/redirects.json`. Next.js liest die Datei beim Start und leitet jede alte Adresse
   mit **301** in einem Schritt weiter, zum Beispiel `/2024/03/sofa-kaufen-ratgeber/` → `/ratgeber/sofa-kaufen-ratgeber`.

## Deployment mit Coolify

Server: VPS mit 4 Kernen und 8 GB RAM, Ubuntu 24.04, Coolify 4. In Coolify:

1. **Datenbank:** PostgreSQL 18, nur intern erreichbar.
2. **App:** aus dem GitHub-Repo über eine GitHub App, die nur auf dieses eine Repo zugreifen darf. Gebaut wird mit dem
   `Dockerfile` (mehrstufig, Next.js `output: 'standalone'`), Port 3000.
3. **Volume** `/app/media` für hochgeladene Bilder, damit sie Deployments überstehen.
4. **Umgebungsvariablen** wie oben, alle nur zur Laufzeit. Das Image enthält keine Geheimnisse.
5. **Domain** mit HTTPS über Let's Encrypt, HTTP leitet dauerhaft um.
6. **Automatisches Deployment:** Jeder Push auf `main` löst über den Webhook einen neuen Build aus.

Beim ersten Start legt Payload das Schema über die Migrationen in `src/migrations` an. Die Demo-Inhalte kommen per
Export auf den Server (Benutzerkonten und Impressum bleiben bewusst außen vor):

```bash
npm run content:export                                   # lokal: deploy/export/content.sql + Bilder
scp -r deploy/export root@<server>:/root/artdesign-export
# auf dem Server:
docker exec -i <postgres-container> psql -U postgres -d artdesign -v ON_ERROR_STOP=1 < /root/artdesign-export/content.sql
cp -r /root/artdesign-export/media/. <volume-pfad>/ && chown -R 1001:1001 <volume-pfad>
```

**Absicherung des Servers:** SSH nur mit Schlüssel, Coolify-Dashboard nur über HTTPS unter eigener Subdomain
(die Direkt-Ports von Coolify sind nach außen geschlossen), von außen erreichbar sind nur SSH, HTTP und HTTPS.
Sicherheitsupdates von Ubuntu laufen automatisch.

## Entscheidungen und warum

**Payloads Local API statt REST im Frontend.** Payload und Next.js laufen im selben Prozess. Die Local API spart den
HTTP-Umweg und liefert typisierte Ergebnisse. Weil sie Zugriffsregeln standardmäßig ignoriert, setzen alle
öffentlichen Abfragen `overrideAccess: false`. So sehen Besucher:innen nur veröffentlichte Inhalte.

**Jede Seite pro Aufruf gerendert, kein Seiten-Cache.** Die Aktionsseiten kamen zuerst aus dem Next.js-Cache
(Incremental Static Regeneration mit `revalidate = 60`). Eine unabhängige Prüfung hat gezeigt, dass das für
zeitabhängige Inhalte nicht reicht: Ist die Zeit abgelaufen, bekommt der erste Besucher noch die alte Fassung, erst
danach wird neu gerendert (stale-while-revalidate). Eine gerade beendete Aktion erschien so noch als laufend, samt
Preisen im JSON-LD und ohne `noindex`. Jetzt wird auch die Aktionsseite pro Aufruf gerendert. Das kostet kaum Zeit,
weil Payload und Postgres auf demselben Server laufen. Begründung, Alternativen und Messwerte stehen in
[docs/abnahme.md](docs/abnahme.md). Beim Build wird nichts vorgerendert, der Docker-Build braucht deshalb keine Datenbank.

**Domain zur Laufzeit statt beim Build.** `SERVER_URL` statt `NEXT_PUBLIC_…`: Das Image wird einmal gebaut. Die
echte Domain kennt erst der Server, und Canonical-URLs, Sitemap und Open Graph lesen sie zur Laufzeit.

**Migrationen in Produktion, „push“ nur lokal.** Lokal gleicht Payload das Schema automatisch an. In Produktion
wäre das riskant, dort laufen beim Start nur noch nicht ausgeführte Migrationen aus `src/migrations`.

**Inhalte übertragen statt auf dem Server erzeugen.** Das Produktions-Image enthält nur den fertigen Server, keine
Entwicklungswerkzeuge, und die WordPress-Quelle läuft nur lokal. Deshalb gehen die fertigen Daten per Export auf den
Server. Lokal wurde vorher geprüft, dass das per Migration angelegte Schema mit dem Entwicklungsschema übereinstimmt.

**Strukturierte Daten nach Seitentyp.**
- Jede Seite: `Organization` und `WebSite`.
- Aktionsseite: eine `ItemList` aus `Product` mit `Offer` (Aktionspreis plus Streichpreis als `StrikethroughPrice`,
  gültig bis Aktionsende), dazu `FAQPage` und `BreadcrumbList`. Beendete Aktionen liefern keine Angebote mehr aus,
  damit Google keine veralteten Preise zeigt.
- Filialen: `FurnitureStore` mit Adresse, Koordinaten und Öffnungszeiten.
- Ratgeber: `BlogPosting`.

Alles hängt über `@id` an derselben Organisation.

**`noindex` als Standard.** Die Filialen haben echte Städte, aber erfundene Adressen. Als `FurnitureStore`
ausgezeichnet könnten sie sonst in Google auftauchen. Für Messungen wird `SITE_INDEXABLE` kurz auf `true` gestellt,
wie bei einer Staging-Umgebung. Impressum und Datenschutz sind immer `noindex`.

**Weiterleitungen als Datei im Repo.** `redirects.json` wird vom Migrationsskript erzeugt und von `next.config.ts`
gelesen. Änderungen sind im Git-Diff prüfbar, und Next.js leitet weiter, bevor eine Seite gerendert wird. Next.js
entfernt den Schrägstrich am Ende normalerweise *vor* eigenen Weiterleitungen. Aus einer alten WordPress-Adresse
würden so zwei Sprünge (308, dann 301). Deshalb ist das abgeschaltet und als letzte eigene Regel nachgebaut.

**Anbieterangaben im CMS.** Name und Anschrift fürs Impressum stehen in einem Payload-Global und nicht im Code. So
landen keine persönlichen Daten im Repository.

**Bilder per Code statt Stockfotos.** Das Seed-Skript zeichnet einfache Illustrationen als SVG und wandelt sie mit
`sharp` in JPEGs um. Es gibt keine Lizenzfragen, und die Bilder passen zur erfundenen Marke.

**Server mit 8 GB RAM.** Gemessen: Der Next.js-Build bricht mit 2 GB Arbeitsspeicher ab und läuft mit 3 GB durch.
Coolify baut direkt auf dem Server, während Coolify, Postgres und die laufende App weiterlaufen. Ein Server mit
4 GB wäre zu knapp.

## Messwerte

Google PageSpeed Insights, mobil (Moto G Power, langsames 4G). Zusammengefasst: **98–100 in Performance,
Barrierefreiheit und Best Practices** auf allen gemessenen Seiten. **SEO 100 nur in den Messungen mit
`SITE_INDEXABLE=true`**; im Betrieb ist die Demo auf `noindex` gestellt, dann zeigt Lighthouse bei SEO 69.

Messung vom 28.11.2026:

| Seite | Performance | Barrierefreiheit | Best Practices | SEO | LCP |
|---|---|---|---|---|---|
| Aktionsseite | 99 | 100 | 100 | 100 | 1,9 s |
| Startseite | 100 | 100 | 100 | – | 1,5 s |
| Ratgeber | 100 | 100 | 100 | – | 1,2 s |
| Ratgeber-Artikel | 99 | 100 | 100 | – | 1,9 s |
| Filialen | 100 | 100 | 100 | 100 | 0,8 s |

„–“: nur mit `noindex` gemessen. Dort fehlt einzig der Punkt „Seite darf indexiert werden“.

Aktionsseite am 01.12.2026, ebenfalls mit `SITE_INDEXABLE=true`: mobil 98 / 100 / 100 / 100, Computer
100 / 100 / 100 / 100 (Performance, Barrierefreiheit, Best Practices, SEO). Nach der Umstellung auf Rendern pro
Aufruf (05.12.2026, mit `noindex`): mobil 99 / 100 / 100 / 69, LCP 2,0 s. Details und Bedingungen:
[docs/abnahme.md](docs/abnahme.md#lighthouse).

**Rich-Results-Test:** Die Aktionsseite liefert 18 gültige Elemente (Produkt-Snippets, Händlereinträge,
Navigationspfade, Karussell). Offen sind nur optionale Felder wie Marke, Versandkosten und Rückgaberegeln, die es für
einen erfundenen Händler nicht gibt. Der Ratgeber-Artikel ist als „Artikel“ ohne Hinweise gültig.

## So habe ich mit Claude Code gearbeitet

Das Projekt ist mit **Claude Code** (Anthropic) entstanden. Ausgangspunkt war ein Briefing mit festem Umfang,
Abbruchkriterien und Zeitplan. Claude Code hat den gesamten Code geschrieben, recherchiert, gemessen und den
Server eingerichtet. Die Entscheidungen lagen bei mir.

**Aufgabenteilung**
- *Ich:* Umfang und Prioritäten, Wahl von Server und Domain, alle Käufe und Konten, alle Passwörter und
  Zugangsdaten für Server, Konten und Produktion (die hat Claude Code weder gesehen noch eingetragen), Freigabe der
  größeren Schritte, Prüfen der Ergebnisse im Browser und im Admin.
- *Claude Code:* Code und Kommentare, Recherche in Dokumentationen und Preislisten, Messungen (Lighthouse,
  Speicherbedarf des Builds), Einrichtung von Server und Coolify per SSH und Browser. Jeder Befehl war dabei sichtbar.

**Arbeitsweise**
- Kleine Commits mit Begründung. Kommentare im Code erklären vor allem das *Warum*.
- Bis zum 04.12. wurde von Hand geprüft:
  - Produktions-Image ohne Datenbank bauen.
  - Typprüfung und Linter.
  - Weiterleitungen mit `curl` prüfen.
  - Lighthouse und Rich-Results-Test.
  - Den kompletten Ablauf aus Migration, Inhalts-Export und Import einmal lokal gegen eine leere Datenbank durchspielen.
- Seit dem 05.12., nach der ersten unabhängigen Prüfung, kommen automatische Tests dazu: Unit-, Integrations- und
  E2E-Tests. Die CI prüft bei jedem Push Lint, Typen, Unit- und Integrationstests, seit dem 06.12. auch den
  Produktions-Build. Vorher gab es nur die Tests aus der Payload-Vorlage.
- Messen statt raten:
  - Die Servergröße ergab sich aus einem Build-Test mit begrenztem Arbeitsspeicher.
  - Den Seiten-Cache der Aktionsseite gab es wegen gemessener Antwortzeiten. Nach der unabhängigen Prüfung ist er
    wieder weg; was das kostet (rund 0,13 s pro Aufruf), ist ebenfalls gemessen.
  - Eine vermutete Ursache (die Webschrift) wurde per Gegenprobe ausgeschlossen statt „sicherheitshalber“ entfernt.

**Wo Prüfen etwas gefunden hat**
- Ein Feld namens `id` in einer Payload-Gruppe bekam keine Datenbankspalte, weil Payload den Namen reserviert. Es heißt jetzt `postId`.
- Alte WordPress-Adressen liefen zuerst über zwei Weiterleitungen statt einer. Ursache war die eingebaute Schrägstrich-Regel von Next.js.

**Was die unabhängigen Prüfungen gefunden haben:** Am 04.12. habe ich das Repo von einem frischen Agenten ohne
Vorwissen blind prüfen lassen. Er fand ein Datenleck in der Angebots-API, die veraltete Aktionsseite aus dem Cache und
Tests, die nur Vorlagen-Reste waren. Die Prüfungen bis dahin hatten das übersehen. Eine zweite blinde Prüfung am 05.12.
fand, dass der Fix für die Vorschau-Weiterleitung unvollständig war, und einen Countdown, der bei kommenden Aktionen bis
zum Ende statt bis zum Start zählte. Was genau, warum und wie es behoben ist: [docs/pruefung.md](docs/pruefung.md).

**Was ich daraus mitnehme:** Mit einem KI-Assistenten geht vieles schneller. Er liegt aber auch mit voller
Überzeugung daneben. Deshalb gehört zu jeder Änderung ein Test, der zeigen kann, dass sie *nicht* funktioniert, und
vor der Abgabe eine Prüfung durch jemanden, der nicht mitgebaut hat.

## Grenzen und nächste Schritte

- **E-Mail:** Payload hat keinen Mail-Dienst angebunden. „Passwort vergessen“ verschickt deshalb keine Mail. Für
  ein echtes Projekt käme ein SMTP-Adapter dazu.
- **Backups:** Datenbank und Bilder-Volume werden noch nicht automatisch gesichert. Coolify kann Postgres-Backups
  in einen S3-Speicher schreiben.
- **Monitoring und Healthcheck:** Die App hat weder einen Healthcheck-Endpunkt noch eine Überwachung von außen. Fällt die
  App aus, merkt das erst, wer die Seite aufruft.
- **Kein Entwurfsstatus für einzelne Angebote:** Angebote sind sichtbar, sobald ihre Aktion veröffentlicht ist. Ein
  neues Angebot in einer laufenden Aktion ist also sofort öffentlich. Für ein echtes Projekt bekämen Angebote eigene
  Entwürfe.
- **Ein Server:** Bilder liegen auf einem lokalen Volume. Für mehrere Instanzen wäre ein S3-Speicher nötig.
- **E2E-Tests nur lokal:** Sie brauchen einen Server mit Datenbank und laufen deshalb nicht in der CI (der Build
  dort schon). Ein nächster Schritt wäre ein CI-Job, der Postgres startet, die App baut und startet und die E2E-Tests
  dagegen laufen lässt.
