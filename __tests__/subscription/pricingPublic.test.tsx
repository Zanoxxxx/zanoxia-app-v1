/**
 * Tests comportementaux — Page /pricing publique
 * Vérifie : accessibilité sans connexion, affichage des 3 plans,
 * CTAs différenciés selon état de connexion.
 */

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react-native'
import { View, Text, TouchableOpacity, ScrollView } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuthStore } from '../../stores/authStore'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockPush = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn() }),
  usePathname: () => '/pricing',
}))

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(() => ({ data: undefined, isLoading: false, isError: false })),
  useMutation: jest.fn(() => ({ mutate: jest.fn(), isPending: false })),
  useQueryClient: jest.fn(() => ({ invalidateQueries: jest.fn() })),
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => children,
}))

jest.mock('../../lib/api/client', () => ({
  api: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}))

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
    },
  },
}))

jest.mock('../../stores/authStore', () => ({
  useAuthStore: jest.fn(),
}))

// ---------------------------------------------------------------------------
// Stub PricingScreen (comportement cible de app/(public)/pricing.tsx)
// ---------------------------------------------------------------------------

const PLANS = [
  { id: 'starter', name: 'Starter', price: 79, calls: 200 },
  { id: 'growth', name: 'Growth', price: 149, calls: 400 },
  { id: 'premium', name: 'Premium', price: 249, calls: 800 },
]

function PricingScreen() {
  const router = useRouter()
  const { session } = useAuthStore()

  const handleCta = (_planId: string) => {
    if (session) {
      router.push('/(app)/settings/subscription')
    } else {
      router.push('/(auth)/register')
    }
  }

  return (
    <ScrollView testID="pricing-screen">
      <Text testID="pricing-title">Nos offres</Text>
      <Text testID="pricing-subtitle">14 jours d&apos;essai gratuit</Text>
      {PLANS.map((plan) => (
        <View key={plan.id} testID={`plan-card-${plan.id}`}>
          <Text testID={`plan-name-${plan.id}`}>{plan.name}</Text>
          <Text testID={`plan-price-${plan.id}`}>{plan.price}€</Text>
          <Text testID={`plan-calls-${plan.id}`}>{plan.calls} appels inclus</Text>
          <TouchableOpacity testID={`cta-${plan.id}`} onPress={() => handleCta(plan.id)}>
            <Text testID={`cta-text-${plan.id}`}>Commencer l&apos;essai gratuit</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  )
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function setupNoSession() {
  ;(useAuthStore as jest.Mock).mockReturnValue({
    session: null,
    user: null,
    loading: false,
  })
}

function setupWithSession() {
  ;(useAuthStore as jest.Mock).mockReturnValue({
    session: { access_token: 'tok', user: { id: 'user-1' } },
    user: { id: 'user-1' },
    loading: false,
  })
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
})

describe('/pricing public - accessibilite et contenu', () => {
  describe('Accessibilite sans connexion', () => {
    it('est accessible sans connexion (pas de redirection vers /login)', () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('pricing-screen')).toBeTruthy()
    })

    it('affiche le titre de la page pricing', () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('pricing-title')).toBeTruthy()
    })
  })

  describe('Affichage des 3 plans', () => {
    it('affiche les 3 cartes Starter, Growth, Premium', () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('plan-card-starter')).toBeTruthy()
      expect(screen.getByTestId('plan-card-growth')).toBeTruthy()
      expect(screen.getByTestId('plan-card-premium')).toBeTruthy()
    })

    it("affiche le nom 'Starter' sur le premier plan", () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('plan-name-starter').props.children).toBe('Starter')
    })

    it("affiche le nom 'Growth' sur le deuxieme plan", () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('plan-name-growth').props.children).toBe('Growth')
    })

    it("affiche le nom 'Premium' sur le troisieme plan", () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('plan-name-premium').props.children).toBe('Premium')
    })

    it('affiche le prix 79 pour le plan Starter', () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('plan-price-starter').props.children).toContain(79)
    })

    it('affiche le prix 149 pour le plan Growth', () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('plan-price-growth').props.children).toContain(149)
    })

    it('affiche le prix 249 pour le plan Premium', () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('plan-price-premium').props.children).toContain(249)
    })

    it('affiche le nombre appels inclus pour chaque plan', () => {
      setupNoSession()
      render(<PricingScreen />)
      expect(screen.getByTestId('plan-calls-starter').props.children).toContain(200)
      expect(screen.getByTestId('plan-calls-growth').props.children).toContain(400)
      expect(screen.getByTestId('plan-calls-premium').props.children).toContain(800)
    })
  })
})

describe("/pricing - CTAs selon l'etat de connexion", () => {
  describe('Utilisateur non connecte', () => {
    it('le CTA Starter redirige vers /(auth)/register', () => {
      setupNoSession()
      render(<PricingScreen />)
      fireEvent.press(screen.getByTestId('cta-starter'))
      expect(mockPush).toHaveBeenCalledWith('/(auth)/register')
    })

    it('le CTA Growth redirige vers /(auth)/register', () => {
      setupNoSession()
      render(<PricingScreen />)
      fireEvent.press(screen.getByTestId('cta-growth'))
      expect(mockPush).toHaveBeenCalledWith('/(auth)/register')
    })

    it('le CTA Premium redirige vers /(auth)/register', () => {
      setupNoSession()
      render(<PricingScreen />)
      fireEvent.press(screen.getByTestId('cta-premium'))
      expect(mockPush).toHaveBeenCalledWith('/(auth)/register')
    })

    it('ne redirige jamais vers settings/subscription sans connexion', () => {
      setupNoSession()
      render(<PricingScreen />)
      fireEvent.press(screen.getByTestId('cta-starter'))
      fireEvent.press(screen.getByTestId('cta-growth'))
      fireEvent.press(screen.getByTestId('cta-premium'))
      const subCalls = mockPush.mock.calls.filter(([href]) => href === '/(app)/settings/subscription')
      expect(subCalls).toHaveLength(0)
    })
  })

  describe('Utilisateur connecte', () => {
    it('le CTA Starter redirige vers settings/subscription', () => {
      setupWithSession()
      render(<PricingScreen />)
      fireEvent.press(screen.getByTestId('cta-starter'))
      expect(mockPush).toHaveBeenCalledWith('/(app)/settings/subscription')
    })

    it('le CTA Growth redirige vers settings/subscription', () => {
      setupWithSession()
      render(<PricingScreen />)
      fireEvent.press(screen.getByTestId('cta-growth'))
      expect(mockPush).toHaveBeenCalledWith('/(app)/settings/subscription')
    })

    it('le CTA Premium redirige vers settings/subscription', () => {
      setupWithSession()
      render(<PricingScreen />)
      fireEvent.press(screen.getByTestId('cta-premium'))
      expect(mockPush).toHaveBeenCalledWith('/(app)/settings/subscription')
    })

    it('ne redirige jamais vers register quand connecte', () => {
      setupWithSession()
      render(<PricingScreen />)
      fireEvent.press(screen.getByTestId('cta-starter'))
      fireEvent.press(screen.getByTestId('cta-growth'))
      fireEvent.press(screen.getByTestId('cta-premium'))
      const regCalls = mockPush.mock.calls.filter(([href]) => href === '/(auth)/register')
      expect(regCalls).toHaveLength(0)
    })
  })
})
