/**
 * Tests comportementaux — Écran settings/index (paramètres utilisateur)
 *
 * Vérifie : affichage des données réelles depuis useRestaurant,
 * présence des éléments de la zone dangereuse, et flux complet
 * de suppression de compte (double confirmation → API → signOut → redirect).
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native'
import { Alert } from 'react-native'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockReplace = jest.fn()
const mockPush = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  Redirect: ({ href }: { href: string }) => {
    const React = require('react')
    const { Text } = require('react-native')
    return React.createElement(Text, { testID: 'redirect' }, href)
  },
}))

jest.mock('../../hooks/useRestaurant', () => ({
  useRestaurant: jest.fn(),
}))

jest.mock('../../lib/api/client', () => ({
  api: {
    delete: jest.fn(),
  },
}))

const mockSignOut = jest.fn()

jest.mock('../../stores/authStore', () => ({
  useAuthStore: jest.fn((selector: (s: { signOut: jest.Mock }) => unknown) =>
    selector({ signOut: mockSignOut }),
  ),
}))

// Mock Alert.alert pour intercepter les appels
jest.mock('react-native', () => {
  const rn = jest.requireActual('react-native')
  rn.Alert.alert = jest.fn()
  return rn
})

jest.mock('lucide-react-native', () => ({
  CreditCard: () => null,
  Mic: () => null,
  Calendar: () => null,
  Bell: () => null,
  ChevronRight: () => null,
  LogOut: () => null,
  Sparkles: () => null,
  Trash2: () => null,
  Package: () => null,
}))

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}))

// ---------------------------------------------------------------------------
// Import des modules mockés (après les jest.mock)
// ---------------------------------------------------------------------------

import { useRestaurant } from '../../hooks/useRestaurant'
import { api } from '../../lib/api/client'
import SettingsScreen from '../../app/(app)/settings/index'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Configure useRestaurant avec les données fournies.
 */
function setupRestaurant(opts: {
  name?: string
  subscription_tier?: string
  subscription_status?: string
} = {}) {
  ;(useRestaurant as jest.Mock).mockReturnValue({
    data: {
      restaurant: {
        name: opts.name ?? 'Mon Resto Test',
        subscription_tier: opts.subscription_tier ?? 'starter',
        subscription_status: opts.subscription_status ?? 'active',
      },
    },
  })
}

/**
 * Déclenche le bouton de suppression et confirme les deux Alerts successives.
 * Simule le comportement utilisateur : pression sur "Supprimer mon compte"
 * → pression sur "Je comprends, continuer" → pression sur "Supprimer définitivement".
 */
function triggerDeleteFlow() {
  // Niveau 1 : pression sur le bouton "Supprimer mon compte"
  const deleteBtn = screen.getByText('Supprimer mon compte')
  fireEvent.press(deleteBtn)

  // Récupérer les boutons de l'Alert niveau 1 et appuyer sur "Je comprends, continuer"
  const level1Call = (Alert.alert as jest.Mock).mock.calls[0]
  const level1Buttons = level1Call[2] as Array<{ text: string; onPress?: () => void }>
  const continueBtn = level1Buttons.find((b) => b.text === 'Je comprends, continuer')
  continueBtn?.onPress?.()

  // Récupérer les boutons de l'Alert niveau 2 et appuyer sur "Supprimer définitivement"
  const level2Call = (Alert.alert as jest.Mock).mock.calls[1]
  const level2Buttons = level2Call[2] as Array<{ text: string; onPress?: () => void }>
  const confirmBtn = level2Buttons.find((b) => b.text === 'Supprimer définitivement')
  confirmBtn?.onPress?.()
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
  setupRestaurant()
})

// ---------------------------------------------------------------------------
// Groupe 1 — Affichage des données réelles
// ---------------------------------------------------------------------------

