/**
 * Packt die Demo-Inhalte für den Server zusammen: alle Inhalte der lokalen Datenbank als SQL-Datei
 * und alle hochgeladenen Bilder. Benutzerkonten bleiben bewusst lokal, auf dem Server wird das
 * erste Konto neu angelegt.
 *
 * Warum nicht einfach „npm run seed“ und „npm run migrate:wordpress“ auf dem Server?
 * Das Produktions-Image enthält nur den fertigen Next.js-Server, keine Entwicklungswerkzeuge wie tsx,
 * und die WordPress-Quelle läuft nur lokal. Also werden die fertigen Daten übertragen.
 *
 * Voraussetzung: Postgres aus docker-compose.yml läuft.
 * Aufruf: npm run content:export  →  deploy/export/content.sql und deploy/export/media/
 */
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, rmSync, statSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(import.meta.dirname, 'export')

/*
 * Ohne Inhalte: Konten, Sitzungen, Admin-Einstellungen und Bearbeitungssperren hängen an Personen.
 * Das Impressum enthält eine Privatanschrift und wird auf dem Server direkt im Admin gepflegt.
 * payload_migrations führt der Server selbst, er hat das Schema beim ersten Start per Migration angelegt.
 */
const skippedTables = [
  'impressum',
  'users',
  'users_sessions',
  'payload_preferences*',
  'payload_locked_documents*',
  'payload_migrations',
  'payload_kv',
]

const compose = (...args: string[]) => execFileSync('docker', ['compose', ...args], { cwd: root, stdio: 'inherit' })

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

/*
 * pg_dump schreibt die Datei im Container, danach wird sie herauskopiert. Eine Umleitung mit „>“
 * würde unter Windows PowerShell die Kodierung ändern und die SQL-Datei unbrauchbar machen.
 * --data-only: nur Zeilen, das Schema legt die Migration an. Die Spaltennamen stehen in jedem COPY,
 * die Reihenfolge der Spalten in der Tabelle spielt also keine Rolle.
 * --disable-triggers: Fremdschlüssel werden beim Einspielen ausgesetzt, damit die Reihenfolge der
 * Tabellen egal ist (erfordert den Superuser „postgres“, den Coolify für die Datenbank anlegt).
 */
compose(
  'exec',
  '-T',
  'postgres',
  'pg_dump',
  '--username=postgres',
  '--dbname=artdesign',
  '--data-only',
  '--no-owner',
  '--no-privileges',
  '--disable-triggers',
  ...skippedTables.map((table) => `--exclude-table=${table}`),
  '--file=/tmp/content.sql',
)
compose('cp', 'postgres:/tmp/content.sql', path.join(out, 'content.sql'))
compose('exec', '-T', 'postgres', 'rm', '/tmp/content.sql')

cpSync(path.join(root, 'media'), path.join(out, 'media'), { recursive: true })

const kilobytes = Math.round(statSync(path.join(out, 'content.sql')).size / 1024)
console.log(`Fertig: deploy/export/content.sql (${kilobytes} KB) und deploy/export/media/`)
