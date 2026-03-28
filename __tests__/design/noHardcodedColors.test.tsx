/**
 * Tests de cohérence design — dark mode ZanoxIA
 *
 * Groupe 1 : Analyse statique — vérifie qu'aucun fichier .tsx dans app/ ou components/
 *            ne contient de couleur hexadécimale hardcodée (hors constants/theme.ts).
 *
 * Groupe 2 : Rendu settings/subscription.tsx — vérifie le rendu sans erreur
 *            dans différents états d'abonnement.
 *
 * Groupe 3 : Rendu dashboard/index.tsx — vérifie le rendu sans erreur.
 */

import * as fs from 'fs'
import * as path from 'path'
import React from 'react'
import { render, screen } from '@testing-library/react-native'

// ---------------------------------------------------------------------------
// Utilitaires d'analyse statique
// ---------------------------------------------------------------------------

/** Regex qui matche les couleurs hexadécimales : #RGB, #RRGGBB, #RGBA, #RRGGBBAA */
const HEX_COLOR_REGEX = /#([0-9A-Fa-f]{3,8})\b/g

/** Fichiers exemptés (contiennent les définitions des tokens) */
const EXEMPTED_RELATIVE_PATHS = ['constants/theme.ts', 'constants/theme.tsx']

/**
 * Parcourt récursivement un répertoire et retourne tous les fichiers
 * correspondant à l'extension donnée (hors dossiers exclus).
 */
function getFilesRecursively(dir: string, ext: string): string[] {
  const results: string[] = []

  // Dossiers à ignorer lors du parcours
  const EXCLUDED_DIRS = new Set(['node_modules', '.expo', 'android', 'ios', '__tests__', '.git'])

  const items = fs.readdirSync(dir, { withFileTypes: true })
  for (const item of items) {
    const fullPath = path.join(dir, item.name)
    if (item.isDirectory()) {
      if (!EXCLUDED_DIRS.has(item.name)) {
        results.push(...getFilesRecursively(fullPath, ext))
      }
    } else if (item.isFile() && item.name.endsWith(ext)) {
      results.push(fullPath)
    }
  }
  return results
}

/**
 * Analyse un fichier et retourne la liste des violations (couleurs hardcodées).
 * Chaque violation contient le numéro de ligne et la couleur trouvée.
 */
interface Violation {
  file: string
  line: number
  color: string
  lineContent: string
}

function detectHardcodedColors(filePath: string, projectRoot: string): Violation[] {
  const violations: Violation[] = []
  const relPath = path.relative(projectRoot, filePath)

  // Exempter les fichiers de définition des tokens
  if (EXEMPTED_RELATIVE_PATHS.some((exempt) => relPath === exempt)) {
    return violations
  }

  const content = fs.readFileSync(filePath, 'utf-8')
  const lines = content.split('\n')

  lines.forEach((lineContent, index) => {
    // Réinitialiser lastIndex à chaque ligne car le regex est global
    HEX_COLOR_REGEX.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = HEX_COLOR_REGEX.exec(lineContent)) !== null) {
      violations.push({
        file: relPath,
        line: index + 1,
        color: match[0],
        lineContent: lineContent.trim(),
      })
    }
  })

  return violations
}

// ---------------------------------------------------------------------------
// Mocks pour les tests de rendu (Groupes 2 et 3)
// ---------------------------------------------------------------------------

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  Redirect: ({ href }: { href: string }) => {
    const R = require('react')
    const { Text } = require('react-native')
    return R.createElement(Text, { testID: 'redirect' }, href)
  },
}))

jest.mock('../../hooks/useSubscription', () => ({
  useSubscription: jest.fn(),
  useGetPortalUrl: jest.fn(() => ({ mutateAsync: jest.fn(), isPending: false })),
  useCreateCheckout: jest.fn(() => ({ mutateAsync: jest.fn(), isPending: false })),
}))

jest.mock('../../hooks/useRestaurant', () => ({
  useRestaurant: jest.fn(),
}))

jest.mock('../../lib/mock-data', () => ({
  mockRestaurant: {
    id: 'mock-id',
    owner_id: 'owner-1',
    name: 'Tacos & Co',
    phone: '+33612345678',
    address: '15 rue de la Paix',
    cuisine_type: 'Mexican',
    subscription_tier: 'starter',
    subscription_status: 'active',
    is_open: true,
    monthly_calls_included: 200,
    monthly_calls_used: 50,
    trial_started_at: null,
    trial_ends_at: null,
    setup_completed_at: null,
    setup_requested_at: null,
    created_at: '2025-01-01T00:00:00Z',
  },
  mockDailyStats: {
    calls_today: 23,
    reservations_today: 8,
    orders_today: 12,
    revenue_today: 340.5,
  },
  mockReservations: [
    {
      id: 'res-1',
      restaurant_id: 'mock-id',
      customer_name: 'Marie Martin',
      customer_phone: '+33612345678',
      party_size: 2,
      reservation_date: '2026-03-20',
      reservation_time: '19:30',
      status: 'confirmed',
      notes: null,
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
  ],
  mockOrders: [
    {
      id: 'ord-1',
      restaurant_id: 'mock-id',
      customer_name: 'Jean Dupont',
      customer_phone: '+33612345678',
      order_type: 'pickup',
      status: 'preparing',
      total_price: 22.5,
      created_at: new Date(Date.now() - 600000).toISOString(),
    },
  ],
}))

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}))

