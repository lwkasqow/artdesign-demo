# Unabhängige Prüfung

Am 04.12.2026 habe ich das fertige Repo blind prüfen lassen: von einem frischen KI-Agenten, der weder das Briefing noch
den bisherigen Verlauf kannte. Er hat Fehler gefunden, die meine eigenen Prüfungen übersehen hatten. Behoben sind sie
am 05.12. in kleinen Commits; die Belege stehen in [abnahme.md](abnahme.md).

## Was meine eigenen Prüfungen nicht gefunden haben

### 1. Datenleck: Angebote unveröffentlichter Aktionen

**Befund.** Die Collection „Angebote“ hatte die Zugriffsregel `read: anyone`. Über `/api/offers` (REST und GraphQL)
konnte jede:r Namen und Preise von Angeboten abrufen, deren Aktion noch im Entwurf ist. Ein Händler hätte so seine
Aktionspreise vorab veröffentlicht.

**Warum ich es übersehen habe.** Ich habe das Frontend geprüft, nicht die API. Das Frontend fragt Angebote nur für
veröffentlichte Aktionen ab, dort fiel nichts auf. Die Aktionen selbst waren richtig geschützt, die Angebote hängen
aber nur über eine Beziehung an ihnen und hatten eine eigene, offene Regel. Einen anonymen Abruf der API habe ich nie
gemacht.

**Behoben:** `5b4bd4a`. Neue Regel: Besucher:innen sehen nur Angebote veröffentlichter Aktionen. Dazu ein
Integrationstest und E2E-Tests für REST, Abruf per ID und GraphQL. Die Live-Vorschau zeigt Angebote einer Aktion im
Entwurf weiterhin, das prüft ebenfalls ein E2E-Test.

### 2. Veraltete Aktionsseite

**Befund.** Die Aktionsseite kam per ISR aus dem Cache. Am 04.12. zeigte sie einen Countdown-Stand vom 01.12. Der
erste Besucher nach einer Pause bekommt bei ISR die alte Fassung (stale-while-revalidate). Eine gerade beendete Aktion
wäre so noch als laufend erschienen, mit Preisen im JSON-LD und ohne `noindex`. Die README versprach „spätestens nach
einer Minute“.

**Warum ich es übersehen habe.** Getestet habe ich, dass eine Änderung im CMS den Cache sofort leert. Das stimmte.
Den zweiten Weg, das zeitgesteuerte Neu-Rendern nach einer Pause, habe ich nicht getestet, sondern aus der
Dokumentation abgeleitet und falsch verstanden: `revalidate = 60` heißt „frühestens nach 60 Sekunden im Hintergrund
neu rendern“, nicht „spätestens nach 60 Sekunden aktuell“.

**Behoben:** `f4fb7c5`. Die Aktionsseite wird pro Aufruf gerendert. Begründung, Alternativen und Messung stehen in
[abnahme.md](abnahme.md#entscheidung-aktionsseite-ohne-seiten-cache), dazu ein E2E-Test mit einer Aktion, die während
des Tests endet.

### 3. Tests

**Befund.** Die Tests waren Reste aus der Payload-Vorlage. Der Admin-Test suchte die Überschrift „Users“, die
Collection heißt „Benutzer:innen“. `playwright.config.ts` startete `pnpm dev`, das Projekt nutzt npm. Für die
Kernlogik gab es keinen einzigen Unit-Test.

**Warum ich es übersehen habe.** Gesehen habe ich das, aber hingenommen: Die README nannte die Tests unter „Grenzen“.
Geprüft habe ich stattdessen von Hand (Typprüfung, Linter, `curl`, Lighthouse, Probeläufe). Das findet Fehler im
Moment der Prüfung, schützt aber nicht davor, dass etwas später kaputtgeht, und es prüft nur, woran man denkt.

**Behoben:** `6ac3c40` (42 Unit-Tests), `2b42e10` (27 E2E-Tests), `5b4bd4a` (Integrationstest),
`158a513` (CI für Lint, Typprüfung, Unit- und Integrationstests).

### Kleinere Befunde

| Befund | Behoben in |
|---|---|
| Die Vorschau-Route prüfte das Weiterleitungsziel mit `startsWith('/') && !startsWith('//')`. `/\evil.com` kam durch, Browser lesen `\` wie `/`. | `b312a30` |
| Ein Kommentar versprach eine Datenbankabfrage für Seite und Angebotsraster. Weil die Aufrufe `(id)` und `(id, null)` lauteten, waren es zwei. | `ea28bd1` |
| Migrierte Ratgeber-Artikel trugen als `dateModified` das Datum der Migration statt der letzten Änderung in WordPress. | `bda009f` |

## Was ich daraus mitnehme

- **Anonym gegen die API testen,** nicht nur das Frontend ansehen. Jede Collection hat eigene Zugriffsregeln, und die
  API ist genauso öffentlich wie die Seite.
- **Zeitabhängiges Verhalten über die Zeit testen.** Ein Test, der eine Aktion während des Laufs enden lässt, hätte
  das ISR-Problem sofort gezeigt.
- **Vorlagen-Code wie eigenen Code behandeln.** Was aus einem Template kommt, ist nicht automatisch richtig für das
  eigene Projekt.
- **Eine zweite, unabhängige Sicht einplanen.** Wer gebaut hat, prüft vor allem das, woran er beim Bauen gedacht hat.
  Das gilt für mich genauso wie für Claude Code, das jede dieser Stellen geschrieben und für geprüft gehalten hatte.

## Bekannte Grenze

Bilder in der Mediathek sind weiterhin für alle lesbar (`/api/media`). Lädt die Redaktion für ein geplantes Angebot
vorab ein Bild hoch, sind dessen Dateiname und Alternativtext öffentlich, Preise und Zuordnung zur Aktion aber nicht.
Für ein echtes Projekt käme dafür eine eigene Regel oder ein Ordner für unveröffentlichte Bilder dazu.

## Nächster Schritt

Eine erneute blinde Prüfung des Repos soll die Fixes unabhängig bestätigen.
