# Unabhängige Prüfungen

Ich habe das fertige Repo zweimal blind prüfen lassen: am 04.12.2026 und nach den Fixes erneut am 05.12.2026, jeweils
von einem frischen KI-Agenten, der weder das Briefing noch den bisherigen Verlauf kannte. Beide Prüfungen fanden
Fehler, die vorher nicht aufgefallen waren. Die Belege für die Fixes stehen in [abnahme.md](abnahme.md).

**Wer was gemacht hat.** Die Prüfungen habe ich in Auftrag gegeben und ihre Befunde als Fix-Briefing an Claude Code
übergeben. Die Analyse unter „Warum es übersehen wurde“, die Fixes, die Tests und die Messungen stammen von Claude
Code. Wo „ich“ steht, geht es um meine Entscheidungen.

## Erste Prüfung (04.12.)

### 1. Datenleck: Angebote unveröffentlichter Aktionen

**Befund.** Die Collection „Angebote“ hatte die Zugriffsregel `read: anyone`. Über `/api/offers` (REST und GraphQL)
konnte jede:r Namen und Preise von Angeboten abrufen, deren Aktion noch im Entwurf ist. Ein Händler hätte so seine
Aktionspreise vorab veröffentlicht.

**Warum es übersehen wurde** (Analyse von Claude Code). Geprüft wurde das Frontend, nicht die API. Das Frontend fragt
Angebote nur für veröffentlichte Aktionen ab, dort fiel nichts auf. Die Aktionen selbst waren richtig geschützt, die
Angebote hängen aber nur über eine Beziehung an ihnen und hatten eine eigene, offene Regel. Einen anonymen Abruf der
API gab es in keiner Prüfung.

**Behoben:** `5b4bd4a`. Neue Regel: Besucher:innen sehen nur Angebote veröffentlichter Aktionen. Dazu ein
Integrationstest und E2E-Tests für REST, Abruf per ID und GraphQL. Die Live-Vorschau zeigt Angebote einer Aktion im
Entwurf weiterhin, das prüft ebenfalls ein E2E-Test.

### 2. Veraltete Aktionsseite

**Befund.** Die Aktionsseite kam per ISR aus dem Cache. Am 04.12. zeigte sie einen Countdown-Stand vom 01.12. Der
erste Besucher nach einer Pause bekommt bei ISR die alte Fassung (stale-while-revalidate). Eine gerade beendete Aktion
wäre so noch als laufend erschienen, mit Preisen im JSON-LD und ohne `noindex`. Die README versprach „spätestens nach
einer Minute“.

**Warum es übersehen wurde** (Analyse von Claude Code). Getestet war, dass eine Änderung im CMS den Cache sofort
leert. Das stimmte. Den zweiten Weg, das zeitgesteuerte Neu-Rendern nach einer Pause, hat niemand getestet; er war aus
der Dokumentation abgeleitet und falsch verstanden: `revalidate = 60` heißt „frühestens nach 60 Sekunden im
Hintergrund neu rendern“, nicht „spätestens nach 60 Sekunden aktuell“.

**Meine Entscheidung.** Den Seiten-Cache hatte ich am 28.11. auf Vorschlag von Claude Code übernommen. Jetzt habe ich
ihn zurückgenommen: Die Aktionsseite wird pro Aufruf gerendert. Den Weg und die Messung (rund 0,13 s langsamer) hat
Claude Code geliefert; Status und Preise beim ersten Abruf sind mir wichtiger als diese Zeit.

