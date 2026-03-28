/**
 * Tests exhaustifs — Écran Statistiques (StatsScreen)
 *
 * Vérifie :
 *   - La terminologie "CA GÉNÉRÉ" (et non "REVENUS GÉNÉRÉS")
 *   - Les cards séparées Réservations / Commandes avec leurs counts
 *   - L'absence de la card "Actions"
 *   - La section résumé avec "CA généré"
 *   - Le sélecteur de période (4 périodes, défaut "30 j")
 */

import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react-native'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}))

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(),
  useMutation: jest.fn(),
  useQueryClient: jest.fn(() => ({ invalidateQueries: jest.fn() })),
}))

jest.mock('../../hooks/useStats', () => ({
  useStats: jest.fn(),
}))

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}))

jest.mock('lucide-react-native', () => ({
  Clock: () => null,
  TrendingUp: () => null,
  Phone: () => null,
  Users: () => null,
  Share2: () => null,
  CalendarCheck: () => null,
  ShoppingBag: () => null,
  AlertCircle: () => null,
}))

// Mock du composant Card — rend les enfants directement dans une View
jest.mock('../../components/ui/Card', () => {
  const React = require('react')
  const { View } = require('react-native')
  return {
    Card: ({ children, style }: { children: React.ReactNode; style?: object }) =>
      React.createElement(View, { style }, children),
  }
})

// Mock de SkeletonLoader
jest.mock('../../components/ui/SkeletonLoader', () => ({
  SkeletonList: () => null,
}))

// Mock d'ErrorRetry
jest.mock('../../components/ui/ErrorRetry', () => {
  const React = require('react')
  const { Text } = require('react-native')
  return {
    ErrorRetry: ({ message }: { message: string }) =>
      React.createElement(Text, null, message),
  }
})

// Mock des données statiques — valeurs neutres par défaut
jest.mock('../../lib/mock-data', () => ({
  mockStats: {
    calls: {
      total: 0,
      delta: 0,
      by_outcome: {},
      simultaneous_record: 0,
      simultaneous_record_date: '',
      simultaneous_occurrences: 0,
      lost_without_agent: 0,
    },
    reservations: { total: 0, revenue: 0 },
    orders: { total: 0, revenue: 0 },
    time_saved_hours: 0,
    roi_multiplier: 1,
    conversion_rate: 0,
    heatmap: [],
  },
}))

// ---------------------------------------------------------------------------
// Import après mocks
// ---------------------------------------------------------------------------

import { useStats } from '../../hooks/useStats'
import StatsScreen from '../../app/(app)/stats/index'

// ---------------------------------------------------------------------------
// Helper : configure useStats avec des données contrôlées
// ---------------------------------------------------------------------------

type PartialStats = {
  reservationsTotal?: number
  reservationsRevenue?: number
  ordersTotal?: number
  ordersRevenue?: number
  callsTotal?: number
  timeSavedHours?: number
  roiMultiplier?: number
  conversionRate?: number
}

function mockUseStats(overrides: PartialStats = {}) {
  ;(useStats as jest.Mock).mockReturnValue({
    data: {
      calls: {
        total: overrides.callsTotal ?? 0,
        delta: 0,
        by_outcome: {},
        simultaneous_record: 0,
        simultaneous_record_date: '',
        simultaneous_occurrences: 0,
        lost_without_agent: 0,
      },
      reservations: {
        total: overrides.reservationsTotal ?? 0,
        revenue: overrides.reservationsRevenue ?? 0,
      },
      orders: {
        total: overrides.ordersTotal ?? 0,
        revenue: overrides.ordersRevenue ?? 0,
      },
      time_saved_hours: overrides.timeSavedHours ?? 0,
      roi_multiplier: overrides.roiMultiplier ?? 1,
      conversion_rate: overrides.conversionRate ?? 0,
      heatmap: [],
    },
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  })
}

// ---------------------------------------------------------------------------
// Nettoyage entre tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
})

// ---------------------------------------------------------------------------
// Groupe 1 — Label section revenus
// ---------------------------------------------------------------------------

