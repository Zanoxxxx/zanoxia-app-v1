/**
 * Tests comportementaux — Inscription simplifiée (register.tsx)
 *
 * Vérifie : structure du formulaire (4 champs), validation,
 * appel API POST /auth/register, écran de succès, renvoi email.
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react-native'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockReplace = jest.fn()
const mockBack = jest.fn()
const mockPush = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, back: mockBack }),
}))

// mockApiPost est défini après le mock pour capturer la bonne instance
jest.mock('../../lib/api/client', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
  },
}))

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      resend: jest.fn().mockResolvedValue({ error: null }),
      signUp: jest.fn(),
    },
  },
}))

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}))

// Mocks des icônes lucide (Eye, EyeOff utilisés dans Input)
jest.mock('lucide-react-native', () => ({
  Eye: () => null,
  EyeOff: () => null,
}))

jest.mock('../../constants/config', () => ({
  API_URL: 'http://localhost:3000',
}))

// ---------------------------------------------------------------------------
// Import du composant sous test et des mocks
// ---------------------------------------------------------------------------

import RegisterScreen from '../../app/(auth)/register'
import { api } from '../../lib/api/client'
import { supabase } from '../../lib/supabase'

// Références typées vers les fonctions mockées pour les assertions
const mockApiPost = api.post as jest.Mock
const mockResend = supabase.auth.resend as jest.Mock
const mockSignUp = supabase.auth.signUp as jest.Mock

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Remplit et soumet le formulaire avec les valeurs fournies */
async function remplirEtSoumettre(opts: {
  email?: string
  password?: string
  restaurantName?: string
  phone?: string
}) {
  const { email = '', password = '', restaurantName = '', phone = '' } = opts

  if (restaurantName) {
    const input = screen.getByPlaceholderText('Chez Marcel')
    fireEvent.changeText(input, restaurantName)
  }
  if (phone) {
    const input = screen.getByPlaceholderText('+33 1 23 45 67 89')
    fireEvent.changeText(input, phone)
  }
  if (email) {
    const input = screen.getByPlaceholderText('chef@monrestaurant.com')
    fireEvent.changeText(input, email)
  }
  if (password) {
    const input = screen.getByPlaceholderText('••••••••')
    fireEvent.changeText(input, password)
  }

  const bouton = screen.getByText('Créer mon compte')
  await act(async () => {
    fireEvent.press(bouton)
  })
}

