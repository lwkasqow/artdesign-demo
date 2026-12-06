# Abnahme

Jedes Kriterium aus dem [Briefing](briefing.md) und aus den unabhängigen Prüfungen vom 04.12. und 05.12.2026, jeweils
mit Beleg. Stand: 06.12.2026, Commit `93f762f` und Nachfolger. Live-Adresse: https://wohnhaus-demo.lukas-klenner.de

## Abbruchkriterien aus dem Briefing

| # | Kriterium | Erfüllt | Beleg |
|---|---|---|---|
| 1 | Eine Aktion lässt sich komplett im Payload-Admin anlegen und erscheint live | ja | E2E-Tests legen Aktionen an und prüfen die Seite (`tests/e2e/campaign.e2e.spec.ts`), der Admin-Test öffnet das Formular für eine neue Aktion. Den kompletten Klickweg im Admin zeigt das Bewerbungsvideo. |
| 2 | Alle fünf Blöcke funktionieren und sehen auf dem Handy ordentlich aus | ja | Sichtprüfung am 05.12. bei 375 px Breite: Countdown, zwei Angebotsraster, Filialfinder mit Suchfeld und FAQ mit 5 Fragen, kein seitliches Scrollen. Barrierefreiheit 100 in Lighthouse (unten). |
| 3 | Lighthouse mobil ≥ 95 in allen vier Kategorien auf der Aktionsseite | ja | Siehe [Lighthouse](#lighthouse). Performance 99, Barrierefreiheit 100, Best Practices 100; SEO 100 in der indexierbaren Messung. |
| 4 | Migrationsskript importiert mindestens 5 WP-Beiträge inkl. Bilder und Redirects | ja | Lauf vom 05.12.: „6 Beiträge, 2 Seiten, 5 Kategorien in WordPress gefunden … 0 Beiträge angelegt, 6 aktualisiert, 9 Bilder, 12 Redirects“ (zweiter Lauf, deshalb „aktualisiert“). Weiterleitungen siehe [unten](#weiterleitungen). |
| 5 | Live-URL erreichbar, README vollständig, Repo öffentlich | ja | Alle Seiten antworten mit 200; Repo öffentlich seit 30.11.2026; README mit Architektur, Setup, Entscheidungen und Arbeitsweise. |

## Befunde der ersten unabhängigen Prüfung (04.12.)

Was die Prüfungen gefunden haben und warum es vorher übersehen wurde: [pruefung.md](pruefung.md).

| Befund | Behoben in | Beleg |
|---|---|---|
| Angebote unveröffentlichter Aktionen über `/api/offers` lesbar | `5b4bd4a` | Integrationstest (3 Fälle, schlägt mit der alten Regel in 2 Fällen fehl), E2E-Tests für REST-Liste, Abruf per ID (404) und GraphQL; Live-Vorschau per E2E geprüft. Live am 05.12.: anonym 10 Angebote, alle aus veröffentlichten Aktionen. |
| Aktionsseite aus dem Cache veraltet (ISR) | `f4fb7c5` | Siehe [Entscheidung](#entscheidung-aktionsseite-ohne-seiten-cache). |
| Tests waren Vorlagen-Reste | `6ac3c40`, `2b42e10`, `5b4bd4a` | `npm test` läuft lokal grün, siehe [Tests](#tests). |
| Keine CI | `158a513` | [CI-Lauf auf `main`](https://github.com/lwkasqow/artdesign-demo/actions/runs/47530097715) grün, Badge in der README. |
| Vorschau-Route ließ `/\evil.com` als Ziel durch | `b312a30`, vollständig erst `d428403` | Der erste Fix war unvollständig, die zweite Prüfung fand Umgehungen über `.`- und `..`-Segmente (nächster Abschnitt). |
| `cache()`-Kommentar falsch, zwei Abfragen statt einer | `ea28bd1` | Alle Aufrufe mit `(id, null)`, Parameter ohne Standardwert. |
| `dateModified` migrierter Artikel = Migrationsdatum | `bda009f` | Lokal nach dem Migrationslauf: `modified_at` 2025-02-10 13:20 UTC für den Sofa-Ratgeber (aus WordPress), `updated_at` = Zeitpunkt der Migration. Unit-Tests für Hook und Rückfall. Auf dem Server am 05.12. einmalig per SQL nachgetragen (die sechs WordPress-Werte); live zeigt der Sofa-Ratgeber `"dateModified":"2025-02-10T13:20:00.000Z"`, die Sitemap dieselben Daten. |

## Befunde der zweiten unabhängigen Prüfung (05.12.)

| Befund | Behoben in | Beleg |
|---|---|---|
| Weiterleitung weiter umgehbar: `/.//evil.com`, `/..//evil.com`, `/a/..//evil.com`, `./\evil.com` und `http://intern.invalid//evil.com` wurden zum Pfad `//evil.com`; „Vorschau beenden“ prüfte noch mit `startsWith` | `d428403` | Weiterleitungen nur noch auf bekannte Seiten, „Vorschau beenden“ mit derselben Prüfung. 30 Unit-Fälle (alle genannten Umgehungen, kodierte Schrägstriche, Tab, Zeilenumbruch, Wagenrücklauf); gültige Pfade wie `/aktion/winter-sale?x=1#a` bleiben erhalten. E2E: 7 fremde Ziele bekommen 400. Gegenprobe: Die alte Prüfung gibt für alle fünf Umgehungen `//evil.com` zurück. |
| Countdown zählte bei kommenden Aktionen bis zum Ende; offener Tab wechselte beim Ablauf nicht auf „beendet“ | `7f2d159`, `fc09556` | 6 Unit-Tests für `countdownState`. E2E: kommende Aktion zeigt „Die Aktion beginnt in“ und „Beginnt am“; eine Aktion, die während des Tests endet, wechselt im offenen Tab ohne neuen Abruf auf „Diese Aktion ist beendet.“ |
| noindex-Check im E2E ohne Aussage, solange die ganze Seite `noindex` sein kann | `fc09556` | Testserver mit `SITE_INDEXABLE=true`. Laufende Aktion: genau `index, follow`, beendete: `noindex, follow`. |
| Kein Produktions-Build in der CI | `f9ba2fd` | `npm run build` in der CI. Braucht keine Datenbank, lokal mit nicht erreichbarer `DATABASE_URL` nachgestellt (Build fehlerfrei, alle Seiten `ƒ` außer statischen Bildern und 404). |
| Doku nicht eindeutig datiert | Doku vom 06.12. | README „Arbeitsweise“ trennt Prüfungen bis 04.12. von Tests seit 05.12.; Lighthouse überall gleich zusammengefasst, Messung vom 01.12. aufgenommen; [pruefung.md](pruefung.md) trennt meine Entscheidungen von der Analyse durch Claude Code; Entscheidungslog unten mit 28.11. statt 27.11. (der Wert kam aus einem UTC-Zeitstempel, lokal war es kurz nach Mitternacht). |
| pnpm-Reste, Vorlagen-Kommentar, ungenutzte `test.env` | `93f762f` | Entfernt; `npm ci`, Lint, Typprüfung und alle Tests danach grün. |

Bewusst nicht gebaut: Backups, Monitoring, Healthcheck, Entwurfsstatus für einzelne Angebote. Die README nennt sie
unter „Grenzen“ als bekannte Lücken.

## Entscheidung: Aktionsseite ohne Seiten-Cache

**Problem.** Die Aktionsseite kam per ISR aus dem Cache (`revalidate = 60`). ISR arbeitet mit stale-while-revalidate:
Ist die Zeit abgelaufen, bekommt der erste Besucher noch die alte Fassung, erst danach wird neu gerendert. Am 04.12.
lieferte `/aktion/winter-sale` so einen Countdown-Stand vom 01.12. Für zeitabhängige Inhalte heißt das: Eine gerade
beendete Aktion erscheint dem ersten Besucher als laufend, mit Preisen im JSON-LD und ohne `noindex`. Die README
versprach „spätestens nach einer Minute“, das stimmte nicht.

**Geprüfte Wege**

| Weg | Was er löst | Warum nicht |
|---|---|---|
| Countdown nur im Browser berechnen | die Zahl im Countdown | Status-Hinweis, `noindex` und JSON-LD stehen im HTML, das Suchmaschinen lesen. Die blieben veraltet. |
| Zeitgesteuerte Revalidierung zu Start und Ende jeder Aktion | alles, wenn der Zeitplan hält | Braucht einen Job-Scheduler im Next.js-Prozess (Payload Jobs). Nach einem Neustart oder Deployment startet Payload erst mit dem ersten Request; ein verpasster Termin bedeutet wieder eine veraltete Seite. Mehr Code für ein Problem, das sich einfacher lösen lässt. |
| **Pro Aufruf rendern** (gewählt) | alles, immer | Kostet Antwortzeit, siehe Messung. |

**Messung** (05.12.2026, von außen über das Internet, je 20 Abrufe, Median der Zeit bis zum ersten Byte; darin
stecken etwa 0,09 s Verbindungsaufbau):

| Seite | aus dem Cache (05.12., vor der Umstellung) | pro Aufruf gerendert (05.12., danach) |
|---|---|---|
| Aktionsseite | 0,12–0,15 s | 0,26 s |
| Startseite (schon vorher pro Aufruf) | – | 0,19 s |

Die Aktionsseite braucht auf dem Server also rund 0,13 s mehr. In Lighthouse mobil bleibt die Performance bei 99,
der LCP bei 2,0 s (vorher 1,9 s). Für eine Demo mit wenigen Besuchern ist das der bessere Tausch: lieber 0,13 s
langsamer als eine falsche Angabe zu Preisen und Status.

**Nachweis, dass eine beendete Aktion beim ersten Abruf als beendet ausgeliefert wird**

1. `next build` meldet die Route als dynamisch (`ƒ /aktion/[slug]`, vorher `●` mit ISR). Next.js speichert die Seite
   nicht mehr, jeder Abruf rendert mit der aktuellen Uhrzeit.
2. Live antwortet die Seite mit `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` und ohne
   `X-Nextjs-Cache`-Header.
3. E2E-Test „Aktion, die gerade endet, ist schon beim ersten Abruf danach beendet“: Eine Aktion endet 20 Sekunden nach
   ihrem Anlegen. Der Abruf davor zeigt sie als laufend mit `Offer` im JSON-LD. Der erste Abruf nach dem Ende zeigt
   den Hinweis „Diese Aktion ist beendet.“, `noindex` und kein `Offer`.
4. Live am 05.12. für die beendete Aktion `/aktion/herbst-wochen`: Hinweis vorhanden, kein `Offer` im JSON-LD,
   `robots: noindex, nofollow` (die ganze Demo ist auf `noindex` gestellt; mit `SITE_INDEXABLE=true` gilt für beendete
   Aktionen `noindex, follow`, geprüft per Unit-Test `campaignRobots`).

Falls die Last später steigt: Datenbankabfragen cachen (Next.js-Datencache mit Tags, geleert bei Änderungen im CMS)
und den Status weiter pro Aufruf berechnen.

## Lighthouse

Google PageSpeed Insights, mobil: emuliertes Moto G Power, langsame 4G-Drosselung, erster Seitenaufbau.

| Datum | Seite | Performance | Barrierefreiheit | Best Practices | SEO | Bedingung |
|---|---|---|---|---|---|---|
| 28.11.2026 | Aktionsseite (mit ISR) | 99 | 100 | 100 | 100 | `SITE_INDEXABLE=true` für die Messung |
| 01.12.2026 | Aktionsseite (mit ISR) | 98 | 100 | 100 | 100 | `SITE_INDEXABLE=true`; Ansicht „Computer“: 100 / 100 / 100 / 100 |
| 05.12.2026 | Aktionsseite (pro Aufruf gerendert) | 99 | 100 | 100 | 69 | wie im Normalbetrieb mit `noindex`, [Bericht](https://pagespeed.web.dev/analysis/https-wohnhaus-demo-lukas-klenner-de-aktion-winter-sale/q2sv7cnfvl0bn1zyjneh1c?form_factor=mobile) |

SEO 69 bedeutet: Lighthouse zieht den Punkt „Seite ist von Indexierung ausgeschlossen“ ab. Das ist gewollt, Firma und
Filialen sind erfunden. Alle übrigen SEO-Prüfungen sind bestanden; mit `SITE_INDEXABLE=true` ergab das 100.

Zusammengefasst, wie in der README: mobil 98–100 in Performance, Barrierefreiheit und Best Practices; SEO 100 nur in
den indexierbaren Messungen, im Betrieb (`noindex`) 69. Die erste unabhängige Prüfung kam mit eigener Messung auf
dieselbe Spanne.

Werte vom 05.12.: FCP 0,9 s, LCP 2,0 s, Total Blocking Time 40 ms, CLS 0, Speed Index 3,1 s (Lighthouse 13.6.0).

## Weiterleitungen

Alle 12 Einträge aus `src/migration/redirects.json` live am 05.12. geprüft: jeweils `301` und das Ziel antwortet mit
`200`. Beispiel:

```text
$ curl -sI https://wohnhaus-demo.lukas-klenner.de/2024/03/sofa-kaufen-ratgeber/
HTTP/1.1 301 Moved Permanently
Location: /ratgeber/sofa-kaufen-ratgeber
```

Dieselbe Prüfung als E2E-Test für jeden Eintrag, dazu die alte Adresse ohne Schrägstrich am Ende
(`tests/e2e/redirects.e2e.spec.ts`).

## Tests

Lokaler Lauf am 06.12.2026 (Postgres in Docker, Playwright startet den Dev-Server selbst mit
`SITE_INDEXABLE=true`):

| Teil | Befehl | Ergebnis |
|---|---|---|
| Unit (Vitest) | `npm run test:unit` | 9 Dateien, 70 Tests bestanden |
| Integration (Vitest + Payload + Postgres) | `npm run test:int` | 1 Datei, 3 Tests bestanden |
| E2E (Playwright) | `npm run test:e2e` | 28 Tests bestanden |

Am 05.12., nach der ersten Prüfung, waren es 42 Unit- und 27 E2E-Tests; vorher gab es nur die Tests aus der
Payload-Vorlage.

In der CI laufen Lint, Typprüfung, Unit-Tests, der Produktions-Build und die Integrationstests bei jedem Push
([Workflow](../.github/workflows/ci.yml)). Vorher lokal nachgestellt: sauberer Checkout ohne `.next`, `.env` und
`next-env.d.ts`, Integrationstests gegen eine leere Datenbank.

## Entscheidungen, bei denen ich einen Vorschlag von Claude verworfen oder geändert habe

Die meisten Vorschläge habe ich nach Prüfung übernommen. Geändert oder verworfen habe ich diese:

| Datum | Vorschlag oder Annahme | Meine Entscheidung | Grund |
|---|---|---|---|
| 28.11.2026 | Claude ging wie das Briefing von einem öffentlichen Repo aus und fragte nach Name und E-Mail für die Commits. | Repo zuerst privat, öffentlich erst nach Fertigstellung (30.11.). Als Autor nur „Lukas“ mit der anonymen GitHub-Adresse. | Keine persönlichen Daten in der öffentlichen Git-Historie, und erst zeigen, was geprüft ist. |
| 30.11.2026 | README-Entwurf: „Claude Code hat den Großteil des Codes geschrieben“, Einleitung mit Bewerbung „als Fullstack-Entwickler“. | „Claude Code hat den gesamten Code geschrieben“, keine Entwicklerrolle in der Einleitung. | Es stimmt so. Meine Rolle sind Ziel, Umfang, Entscheidungen und Prüfung. |
| 28.11. / 05.12.2026 | Claude schlug vor, die Aktionsseite per ISR aus dem Cache auszuliefern; ich hatte zugestimmt. | Nach der unabhängigen Prüfung zurückgenommen, die Seite wird pro Aufruf gerendert. | Status, `noindex` und Preise müssen beim ersten Abruf stimmen; der Geschwindigkeitsgewinn war klein. |
| 04.12.2026 | Claudes eigene Prüfungen (Typprüfung, Linter, `curl`, Lighthouse, Probeläufe) galten als ausreichend. | Unabhängige blinde Prüfung durch einen frischen Agenten ohne Vorwissen. | Sie fand Datenleck, veraltete Seite und fehlende Tests, siehe [pruefung.md](pruefung.md). |
