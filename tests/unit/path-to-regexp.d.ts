// Next.js liefert seinen Pfad-Matcher ohne Typen mit; für den Test reicht diese eine Funktion.
declare module 'next/dist/compiled/path-to-regexp' {
  export function pathToRegexp(path: string): RegExp
}
