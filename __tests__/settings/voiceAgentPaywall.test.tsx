/**
 * Tests comportementaux — Paywall agent vocal (settings/voice-agent.tsx)
 *
 * Vérifie : affichage du paywall selon l'état d'abonnement,
 * accès au formulaire de configuration quand l'abonnement est actif/trial.
 */

import React from 'react'
import { render, screen } from '@testing-library/react-native'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

jest.mock('../../hooks/useSubscription', () => ({
  useSubscription: jest.fn(),
}))

jest.mock('../../hooks/useAgentConfig', () => ({
  useAgentConfig: jest.fn(() => ({ data: null, isLoading: false })),
  useUpdateAgentConfig: jest.fn(() => ({ mutateAsync: jest.fn(), isPending: false })),
  useSetupAgent: jest.fn(() => ({ mutateAsync: jest.fn(), isPending: false })),
}))

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  useLocalSearchParams: () => ({}),
}))

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}))

// Mocks de toutes les icônes lucide utilisées dans voice-agent.tsx
jest.mock('lucide-react-native', () => ({
  ArrowLeft: () => null,
  Phone: () => null,
  Copy: () => null,
  Lock: () => null,
  Eye: () => null,
  EyeOff: () => null,
}))

// ---------------------------------------------------------------------------
// Import des modules mockés et du composant sous test
// ---------------------------------------------------------------------------

import { useSubscription } from '../../hooks/useSubscription'
import VoiceAgentScreen from '../../app/(app)/settings/voice-agent'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type SubscriptionMock = {
  trial_started_at?: string | null
  status?: string
} | null

/**
 * Configure le mock useSubscription avec les données d'abonnement fournies.
 * Passe `null` pour simuler l'absence totale d'abonnement.
 */
function configurerAbonnement(sub: SubscriptionMock) {
  ;(useSubscription as jest.Mock).mockReturnValue({
    data: sub !== null ? { subscription: sub } : null,
    isLoading: false,
  })
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
})

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('VoiceAgent — Paywall agent vocal', () => {
  // -------------------------------------------------------------------------
  // Groupe 6 — Paywall (sans abonnement)
  // -------------------------------------------------------------------------

  describe('Groupe 6 — Paywall (sans abonnement valide)', () => {
    it('affiche le paywall si trial_started_at est null et status n\'est pas active', () => {
      // Abonnement inactif — essai non démarré
      configurerAbonnement({ trial_started_at: null, status: 'inactive' })
      render(<VoiceAgentScreen />)
      expect(screen.getByText('Accès restreint')).toBeTruthy()
    })

    it('affiche "Accès restreint" dans le paywall', () => {
      configurerAbonnement({ trial_started_at: null, status: 'inactive' })
      render(<VoiceAgentScreen />)
      expect(screen.getByText('Accès restreint')).toBeTruthy()
    })

    it('affiche un bouton vers l\'écran d\'abonnement dans le paywall', () => {
      configurerAbonnement({ trial_started_at: null, status: 'inactive' })
      render(<VoiceAgentScreen />)
      expect(screen.getByText("Démarrer l'essai gratuit")).toBeTruthy()
    })

    it('n\'affiche PAS le formulaire de config agent quand le paywall est actif', () => {
      configurerAbonnement({ trial_started_at: null, status: 'inactive' })
      render(<VoiceAgentScreen />)
      // Le champ "Prénom de l'agent" est propre au formulaire de config
      expect(screen.queryByText("Prénom de l'agent")).toBeNull()
    })

    it('affiche le paywall si subscription est null (aucun abonnement)', () => {
      // data est null → pas d'objet subscription
      configurerAbonnement(null)
      render(<VoiceAgentScreen />)
      expect(screen.getByText('Accès restreint')).toBeTruthy()
    })
  })

  // -------------------------------------------------------------------------
  // Groupe 7 — Accès autorisé (avec trial ou abonnement actif)
  // -------------------------------------------------------------------------

  describe('Groupe 7 — Accès autorisé (trial ou abonnement actif)', () => {
    it('n\'affiche PAS le paywall si trial_started_at est défini', () => {
      // Essai démarré → accès autorisé
      configurerAbonnement({
        trial_started_at: '2026-03-01T00:00:00Z',
        status: 'trial',
      })
      render(<VoiceAgentScreen />)
      expect(screen.queryByText('Accès restreint')).toBeNull()
    })

    it('n\'affiche PAS le paywall si status est "active"', () => {
      // Abonnement payant actif → accès autorisé
      configurerAbonnement({ trial_started_at: null, status: 'active' })
      render(<VoiceAgentScreen />)
      expect(screen.queryByText('Accès restreint')).toBeNull()
    })

    it('affiche la configuration de l\'agent quand l\'accès est autorisé', () => {
      configurerAbonnement({
        trial_started_at: '2026-03-01T00:00:00Z',
        status: 'trial',
      })
      render(<VoiceAgentScreen />)
      // Le formulaire de config de l'agent doit être visible
      expect(screen.getByText("Prénom de l'agent")).toBeTruthy()
    })
  })
})
