import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Benutzer:in', plural: 'Benutzer:innen' },
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  fields: [
    // E-Mail und Passwort ergänzt Payload über `auth: true` automatisch
  ],
}