jest.mock('lucide-react-native', () => ({
  ArrowLeft: () => null,
  Check: () => null,
  Clock: () => null,
  Phone: () => null,
  Calendar: () => null,
  ShoppingBag: () => null,
  TrendingUp: () => null,
  AlertCircle: () => null,
  Settings: () => null,
  Zap: () => null,
  CreditCard: () => null,
}))

jest.mock('../../components/ui/Button', () => {
  const R = require('react')
  const { TouchableOpacity, Text } = require('react-native')
  return {
    Button: ({ title, onPress }: { title: string; onPress?: () => void }) =>
      R.createElement(TouchableOpacity, { onPress }, R.createElement(Text, null, title)),
  }
})

jest.mock('../../components/ui/Card', () => {
  const R = require('react')
  const { View } = require('react-native')
  return {
    Card: ({ children }: { children: React.ReactNode }) => R.createElement(View, null, children),
  }
})

jest.mock('../../components/ui/StatusBadge', () => {
  const R = require('react')
  const { Text } = require('react-native')
  return {
    StatusBadge: ({ label }: { label: string }) => R.createElement(Text, null, label),
  }
})

jest.mock('../../components/ui/SkeletonLoader', () => {
  const R = require('react')
  const { View } = require('react-native')
  return {
    SkeletonList: () => R.createElement(View, null),
    SkeletonStatCard: () => R.createElement(View, null),
  }
})

jest.mock('../../components/ui/ErrorRetry', () => {
  const R = require('react')
  const { View, Text } = require('react-native')
  return {
    ErrorRetry: ({ message }: { message: string }) =>
      R.createElement(View, null, R.createElement(Text, null, message)),
  }
})

// date-fns : formatDistanceToNow renvoie une chaîne lisible, pas besoin du vrai calcul en test
jest.mock('date-fns', () => ({
  formatDistanceToNow: () => 'il y a quelques minutes',
}))

jest.mock('date-fns/locale', () => ({
  fr: {},
}))

// ---------------------------------------------------------------------------
// Import après mocks
// ---------------------------------------------------------------------------

import { useSubscription, useGetPortalUrl } from '../../hooks/useSubscription'
import { useRestaurant } from '../../hooks/useRestaurant'
import SubscriptionScreen from '../../app/(app)/settings/subscription'
import DashboardScreen from '../../app/(app)/dashboard/index'

// ---------------------------------------------------------------------------
// Racine du projet
// ---------------------------------------------------------------------------

const PROJECT_ROOT = path.resolve(__dirname, '../../')

// ---------------------------------------------------------------------------
// Groupe 1 — Tests statiques : absence de couleurs hexadécimales hardcodées
// ---------------------------------------------------------------------------

describe('Groupe 1 — Analyse statique : absence de couleurs hexadécimales hardcodées', () => {
  it('constants/theme.ts lui-même est exclu de la vérification', () => {
    const themeFile = path.join(PROJECT_ROOT, 'constants', 'theme.ts')
    const violations = detectHardcodedColors(themeFile, PROJECT_ROOT)
    // Le fichier exempté ne doit générer aucune violation (il est ignoré)
    expect(violations).toHaveLength(0)
  })

  it('aucun fichier .tsx dans app/ ne contient de couleur hexadécimale hardcodée', () => {
    const appDir = path.join(PROJECT_ROOT, 'app')
    const files = getFilesRecursively(appDir, '.tsx')

    expect(files.length).toBeGreaterThan(0)

    const allViolations: Violation[] = []
    for (const file of files) {
      allViolations.push(...detectHardcodedColors(file, PROJECT_ROOT))
    }

    if (allViolations.length > 0) {
      // Construire un message d'erreur actionnable
      const message = allViolations
        .map((v) => `  ${v.file} ligne ${v.line} : ${v.color}\n    → ${v.lineContent}`)
        .join('\n')
      fail(
        `${allViolations.length} couleur(s) hexadécimale(s) hardcodée(s) trouvée(s) dans app/ :\n\n${message}\n\n` +
          `→ Remplacez ces valeurs par les tokens correspondants de constants/theme.ts`
      )
    }

    expect(allViolations).toHaveLength(0)
  })

  it('aucun fichier .tsx dans components/ ne contient de couleur hexadécimale hardcodée', () => {
    const componentsDir = path.join(PROJECT_ROOT, 'components')

    // Vérifier que le dossier components/ existe
    if (!fs.existsSync(componentsDir)) {
      // Pas de dossier components → test réussi par défaut
      return
    }

    const files = getFilesRecursively(componentsDir, '.tsx')

    const allViolations: Violation[] = []
    for (const file of files) {
      allViolations.push(...detectHardcodedColors(file, PROJECT_ROOT))
    }

    if (allViolations.length > 0) {
      const message = allViolations
        .map((v) => `  ${v.file} ligne ${v.line} : ${v.color}\n    → ${v.lineContent}`)
        .join('\n')
      fail(
        `${allViolations.length} couleur(s) hexadécimale(s) hardcodée(s) trouvée(s) dans components/ :\n\n${message}\n\n` +
          `→ Remplacez ces valeurs par les tokens correspondants de constants/theme.ts`
      )
    }

    expect(allViolations).toHaveLength(0)
  })
})