**Behoben:** `f4fb7c5`. Begründung, Alternativen und Messung stehen in
[abnahme.md](abnahme.md#entscheidung-aktionsseite-ohne-seiten-cache), dazu ein E2E-Test mit einer Aktion, die während
des Tests endet.

### 3. Tests

**Befund.** Die Tests waren Reste aus der Payload-Vorlage. Der Admin-Test suchte die Überschrift „Users“, die
Collection heißt „Benutzer:innen“. `playwright.config.ts` startete `pnpm dev`, das Projekt nutzt npm. Für die
Kernlogik gab es keinen einzigen Unit-Test.

**Warum es übersehen wurde** (Analyse von Claude Code). Bekannt war es: Die README nannte die Tests unter „Grenzen“.
Geprüft wurde stattdessen von Hand (Typprüfung, Linter, `curl`, Lighthouse, Probeläufe). Das findet Fehler im Moment
der Prüfung, schützt aber nicht davor, dass etwas später kaputtgeht, und es prüft nur, woran man denkt.

**Behoben:** `6ac3c40` (Unit-Tests), `2b42e10` (E2E-Tests), `5b4bd4a` (Integrationstest), `158a513` (CI für Lint,
Typprüfung, Unit- und Integrationstests).

### Kleinere Befunde

| Befund | Behoben in |
|---|---|
| Die Vorschau-Route prüfte das Weiterleitungsziel mit `startsWith('/') && !startsWith('//')`. `/\evil.com` kam durch, Browser lesen `\` wie `/`. | `b312a30`, unvollständig, siehe zweite Prüfung |
| Ein Kommentar versprach eine Datenbankabfrage für Seite und Angebotsraster. Weil die Aufrufe `(id)` und `(id, null)` lauteten, waren es zwei. | `ea28bd1` |
| Migrierte Ratgeber-Artikel trugen als `dateModified` das Datum der Migration statt der letzten Änderung in WordPress. | `bda009f` |

## Zweite Prüfung (05.12.)

### 1. Weiterleitung weiter umgehbar

**Befund.** Der erste Fix (`b312a30`) löste das Ziel mit dem URL-Parser auf und verglich nur die Herkunft. Der Parser
löst aber `.` und `..` auf: Aus `/.//evil.com`, `/..//evil.com`, `/a/..//evil.com`, `./\evil.com` und
`http://intern.invalid//evil.com` wurde der Pfad `//evil.com` auf der eigenen Herkunft. Den gab die Vorschau-Route
per `redirect()` aus, und der Browser liest ihn als fremde Domain. „Vorschau beenden“ hatte außerdem noch die alte
Prüfung mit `startsWith`.

**Warum es übersehen wurde** (Analyse von Claude Code). Die Tests zum ersten Fix prüften genau die gemeldeten Muster
(`//`, `/\`, Tab, absolute URL), nicht, was nach dem Auflösen herauskommt. Der Fix war eine Liste verbotener Formen,
und jede neue Form ging durch. Die zweite Stelle mit eigener Prüfung wurde nicht gesucht.

**Behoben:** `d428403`. Weiterleitungen gehen nur noch auf bekannte Seiten der Website (Liste erlaubter Pfade statt
Ausschluss), „Vorschau beenden“ nutzt dieselbe Prüfung. 30 Unit-Fälle, darunter alle Umgehungen oben, kodierte
Schrägstriche und Tab/Zeilenumbruch; im E2E-Test bekommen 7 fremde Ziele 400.

### 2. Countdown bei kommenden Aktionen

**Befund.** Bei Aktionen, die noch nicht begonnen haben, zählte der Countdown bis zum Ende statt bis zum Start. Ein
offener Tab blieb beim Ablauf bei 00:00:00 stehen, statt auf „beendet“ zu wechseln.

**Warum es übersehen wurde** (Analyse von Claude Code). Der Block wurde nur mit der laufenden Demo-Aktion gebaut und
angesehen. Den Status rechnete der Server einmal pro Aufruf aus, die Komponente im Browser kannte nur ein Zieldatum.
Die Lehre aus der ersten Prüfung, zeitabhängiges Verhalten über die Zeit zu testen, galt der Seite, nicht dem Block.

**Behoben:** `7f2d159` (Zustand bis Start, bis Ende, beendet, bei jedem Tick neu berechnet; 6 Unit-Tests) und
`fc09556` (E2E: kommende Aktion zählt bis zum Start, ein offener Tab wechselt beim Ende auf „Diese Aktion ist
beendet.“).

### Kleinere Befunde

| Befund | Behoben in |
|---|---|
| Der noindex-Check im E2E-Test hatte keine Aussage, solange nicht sicher war, dass der Testserver indexierbar läuft: Ohne `SITE_INDEXABLE` steht auf jeder Seite `noindex`. | `fc09556`: Testserver mit `SITE_INDEXABLE=true`, laufend genau „index, follow“, beendet „noindex, follow“ |
| Kein Produktions-Build in der CI. | `f9ba2fd` |
| Doku nicht eindeutig datiert: seit wann es Tests gibt, uneinheitliche Lighthouse-Angaben, „ich“ auch für Analysen von Claude Code, Datum 27.11. im Entscheidungslog. | Doku vom 06.12. (README, abnahme.md, diese Datei) |
| `engines.pnpm` und `pnpm`-Block in `package.json`, Vorlagen-Kommentar in `vitest.setup.ts`, ungenutzte `test.env`. | `93f762f` |

Bewusst nicht gebaut, sondern in der README unter „Grenzen“ als bekannte Lücken genannt: Backups, Monitoring,
Healthcheck, Entwurfsstatus für einzelne Angebote.

## Was ich daraus mitnehme

- **Anonym gegen die API testen,** nicht nur das Frontend ansehen. Jede Collection hat eigene Zugriffsregeln, und die
  API ist genauso öffentlich wie die Seite.
- **Zeitabhängiges Verhalten über die Zeit testen,** überall, wo es vorkommt: auf der Seite und in jedem Block, der
  mit der Uhr arbeitet.
- **Sicherheitsprüfungen als Liste des Erlaubten bauen,** nicht als Liste des Verbotenen. Der erste Fix der
  Weiterleitung hatte Tests für jedes gemeldete Muster und war trotzdem umgehbar.
- **Vorlagen-Code wie eigenen Code behandeln.** Was aus einem Template kommt, ist nicht automatisch richtig für das
  eigene Projekt.
- **Eine zweite, unabhängige Sicht einplanen, auch für die Fixes.** Wer gebaut hat, prüft vor allem das, woran er beim
  Bauen gedacht hat. Das gilt für mich genauso wie für Claude Code, das jede dieser Stellen geschrieben und für geprüft
  gehalten hatte.

## Bekannte Grenze

Bilder in der Mediathek sind weiterhin für alle lesbar (`/api/media`). Lädt die Redaktion für ein geplantes Angebot
vorab ein Bild hoch, sind dessen Dateiname und Alternativtext öffentlich, Preise und Zuordnung zur Aktion aber nicht.
Für ein echtes Projekt käme dafür eine eigene Regel oder ein Ordner für unveröffentlichte Bilder dazu.

## Nächster Schritt

Nach den Fixes der zweiten Prüfung steht eine weitere blinde Prüfung aus.
