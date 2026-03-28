/**
 * Tests comportementaux — Routage depuis l'index (/)
 *
 * Vérifie que la page d'index redirige correctement selon l'état de la session
 * et l'existence d'un restaurant associé au compte.
 *
 * Dépendances à installer avant de lancer ces tests :
 *   npm install --save-dev jest @types/jest jest-expo @testing-library/react-native react-test-renderer
 */

import React from 'react'
import { render, screen } from '@testing-library/react-native'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockPush = jest.fn()
const mockReplace = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  Redirect: ({ href }: { href: string }) => {
    const React = require('react')
    const { Text } = require('react-native')
    return React.createElement(Text, { testID: 'redirect', accessibilityLabel: href }, `redirect:${href}`)
  },
}))

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(),
  useMutation: jest.fn(() => ({ mutate: jest.fn(), isPending: false })),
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

jest.mock('../../stores/authStore', () => ({
  useAuthStore: jest.fn(),
}))

// ---------------------------------------------------------------------------
// Import du composant réel après les mocks
// ---------------------------------------------------------------------------

import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../../stores/authStore'
import Index from '../../app/index'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function setupAuthStore(opts: {
  session: object | null
  loading?: boolean
}) {
  ;(useAuthStore as jest.Mock).mockReturnValue({
    session: opts.session,
    user: opts.session ? { id: 'user-1' } : null,
    loading: opts.loading ?? false,
    setSession: jest.fn(),
    signOut: jest.fn(),
  })
}

function setupRestaurantQuery(opts: {
  isLoading?: boolean
  isError?: boolean
  data?: object | null
}) {
  ;(useQuery as jest.Mock).mockReturnValue({
    data: opts.data ?? undefined,
    isLoading: opts.isLoading ?? false,
    isError: opts.isError ?? false,
  })
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
})

describe('Index routing — redirections selon la session', () => {
  describe('Sans session', () => {
    it('redirige vers /(auth)/login quand il n\'y a pas de session', () => {
      setupAuthStore({ session: null })
      setupRestaurantQuery({ data: undefined })

      render(<Index />)

      const redirect = screen.getByTestId('redirect')
      expect(redirect.props.accessibilityLabel).toBe('/(auth)/login')
    })

    it('ne redirige pas vers /dashboard sans session', () => {
      setupAuthStore({ session: null })
      setupRestaurantQuery({ data: undefined })

      render(<Index />)

      const redirect = screen.getByTestId('redirect')
      expect(redirect.props.accessibilityLabel).not.toBe('/(app)/dashboard')
    })
  })

  describe('Avec session — sans restaurant', () => {
    it('redirige vers /(auth)/login quand session existe mais aucun restaurant (erreur API)', () => {
      // Point 5 : l'onboarding a été supprimé. Le restaurant est créé lors de l'inscription.
      // Si la récupération du restaurant échoue, on renvoie vers login.
      setupAuthStore({ session: { access_token: 'tok', user: { id: 'user-1' } } })
      setupRestaurantQuery({ isError: true, data: undefined })

      render(<Index />)

      const redirect = screen.getByTestId('redirect')
      expect(redirect.props.accessibilityLabel).toBe('/(auth)/login')
    })

    it('redirige vers /(auth)/login quand la réponse API ne contient pas de restaurant', () => {
      // Point 5 : sans restaurant, on retourne en login (pas d'onboarding step1-info).
      setupAuthStore({ session: { access_token: 'tok', user: { id: 'user-1' } } })
      setupRestaurantQuery({ data: { restaurant: null } })

      render(<Index />)

      const redirect = screen.getByTestId('redirect')
      expect(redirect.props.accessibilityLabel).toBe('/(auth)/login')
    })
  })

  describe('Avec session — avec restaurant', () => {
    it('redirige vers /(app)/dashboard quand session et restaurant existent', () => {
      setupAuthStore({ session: { access_token: 'tok', user: { id: 'user-1' } } })
      setupRestaurantQuery({
        data: {
          restaurant: {
            id: 'resto-1',
            name: 'Chez Marcel',
            subscription_tier: 'starter',
            subscription_status: 'trialing',
          },
        },
      })

      render(<Index />)

      const redirect = screen.getByTestId('redirect')
      expect(redirect.props.accessibilityLabel).toBe('/(app)/dashboard')
    })
  })

  describe('État de chargement', () => {
    it("affiche un indicateur de chargement pendant la résolution de la session (loading: true)", () => {
      setupAuthStore({ session: null, loading: true })
      setupRestaurantQuery({ isLoading: false })

      render(<Index />)

      // Pendant le chargement, aucune redirection ne doit avoir lieu
      expect(screen.queryByTestId('redirect')).toBeNull()
    })

    it("affiche un indicateur de chargement pendant la requête restaurant (session ok, isLoading: true)", () => {
      setupAuthStore({ session: { access_token: 'tok', user: { id: 'user-1' } } })
      setupRestaurantQuery({ isLoading: true })

      render(<Index />)

      expect(screen.queryByTestId('redirect')).toBeNull()
    })
  })
})
