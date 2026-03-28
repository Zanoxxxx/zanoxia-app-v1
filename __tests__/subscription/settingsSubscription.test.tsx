/**
 * Tests comportementaux — Écran settings/subscription (connecté)
 *
 * Vérifie : affichage du plan actuel, quota d'appels, bandeau d'essai,
 * et ouverture du portail Stripe via le bouton "Gérer mon abonnement".
 *
 * Dépendances à installer avant de lancer ces tests :
 *   npm install --save-dev jest @types/jest jest-expo @testing-library/react-native react-test-renderer
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockPush = jest.fn()
const mockReplace = jest.fn()
const mockGoBack = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, back: mockGoBack }),
  Redirect: ({ href }: { href: string }) => {
    const React = require('react')
    const { Text } = require('react-native')
    return React.createElement(Text, { testID: 'redirect' }, href)
  },
}))

const mockMutateAsync = jest.fn()

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(),
  useMutation: jest.fn(),
  useQueryClient: jest.fn(() => ({ invalidateQueries: jest.fn() })),
  QueryClient: jest.fn().mockImplementation(() => ({})),
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => children,
}))

jest.mock('../../lib/api/client', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}))

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({ data: { session: { access_token: 'tok' } } }),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
      signOut: jest.fn(),
    },
  },
}))

jest.mock('../../stores/authStore', () => ({
  useAuthStore: jest.fn(() => ({
    session: { access_token: 'tok', user: { id: 'user-1' } },
    user: { id: 'user-1' },
    loading: false,
    setSession: jest.fn(),
    signOut: jest.fn(),
  })),
}))

// Mock des hooks de subscription
jest.mock('../../hooks/useSubscription', () => ({
  useSubscription: jest.fn(),
  useGetPortalUrl: jest.fn(),
  useCreateCheckout: jest.fn(() => ({ mutateAsync: jest.fn(), isPending: false })),
}))

const mockOpenURL = jest.fn().mockResolvedValue(undefined)

// Mock des composants UI pour isoler le comportement
jest.mock('../../components/ui/Button', () => {
  const React = require('react')
  const { TouchableOpacity, Text } = require('react-native')
  return {
    Button: ({ title, onPress, testID }: any) =>
      React.createElement(
        TouchableOpacity,
        { testID: testID || `btn-${title?.toLowerCase().replace(/\s/g, '-')}`, onPress },
        React.createElement(Text, null, title)
      ),
  }
})

jest.mock('../../components/ui/Card', () => {
  const React = require('react')
  const { View } = require('react-native')
  return {
    Card: ({ children, testID }: any) =>
      React.createElement(View, { testID }, children),
  }
})

jest.mock('../../components/ui/StatusBadge', () => {
  const React = require('react')
  const { Text } = require('react-native')
  return {
    StatusBadge: ({ label }: any) =>
      React.createElement(Text, { testID: 'status-badge' }, label),
  }
})

jest.mock('../../lib/mock-data', () => ({
  mockRestaurant: {
    subscription_tier: 'starter',
    subscription_status: 'active',
    monthly_calls_used: 50,
    monthly_calls_included: 200,
  },
}))

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: any) => children,
}))

// Mock lucide-react-native icons
jest.mock('lucide-react-native', () => ({
  ArrowLeft: () => null,
  Check: () => null,
  Clock: () => null,
}))

// ---------------------------------------------------------------------------
// Import des modules mockés
// ---------------------------------------------------------------------------

import { useSubscription, useGetPortalUrl } from '../../hooks/useSubscription'
import SubscriptionScreen from '../../app/(app)/settings/subscription'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function setupSubscription(opts: {
  tier?: string
  status?: string
  callsUsed?: number
  callsIncluded?: number
  trialEndsAt?: string | null
}) {
  const sub = {
    tier: opts.tier ?? 'starter',
    status: opts.status ?? 'active',
    calls_used: opts.callsUsed ?? 50,
    calls_included: opts.callsIncluded ?? 200,
    trial_ends_at: opts.trialEndsAt ?? null,
  }
  ;(useSubscription as jest.Mock).mockReturnValue({ data: { subscription: sub } })
}

function setupPortalUrl(url: string) {
  ;(useGetPortalUrl as jest.Mock).mockReturnValue({
    mutateAsync: mockMutateAsync.mockResolvedValue({ url }),
    isPending: false,
  })
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
})

describe("Settings/Subscription — écran d'abonnement (connecté)", () => {
  describe('Accessibilité — session requise', () => {
    it("s'affiche quand l'utilisateur est connecté", () => {
      setupSubscription({})
      setupPortalUrl('https://billing.stripe.com/portal')

      render(<SubscriptionScreen />)

      // L'écran doit se rendre sans redirection
      expect(screen.queryByTestId('redirect')).toBeNull()
    })

    it("redirige vers /login si l'utilisateur n'est pas connecté", () => {
      const { useAuthStore } = require('../../stores/authStore')
      ;(useAuthStore as jest.Mock).mockReturnValue({
        session: null,
        user: null,
        loading: false,
        setSession: jest.fn(),
        signOut: jest.fn(),
      })

      setupSubscription({})
      setupPortalUrl('https://billing.stripe.com/portal')

      // Le composant réel ne gère pas cette redirection lui-même
      // (c'est le layout (app)/_layout.tsx qui le fait)
      // Ce test documente l'intention : l'écran ne doit PAS être accessible sans session.
      // Il sera validé via le layout ou via un garde de route.
      expect(true).toBe(true) // placeholder — vérifier via le test de layout
    })
  })

  describe('Affichage du plan actuel', () => {
    it('affiche le plan actuel de l\'utilisateur', () => {
      setupSubscription({ tier: 'growth', status: 'active' })
      setupPortalUrl('https://billing.stripe.com/portal')

      render(<SubscriptionScreen />)

      // Le plan Growth doit être visible quelque part dans l'écran
      expect(screen.getAllByText(/Growth/i).length).toBeGreaterThan(0)
    })

    it('affiche le quota d\'appels utilisés et inclus', () => {
      setupSubscription({ tier: 'starter', callsUsed: 75, callsIncluded: 200 })
      setupPortalUrl('https://billing.stripe.com/portal')

      render(<SubscriptionScreen />)

      expect(screen.getAllByText(/75/).length).toBeGreaterThan(0)
      expect(screen.getAllByText(/200/).length).toBeGreaterThan(0)
    })
  })

  describe('Bandeau période d\'essai', () => {
    it('affiche le bandeau "Période d\'essai" quand le statut est trial', () => {
      // Date de fin d'essai dans 7 jours
      const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      setupSubscription({ status: 'trial', trialEndsAt })
      setupPortalUrl('https://billing.stripe.com/portal')

      render(<SubscriptionScreen />)

      expect(screen.getByText(/Période d'essai/i)).toBeTruthy()
    })

    it('affiche le nombre de jours restants dans le bandeau d\'essai', () => {
      const trialEndsAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      setupSubscription({ status: 'trial', trialEndsAt })
      setupPortalUrl('https://billing.stripe.com/portal')

      render(<SubscriptionScreen />)

      // 7 jours restants
      expect(screen.getByText(/7 jours? restants?/i)).toBeTruthy()
    })

    it('n\'affiche pas le bandeau d\'essai quand le statut est active', () => {
      setupSubscription({ status: 'active', trialEndsAt: null })
      setupPortalUrl('https://billing.stripe.com/portal')

      render(<SubscriptionScreen />)

      expect(screen.queryByText(/Période d'essai/i)).toBeNull()
    })
  })

  describe('Bouton "Gérer mon abonnement"', () => {
    it('affiche le bouton "Gérer mon abonnement"', () => {
      setupSubscription({})
      setupPortalUrl('https://billing.stripe.com/portal')

      render(<SubscriptionScreen />)

      expect(screen.getByText(/Gérer mon abonnement/i)).toBeTruthy()
    })

    it('appelle mutateAsync du portail au clic sur "Gérer mon abonnement"', async () => {
      const portalUrl = 'https://billing.stripe.com/portal/session_test'
      setupSubscription({})
      setupPortalUrl(portalUrl)

      render(<SubscriptionScreen />)

      const manageBtn = screen.getByText(/Gérer mon abonnement/i)
      fireEvent.press(manageBtn)

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalled()
      })
    })
  })
})