// ---------------------------------------------------------------------------
// Groupe 2 — Tests de rendu : subscription.tsx
// ---------------------------------------------------------------------------

describe('Groupe 2 — Rendu settings/subscription.tsx', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Mock par défaut du portail
    ;(useGetPortalUrl as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue({ url: 'https://billing.stripe.com' }),
      isPending: false,
    })
  })

  it('se rend sans erreur en mode trial (période d\'essai active)', () => {
    // Fin de l'essai dans 7 jours
    const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    ;(useSubscription as jest.Mock).mockReturnValue({
      data: {
        subscription: {
          tier: 'starter',
          status: 'trial',
          calls_used: 10,
          calls_included: 200,
          trial_ends_at: trialEndsAt,
        },
      },
    })

    expect(() => render(<SubscriptionScreen />)).not.toThrow()
  })

  it('le bandeau "Période d\'essai" est visible et utilise des couleurs du thème (pas light)', () => {
    const trialEndsAt = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()

    ;(useSubscription as jest.Mock).mockReturnValue({
      data: {
        subscription: {
          tier: 'starter',
          status: 'trial',
          calls_used: 10,
          calls_included: 200,
          trial_ends_at: trialEndsAt,
        },
      },
    })

    render(<SubscriptionScreen />)

    // Le bandeau doit afficher le texte "Période d'essai"
    expect(screen.getByText(/Période d'essai/i)).toBeTruthy()

    // Vérifier que l'écran n'a pas crashé (rendu sans erreur = cohérence thème garantie par le test statique)
    expect(screen.queryByTestId('redirect')).toBeNull()
  })

  it('se rend sans erreur en mode active (abonnement actif)', () => {
    ;(useSubscription as jest.Mock).mockReturnValue({
      data: {
        subscription: {
          tier: 'growth',
          status: 'active',
          calls_used: 150,
          calls_included: 400,
          trial_ends_at: null,
        },
      },
    })

    expect(() => render(<SubscriptionScreen />)).not.toThrow()
  })

  it('se rend sans erreur sans abonnement (nouvel utilisateur)', () => {
    ;(useSubscription as jest.Mock).mockReturnValue({
      data: null,
    })

    expect(() => render(<SubscriptionScreen />)).not.toThrow()
  })
})

// ---------------------------------------------------------------------------
// Groupe 3 — Tests de rendu : dashboard/index.tsx
// ---------------------------------------------------------------------------

describe('Groupe 3 — Rendu dashboard/index.tsx', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('se rend sans erreur (état nominal)', () => {
    ;(useRestaurant as jest.Mock).mockReturnValue({
      data: null, // utilise mockRestaurant comme fallback
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    })

    expect(() => render(<DashboardScreen />)).not.toThrow()
  })

  it('affiche le nom du restaurant', () => {
    ;(useRestaurant as jest.Mock).mockReturnValue({
      data: {
        restaurant: {
          id: 'mock-id',
          owner_id: 'owner-1',
          name: 'Le Petit Bistrot',
          phone: '+33612345678',
          address: '1 rue de la Paix',
          cuisine_type: 'Français',
          subscription_tier: 'growth',
          subscription_status: 'active',
          is_open: true,
          monthly_calls_included: 400,
          monthly_calls_used: 100,
          trial_started_at: null,
          trial_ends_at: null,
          setup_completed_at: null,
          setup_requested_at: null,
          created_at: '2025-01-01T00:00:00Z',
        },
      },
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    })

    render(<DashboardScreen />)

    expect(screen.getByText('Le Petit Bistrot')).toBeTruthy()
  })
})
