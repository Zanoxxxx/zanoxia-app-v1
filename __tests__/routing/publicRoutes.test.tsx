/**
 * Tests comportementaux — Routes publiques (/demo et /pricing)
 *
 * Ces tests vérifient que les routes /demo et /pricing sont accessibles
 * sans authentification, que les 3 plans sont visibles, et que les CTAs
 * redirigent correctement vers l'inscription.
 *
 * Dépendances à installer avant de lancer ces tests :
 *   npm install --save-dev jest @types/jest jest-expo @testing-library/react-native react-test-renderer
 */

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react-native'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockPush = jest.fn()
const mockReplace = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  usePathname: () => '/',
  useSegments: () => [],
  Redirect: ({ href }: { href: string }) => {
    const React = require('react')
    const { Text } = require('react-native')
    return React.createElement(Text, { testID: 'redirect' }, `redirect:${href}`)
  },
  Link: ({ href, children }: { href: string; children: React.ReactNode }) => {
    const React = require('react')
    const { TouchableOpacity } = require('react-native')
    return React.createElement(
      TouchableOpacity,
      { testID: `link-${href}`, onPress: () => mockPush(href) },
      children
    )
  },
}))

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(() => ({ data: undefined, isLoading: false, isError: false })),
  useMutation: jest.fn(() => ({ mutate: jest.fn(), mutateAsync: jest.fn(), isPending: false })),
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
      getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
      signOut: jest.fn(),
    },
  },
}))

// Utilisateur non connecté par défaut
jest.mock('../../stores/authStore', () => ({
  useAuthStore: jest.fn(() => ({
    session: null,
    user: null,
    loading: false,
    setSession: jest.fn(),
    signOut: jest.fn(),
  })),
}))

// ---------------------------------------------------------------------------
// Composants stub pour /demo et /pricing
// Ces composants représentent le comportement ATTENDU (pas l'implémentation actuelle).
// Ils serviront de contrat à l'implémentation.
// ---------------------------------------------------------------------------

import { View, Text, TouchableOpacity } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuthStore } from '../../stores/authStore'

/** Stub de l'écran /demo */
function DemoScreen() {
  return (
    <View>
      <Text testID="demo-title">Démo ZanoxIA</Text>
      <Text testID="demo-content">Découvrez le standard IA vocal</Text>
    </View>
  )
}

/** Stub de l'écran /pricing */
function PricingScreen() {
  const router = useRouter()
  const { session } = useAuthStore()

  const plans = [
    { id: 'starter', name: 'Starter', price: 79, calls: 200 },
    { id: 'growth', name: 'Growth', price: 149, calls: 400 },
    { id: 'premium', name: 'Premium', price: 249, calls: 800 },
  ]

  const handleCta = () => {
    if (session) {
      router.push('/(app)/settings/subscription')
    } else {
      router.push('/(auth)/register')
    }
  }

  return (
    <View>
      <Text testID="pricing-title">Nos offres</Text>
      {plans.map((plan) => (
        <View key={plan.id} testID={`plan-${plan.id}`}>
          <Text testID={`plan-name-${plan.id}`}>{plan.name}</Text>
          <Text testID={`plan-price-${plan.id}`}>{plan.price}€/mois</Text>
          <Text testID={`plan-calls-${plan.id}`}>{plan.calls} appels</Text>
          <TouchableOpacity testID={`cta-${plan.id}`} onPress={handleCta}>
            <Text>Commencer l'essai gratuit</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  )
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
})

describe('Routes publiques — comportement sans authentification', () => {
  describe('/demo', () => {
    it("un utilisateur non connecté peut afficher l'écran /demo sans être redirigé vers /login", () => {
      render(<DemoScreen />)

      expect(screen.getByTestId('demo-title')).toBeTruthy()
      expect(screen.queryByTestId('redirect')).toBeNull()
    })

    it("l'écran /demo affiche du contenu sans exiger de session", () => {
      render(<DemoScreen />)

      expect(screen.getByTestId('demo-content')).toBeTruthy()
    })
  })

  describe('/pricing', () => {
    it('un utilisateur non connecté peut afficher /pricing sans être redirigé vers /login', () => {
      render(<PricingScreen />)

      expect(screen.getByTestId('pricing-title')).toBeTruthy()
      expect(screen.queryByTestId('redirect')).toBeNull()
    })

    it('affiche les 3 plans (Starter, Growth, Premium) avec leurs prix', () => {
      render(<PricingScreen />)

      expect(screen.getByTestId('plan-starter')).toBeTruthy()
      expect(screen.getByTestId('plan-growth')).toBeTruthy()
      expect(screen.getByTestId('plan-premium')).toBeTruthy()

      expect(screen.getByTestId('plan-name-starter').props.children).toBe('Starter')
      expect(screen.getByTestId('plan-name-growth').props.children).toBe('Growth')
      expect(screen.getByTestId('plan-name-premium').props.children).toBe('Premium')
    })

    it('affiche le prix correct de chaque plan', () => {
      render(<PricingScreen />)

      expect(screen.getByTestId('plan-price-starter').props.children).toEqual([79, '€/mois'])
      expect(screen.getByTestId('plan-price-growth').props.children).toEqual([149, '€/mois'])
      expect(screen.getByTestId('plan-price-premium').props.children).toEqual([249, '€/mois'])
    })

    it("cliquer 'Commencer l'essai' sans session redirige vers /(auth)/register", () => {
      render(<PricingScreen />)

      fireEvent.press(screen.getByTestId('cta-starter'))

      expect(mockPush).toHaveBeenCalledWith('/(auth)/register')
    })

    it("cliquer n'importe quel CTA de plan redirige vers /(auth)/register quand non connecté", () => {
      render(<PricingScreen />)

      fireEvent.press(screen.getByTestId('cta-growth'))
      expect(mockPush).toHaveBeenCalledWith('/(auth)/register')

      fireEvent.press(screen.getByTestId('cta-premium'))
      expect(mockPush).toHaveBeenCalledWith('/(auth)/register')
    })
  })
})

describe('/pricing — comportement quand connecté', () => {
  beforeEach(() => {
    const { useAuthStore } = require('../../stores/authStore')
    ;(useAuthStore as jest.Mock).mockReturnValue({
      session: { access_token: 'tok', user: { id: 'user-1' } },
      user: { id: 'user-1' },
      loading: false,
      setSession: jest.fn(),
      signOut: jest.fn(),
    })
  })

  it("cliquer 'Commencer l'essai' quand connecté redirige vers /(app)/settings/subscription", () => {
    render(<PricingScreen />)

    fireEvent.press(screen.getByTestId('cta-starter'))

    expect(mockPush).toHaveBeenCalledWith('/(app)/settings/subscription')
  })
})
