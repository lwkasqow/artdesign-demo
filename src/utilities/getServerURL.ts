/**
 * Öffentliche Basis-URL der Seite, z. B. https://wohnhaus-demo.example.de
 *
 * Bewusst `SERVER_URL` statt `NEXT_PUBLIC_SERVER_URL`: NEXT_PUBLIC_-Variablen werden beim Build
 * fest in den Code eingesetzt. Im Docker-Build ist die echte Domain aber noch nicht bekannt,
 * sie kommt erst zur Laufzeit vom Server (Coolify).
 */
export const getServerURL = (): string =>
  (process.env.SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')
