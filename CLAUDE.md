# CLAUDE.md — zanoxia-app

## Commandes de développement

```bash
npx expo start           # Dev avec QR code (port 8081)
npx expo start --ios     # Simulateur iOS
npx expo start --android # Émulateur Android
# Appuyer sur 'w' pour ouvrir dans le navigateur
```

## Architecture

### Routing (Expo Router v6, file-based)

```
app/
  index.tsx                      → redirect selon session
  _layout.tsx                    → QueryClient + GestureHandler + écoute Supabase auth
  (auth)/
    _layout.tsx                  → Stack auth (non authentifié)
    login.tsx
    register.tsx
    onboarding/
      step1-info.tsx             → Infos restaurant
      step2-subscription.tsx     → Choix plan (Starter/Growth/Premium)
      step3-menu.tsx             → Saisie menu basique
      step4-agent.tsx            → Config agent vocal
  (app)/
    _layout.tsx                  → Tabs (authentifié) : Dashboard, Menu, Réservations, Stats, Aide
    dashboard/index.tsx
    menu/index.tsx, new.tsx, [itemId].tsx
    reservations/index.tsx, [reservationId].tsx
    stats/index.tsx
    support/index.tsx, new-ticket.tsx, [ticketId].tsx, faq/index.tsx, faq/[articleId].tsx
    settings/index.tsx, voice-agent.tsx, subscription.tsx, notifications.tsx, google-calendar.tsx
  auth/callback.tsx              → Callback OAuth (Google Calendar)
```

### État global

- `stores/authStore.ts` — Zustand : session Supabase, user, signOut
- `stores/restaurantStore.ts` — Zustand : données restaurant actif
- TanStack Query pour toutes les requêtes API (staleTime 60s, retry 2)
- Pas de Redux

### Hooks API (TanStack Query)

Tous dans `hooks/` :
- `useRestaurant` — restaurant du restaurateur connecté
- `useMenu` — catégories + items + options
- `useReservations` — liste et détail réservations
- `useOrders` — liste et détail commandes
- `useAgentConfig` — configuration agent vocal
- `useSubscription` — statut abonnement + quota appels
- `useStats` — statistiques restaurant
- `useSupport` — tickets + FAQ

### Authentification

Supabase Auth via `lib/supabase.ts` (AsyncStorage pour persistance).
Le JWT Supabase est envoyé en header `Authorization: Bearer <token>` à l'API.

## Design

```ts
// constants/theme.ts
colors.primary = '#FF6B35'        // orange principal
colors.primaryDark = '#E5521A'
colors.background = '#F7F8FA'
colors.surface = '#FFFFFF'
colors.textPrimary = '#1A202C'
colors.textSecondary = '#718096'
colors.border = '#E2E8F0'
colors.success = '#48BB78'
colors.warning = '#ECC94B'
colors.error = '#FC8181'
```

Icônes : `lucide-react-native`

## Types

- `types/database.ts` — types générés depuis le schéma Supabase
- `types/api.ts` — types des réponses API

## Variables d'environnement

```
EXPO_PUBLIC_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_GOOGLE_CLIENT_ID
```

Jamais de clé secrète dans ce repo.

## Conventions de code

- TypeScript strict — aucun `any`
- Toujours passer par les hooks TanStack Query pour les appels API, jamais de fetch direct dans les composants
- Les mutations invalidatent le cache Query correspondant après succès
- Textes UI en français

## État actuel du code (mars 2026)

Écrans implémentés :
- Auth : login, register, onboarding 4 étapes
- Dashboard, Menu (liste + création + édition item), Réservations (liste + détail), Stats
- Support (liste tickets + nouveau ticket + détail + FAQ), Settings (agent vocal, abonnement, notifications, Google Calendar)

Non encore implémenté :
- Commandes (onglet absent des tabs — tab Orders à ajouter si plan Growth/Premium)
- Stocks journaliers (écran absent)
- Notifications push Expo (structure présente dans settings/notifications.tsx, logique à brancher)