/** Données valides par défaut */
const VALID = {
  email: 'chef@restaurant.com',
  password: 'motdepasse123',
  restaurantName: 'Chez Marcel',
  phone: '+33123456789',
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
  // Réinitialiser les résolutions après clearAllMocks
  mockApiPost.mockResolvedValue({ data: { message: 'ok' } })
  mockResend.mockResolvedValue({ error: null })
})

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Inscription simplifiée — register.tsx', () => {
  // -------------------------------------------------------------------------
  // Groupe 1 — Structure du formulaire (4 champs)
  // -------------------------------------------------------------------------

  describe('Groupe 1 — Structure du formulaire (4 champs)', () => {
    it('affiche le champ "Adresse email"', () => {
      render(<RegisterScreen />)
      expect(screen.getByText('Adresse email')).toBeTruthy()
    })

    it('affiche le champ "Mot de passe"', () => {
      render(<RegisterScreen />)
      expect(screen.getByText('Mot de passe')).toBeTruthy()
    })

    it('affiche le champ "Nom du restaurant"', () => {
      render(<RegisterScreen />)
      expect(screen.getByText('Nom du restaurant')).toBeTruthy()
    })

    it('affiche le champ "Téléphone principal"', () => {
      render(<RegisterScreen />)
      expect(screen.getByText('Téléphone principal')).toBeTruthy()
    })

    it('n\'affiche PAS de champ "Prénom"', () => {
      render(<RegisterScreen />)
      // Le champ "Prénom de l'agent" n'est pas un champ du formulaire d'inscription
      expect(screen.queryByText(/^prénom$/i)).toBeNull()
    })

    it('n\'affiche PAS de champ "Nom" (nom de famille)', () => {
      render(<RegisterScreen />)
      // Aucun champ pour le nom de famille dans le formulaire simplifié
      expect(screen.queryByText(/^nom$/i)).toBeNull()
    })

    it('n\'affiche PAS de champ "Confirmer le mot de passe"', () => {
      render(<RegisterScreen />)
      expect(screen.queryByText(/confirmer le mot de passe/i)).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // Groupe 2 — Validation du formulaire
  // -------------------------------------------------------------------------

  describe('Groupe 2 — Validation du formulaire', () => {
    it('affiche une erreur si email invalide', async () => {
      render(<RegisterScreen />)
      await remplirEtSoumettre({
        email: 'invalid-email',
        password: 'motdepasse123',
        restaurantName: 'Chez Marcel',
        phone: '+33123456789',
      })
      await waitFor(() => {
        expect(screen.getByText('Adresse email invalide')).toBeTruthy()
      })
    })

    it('affiche une erreur si mot de passe < 8 caractères', async () => {
      render(<RegisterScreen />)
      await remplirEtSoumettre({
        email: VALID.email,
        password: '1234567',
        restaurantName: VALID.restaurantName,
        phone: VALID.phone,
      })
      await waitFor(() => {
        expect(
          screen.getByText('Le mot de passe doit contenir au moins 8 caractères')
        ).toBeTruthy()
      })
    })

    it('affiche une erreur si nom restaurant vide', async () => {
      render(<RegisterScreen />)
      // Ne pas remplir le nom du restaurant
      await remplirEtSoumettre({
        email: VALID.email,
        password: VALID.password,
        restaurantName: '',
        phone: VALID.phone,
      })
      await waitFor(() => {
        expect(
          screen.getByText('Nom du restaurant requis (min. 2 caractères)')
        ).toBeTruthy()
      })
    })

    it('affiche une erreur si téléphone invalide', async () => {
      render(<RegisterScreen />)
      await remplirEtSoumettre({
        email: VALID.email,
        password: VALID.password,
        restaurantName: VALID.restaurantName,
        phone: 'abc',
      })
      await waitFor(() => {
        // L'erreur peut être "Numéro de téléphone invalide" ou "Format de téléphone invalide"
        const erreur =
          screen.queryByText('Numéro de téléphone invalide') ??
          screen.queryByText('Format de téléphone invalide')
        expect(erreur).toBeTruthy()
      })
    })

    it('n\'affiche pas d\'erreur avec des données valides', async () => {
      render(<RegisterScreen />)
      await remplirEtSoumettre(VALID)
      await waitFor(() => {
        expect(screen.queryByText('Adresse email invalide')).toBeNull()
        expect(
          screen.queryByText('Le mot de passe doit contenir au moins 8 caractères')
        ).toBeNull()
      })
    })
  })

  // -------------------------------------------------------------------------
  // Groupe 3 — Appel à POST /auth/register
  // -------------------------------------------------------------------------

  describe('Groupe 3 — Appel à POST /auth/register', () => {
    it('appelle api.post(\'/auth/register\') avec les bons champs lors de la soumission', async () => {
      render(<RegisterScreen />)
      await remplirEtSoumettre(VALID)
      await waitFor(() => {
        expect(mockApiPost).toHaveBeenCalledWith('/auth/register', {
          email: VALID.email,
          password: VALID.password,
          restaurantName: VALID.restaurantName,
          phone: VALID.phone,
        })
      })
    })

    it('n\'appelle PAS supabase.auth.signUp directement lors de la soumission', async () => {
      render(<RegisterScreen />)
      await remplirEtSoumettre(VALID)
      await waitFor(() => {
        expect(mockApiPost).toHaveBeenCalled()
      })
      expect(mockSignUp).not.toHaveBeenCalled()
    })

    it('affiche l\'écran de succès "Vérifiez votre email" après une inscription réussie', async () => {
      mockApiPost.mockResolvedValueOnce({ data: { message: 'ok' } })
      render(<RegisterScreen />)
      await remplirEtSoumettre(VALID)
      await waitFor(() => {
        expect(screen.getByText('Vérifiez votre email')).toBeTruthy()
      })
    })

    it('affiche le bon email sur l\'écran de succès', async () => {
      mockApiPost.mockResolvedValueOnce({ data: { message: 'ok' } })
      render(<RegisterScreen />)
      await remplirEtSoumettre(VALID)
      await waitFor(() => {
        expect(screen.getByText(VALID.email)).toBeTruthy()
      })
    })
  })

  // -------------------------------------------------------------------------
  // Groupe 4 — Gestion des erreurs
  // -------------------------------------------------------------------------

  describe('Groupe 4 — Gestion des erreurs API', () => {
    it('affiche un message d\'erreur si l\'email est déjà utilisé (409)', async () => {
      // Simule une erreur 409 de l'API
      const erreur409 = { status: 409, message: 'Email déjà utilisé' }
      mockApiPost.mockRejectedValueOnce(erreur409)

      render(<RegisterScreen />)
      await remplirEtSoumettre(VALID)

      await waitFor(() => {
        expect(
          screen.getByText(
            'Un compte existe déjà avec cet email. Connectez-vous ou réinitialisez votre mot de passe.'
          )
        ).toBeTruthy()
      })
    })

    it('affiche une erreur générique si l\'API retourne une erreur inconnue', async () => {
      // Simule une erreur sans status connu
      mockApiPost.mockRejectedValueOnce({ message: undefined })

      render(<RegisterScreen />)
      await remplirEtSoumettre(VALID)

      await waitFor(() => {
        expect(
          screen.getByText('Une erreur inattendue est survenue. Réessayez.')
        ).toBeTruthy()
      })
    })
  })

  // -------------------------------------------------------------------------
  // Groupe 5 — Renvoi de l'email de confirmation
  // -------------------------------------------------------------------------

  describe('Groupe 5 — Renvoi de l\'email de confirmation', () => {
    /** Amène le composant à l'état "succès" */
    async function atteindrEcranSucces() {
      mockApiPost.mockResolvedValueOnce({ data: { message: 'ok' } })
      render(<RegisterScreen />)
      await remplirEtSoumettre(VALID)
      await waitFor(() => {
        expect(screen.getByText('Vérifiez votre email')).toBeTruthy()
      })
    }

    it('l\'écran de succès affiche un bouton "Renvoyer l\'email"', async () => {
      await atteindrEcranSucces()
      expect(
        screen.getByText("Renvoyer l'email de confirmation")
      ).toBeTruthy()
    })

    it('cliquer "Renvoyer l\'email" appelle supabase.auth.resend avec le bon email', async () => {
      await atteindrEcranSucces()
      const bouton = screen.getByText("Renvoyer l'email de confirmation")
      await act(async () => {
        fireEvent.press(bouton)
      })
      await waitFor(() => {
        expect(mockResend).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'signup',
            email: VALID.email,
          })
        )
      })
    })

    it('affiche une confirmation après renvoi réussi', async () => {
      mockResend.mockResolvedValueOnce({ error: null })
      await atteindrEcranSucces()
      const bouton = screen.getByText("Renvoyer l'email de confirmation")
      await act(async () => {
        fireEvent.press(bouton)
      })
      await waitFor(() => {
        expect(
          screen.getByText('Email renvoyé. Vérifiez votre boîte mail.')
        ).toBeTruthy()
      })
    })

    it('affiche une erreur si le renvoi échoue', async () => {
      mockResend.mockResolvedValueOnce({ error: new Error('rate limit') })
      await atteindrEcranSucces()
      const bouton = screen.getByText("Renvoyer l'email de confirmation")
      await act(async () => {
        fireEvent.press(bouton)
      })
      await waitFor(() => {
        expect(
          screen.getByText("Impossible de renvoyer l'email. Réessayez.")
        ).toBeTruthy()
      })
    })
  })
})