describe('Settings — Affichage des données réelles', () => {
  it('affiche le nom du restaurant depuis useRestaurant (pas mock data)', () => {
    // Prépare un restaurant avec un nom spécifique
    setupRestaurant({ name: 'Mon Resto', subscription_tier: 'growth', subscription_status: 'active' })

    render(<SettingsScreen />)

    // Le nom doit être visible depuis les données réelles
    expect(screen.getByText('Mon Resto')).toBeTruthy()
  })

  it('affiche le plan du restaurant depuis useRestaurant', () => {
    setupRestaurant({ name: 'Test', subscription_tier: 'growth', subscription_status: 'active' })

    render(<SettingsScreen />)

    // "Plan Growth" doit être affiché (le label Growth correspond à subscription_tier: 'growth')
    expect(screen.getByText('Plan Growth')).toBeTruthy()
  })

  it("affiche l'état \"Actif\" quand subscription_status === 'active'", () => {
    setupRestaurant({ subscription_status: 'active' })

    render(<SettingsScreen />)

    expect(screen.getByText('Actif')).toBeTruthy()
  })

  it("affiche l'état \"Inactif\" quand subscription_status !== 'active'", () => {
    setupRestaurant({ subscription_status: 'trial' })

    render(<SettingsScreen />)

    expect(screen.getByText('Inactif')).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// Groupe 2 — Zone dangereuse — présence
// ---------------------------------------------------------------------------

describe('Settings — Zone dangereuse — présence des éléments', () => {
  it('affiche le bouton "Supprimer mon compte"', () => {
    render(<SettingsScreen />)

    expect(screen.getByText('Supprimer mon compte')).toBeTruthy()
  })

  it('affiche la section "Zone dangereuse"', () => {
    render(<SettingsScreen />)

    expect(screen.getByText('Zone dangereuse')).toBeTruthy()
  })

  it('affiche le bouton "Se déconnecter"', () => {
    render(<SettingsScreen />)

    expect(screen.getByText('Se déconnecter')).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// Groupe 3 — Flux de suppression — confirmation
// ---------------------------------------------------------------------------

describe('Settings — Flux de suppression — confirmation', () => {
  it('cliquer sur "Supprimer mon compte" ouvre une Alert de confirmation (niveau 1)', () => {
    render(<SettingsScreen />)

    fireEvent.press(screen.getByText('Supprimer mon compte'))

    // Alert.alert doit avoir été appelé avec un titre contenant "Supprimer"
    expect(Alert.alert).toHaveBeenCalledTimes(1)
    const [title] = (Alert.alert as jest.Mock).mock.calls[0]
    expect(title).toMatch(/Supprimer/i)
  })

  it("l'Alert de niveau 1 a un bouton \"Annuler\" et un bouton de continuation", () => {
    render(<SettingsScreen />)

    fireEvent.press(screen.getByText('Supprimer mon compte'))

    const buttons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{ text: string }>
    const textes = buttons.map((b) => b.text)

    expect(textes).toContain('Annuler')
    expect(textes).toContain('Je comprends, continuer')
  })

  it("annuler depuis l'Alert ne déclenche PAS l'appel API delete", () => {
    render(<SettingsScreen />)

    // Pression sur le bouton principal
    fireEvent.press(screen.getByText('Supprimer mon compte'))

    // Récupère et presse le bouton "Annuler" de l'Alert niveau 1
    const level1Buttons = (Alert.alert as jest.Mock).mock.calls[0][2] as Array<{
      text: string
      onPress?: () => void
    }>
    const cancelBtn = level1Buttons.find((b) => b.text === 'Annuler')
    // Le bouton Annuler n'a pas d'onPress (style cancel) — on vérifie que l'API n'est pas appelée
    cancelBtn?.onPress?.()

    expect(api.delete).not.toHaveBeenCalled()
  })
})

// ---------------------------------------------------------------------------
// Groupe 4 — Flux de suppression — exécution
// ---------------------------------------------------------------------------

describe('Settings — Flux de suppression — exécution', () => {
  it("confirmer la suppression appelle api.delete('/auth/me')", async () => {
    // L'API retourne un succès
    ;(api.delete as jest.Mock).mockResolvedValue({})
    mockSignOut.mockResolvedValue(undefined)

    render(<SettingsScreen />)

    await act(async () => {
      triggerDeleteFlow()
    })

    await waitFor(() => {
      expect(api.delete).toHaveBeenCalledWith('/auth/me')
    })
  })

  it("après succès de delete, signOut est appelé", async () => {
    ;(api.delete as jest.Mock).mockResolvedValue({})
    mockSignOut.mockResolvedValue(undefined)

    render(<SettingsScreen />)

    await act(async () => {
      triggerDeleteFlow()
    })

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1)
    })
  })

  it("après succès de delete et signOut, router.replace('/(auth)/login') est appelé", async () => {
    ;(api.delete as jest.Mock).mockResolvedValue({})
    mockSignOut.mockResolvedValue(undefined)

    render(<SettingsScreen />)

    await act(async () => {
      triggerDeleteFlow()
    })

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/(auth)/login')
    })
  })

  it("si api.delete échoue, une Alert d'erreur est affichée et signOut N'est PAS appelé", async () => {
    // L'API échoue
    ;(api.delete as jest.Mock).mockRejectedValue(new Error('Serveur indisponible'))

    render(<SettingsScreen />)

    await act(async () => {
      triggerDeleteFlow()
    })

    await waitFor(() => {
      // Alert a été appelée au moins une fois supplémentaire pour l'erreur
      expect(Alert.alert).toHaveBeenCalledWith(
        'Erreur',
        'Impossible de supprimer le compte : Serveur indisponible',
        [{ text: 'OK' }],
      )
    })

    // signOut ne doit PAS avoir été appelé
    expect(mockSignOut).not.toHaveBeenCalled()
  })
})
