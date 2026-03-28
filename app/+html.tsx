import { ScrollViewStyleReset } from 'expo-router/html'
import type { PropsWithChildren } from 'react'

/**
 * Fichier web uniquement — configure le HTML racine pour chaque page web.
 * Ne s'exécute que côté serveur/build, pas dans le navigateur.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="fr">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        {/* Désactive le scroll natif du body pour que ScrollView se comporte comme sur mobile */}
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  )
}