describe('Groupe 1 — Label section revenus', () => {
  it('affiche "CA GÉNÉRÉ" comme label de section', () => {
    mockUseStats()

    render(<StatsScreen />)

    // Le label de section doit afficher exactement "CA GÉNÉRÉ"
    expect(screen.getByText('CA GÉNÉRÉ')).toBeTruthy()
  })

  it('n\'affiche PAS "REVENUS GÉNÉRÉS"', () => {
    mockUseStats()

    render(<StatsScreen />)

    // L'ancienne terminologie ne doit plus apparaître
    expect(screen.queryByText('REVENUS GÉNÉRÉS')).toBeNull()
  })

  it('n\'affiche PAS "Revenus générés" (insensible à la casse)', () => {
    mockUseStats()

    render(<StatsScreen />)

    // Vérification avec regex insensible à la casse
    expect(screen.queryByText(/revenus générés/i)).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// Groupe 2 — Cards séparées Réservations / Commandes
// ---------------------------------------------------------------------------

describe('Groupe 2 — Cards séparées Réservations / Commandes', () => {
  it('affiche une card "Réservations" avec le count de réservations', () => {
    mockUseStats({ reservationsTotal: 42 })

    render(<StatsScreen />)

    // Le count 42 doit être visible (section VOLUME ET CONVERSION)
    expect(screen.getAllByText('42').length).toBeGreaterThan(0)
    // Le label "Réservations" doit être présent
    expect(screen.getAllByText('Réservations').length).toBeGreaterThan(0)
  })

  it('affiche une card "Commandes" avec le count de commandes', () => {
    mockUseStats({ ordersTotal: 17 })

    render(<StatsScreen />)

    // Le count 17 doit être visible
    expect(screen.getAllByText('17').length).toBeGreaterThan(0)
    // Le label "Commandes" doit être présent
    expect(screen.getAllByText('Commandes').length).toBeGreaterThan(0)
  })

  it('n\'affiche PAS le label "Actions"', () => {
    mockUseStats()

    render(<StatsScreen />)

    // L'ancienne card "Actions" (fusionnée) ne doit plus exister
    expect(screen.queryByText('Actions')).toBeNull()
  })

  it('les deux cards Réservations et Commandes sont présentes simultanément', () => {
    mockUseStats({ reservationsTotal: 42, ordersTotal: 17 })

    render(<StatsScreen />)

    // Les deux labels doivent coexister dans le rendu
    expect(screen.getAllByText('Réservations').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Commandes').length).toBeGreaterThan(0)
  })

  it('la card Réservations affiche 0 quand il n\'y a pas de réservations', () => {
    mockUseStats({ reservationsTotal: 0 })

    render(<StatsScreen />)

    // Le label doit rester visible même avec un count nul
    expect(screen.getAllByText('Réservations').length).toBeGreaterThan(0)
  })

  it('la card Commandes affiche 0 quand il n\'y a pas de commandes', () => {
    mockUseStats({ ordersTotal: 0 })

    render(<StatsScreen />)

    // Le label doit rester visible même avec un count nul
    expect(screen.getAllByText('Commandes').length).toBeGreaterThan(0)
  })
})

// ---------------------------------------------------------------------------
// Groupe 3 — Cohérence du résumé
// ---------------------------------------------------------------------------

describe('Groupe 3 — Cohérence du résumé', () => {
  it('le résumé affiche "CA généré" (et non Revenus)', () => {
    mockUseStats()

    render(<StatsScreen />)

    // Dans la section résumé (bas de page), le label est "CA généré"
    expect(screen.getByText('CA généré')).toBeTruthy()
  })

  it('le total CA est la somme reservations.revenue + orders.revenue', () => {
    // réservations : 1200€, commandes : 800€ → total : 2000€
    mockUseStats({ reservationsRevenue: 1200, ordersRevenue: 800 })

    render(<StatsScreen />)

    // Le total 2000 doit apparaître (affiché comme "2000€" ou "2000")
    expect(screen.getAllByText('2000€').length).toBeGreaterThan(0)
  })
})

// ---------------------------------------------------------------------------
// Groupe 4 — Sélecteur de période
// ---------------------------------------------------------------------------

describe('Groupe 4 — Sélecteur de période', () => {
  it('affiche les 4 périodes disponibles : 7 j, 30 j, 3 mois, Tout', () => {
    mockUseStats()

    render(<StatsScreen />)

    // Les 4 labels de période doivent être présents
    expect(screen.getByText('7 j')).toBeTruthy()
    expect(screen.getByText('30 j')).toBeTruthy()
    expect(screen.getByText('3 mois')).toBeTruthy()
    expect(screen.getByText('Tout')).toBeTruthy()
  })

  it('la période "30 j" est active par défaut', () => {
    mockUseStats()

    render(<StatsScreen />)

    // useStats doit avoir été appelé avec '30d' (période par défaut)
    expect(useStats).toHaveBeenCalledWith('30d')
  })

  it('cliquer sur "7 j" change la période active', () => {
    // Premier appel en '30d', puis rerender avec '7d' après le clic
    ;(useStats as jest.Mock)
      .mockReturnValueOnce({
        data: null,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      })
      .mockReturnValue({
        data: null,
        isLoading: false,
        isError: false,
        refetch: jest.fn(),
      })

    render(<StatsScreen />)

    // Cliquer sur le bouton "7 j"
    fireEvent.press(screen.getByText('7 j'))

    // useStats doit avoir été rappelé avec '7d'
    expect(useStats).toHaveBeenCalledWith('7d')
  })
})
