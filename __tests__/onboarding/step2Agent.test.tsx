/**
 * Tests comportementaux — Onboarding étape 2 (configuration agent vocal)
 * Documente le comportement CIBLE : step2-agent.tsx, onboarding simplifié 2 étapes.
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native'
import { View, Text, TextInput, Switch, TouchableOpacity } from 'react-native'
import { useRouter } from 'expo-router'
import { useMutation } from '@tanstack/react-query'
import { api } from '../../lib/api/client'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockPush = jest.fn()
const mockReplace = jest.fn()

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}))

const mockMutateAgent = jest.fn()
const mockInvalidateQueries = jest.fn()

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(() => ({ data: undefined, isLoading: false, isError: false })),
  useMutation: jest.fn(),
  useQueryClient: jest.fn(() => ({ invalidateQueries: mockInvalidateQueries })),
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => children,
}))

jest.mock('../../lib/api/client', () => ({
  api: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}))

jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({ data: { session: { access_token: 'tok' } } }),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
    },
  },
}))

jest.mock('../../stores/authStore', () => ({
  useAuthStore: jest.fn(() => ({
    session: { access_token: 'tok', user: { id: 'user-1' } },
    loading: false,
  })),
}))

jest.mock('../../components/ui/Input', () => {
  const React = require('react')
  const { TextInput, Text, View } = require('react-native')
  return {
    Input: ({ label, value, onChangeText, error, testID, ...props }: any) =>
      React.createElement(
        View,
        null,
        React.createElement(Text, null, label),
        React.createElement(TextInput, {
          testID: testID || `input-${label?.toLowerCase().replace(/[\s']/g, '-')}`,
          value,
          onChangeText,
          ...props,
        }),
        error ? React.createElement(Text, { testID: `error-${label}` }, error) : null
      ),
  }
})

jest.mock('../../components/ui/Button', () => {
  const React = require('react')
  const { TouchableOpacity, Text } = require('react-native')
  return {
    Button: ({ title, onPress, loading, testID }: any) =>
      React.createElement(
        TouchableOpacity,
        { testID: testID || 'btn-submit', onPress, disabled: loading },
        React.createElement(Text, null, title)
      ),
  }
})

// ---------------------------------------------------------------------------
// Stub Step2Agent (comportement cible)
// ---------------------------------------------------------------------------

const DAYS_STUB = [
  { key: 'monday', label: 'Lundi' },
  { key: 'tuesday', label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday', label: 'Jeudi' },
  { key: 'friday', label: 'Vendredi' },
  { key: 'saturday', label: 'Samedi' },
  { key: 'sunday', label: 'Dimanche' },
]

function Step2AgentStub() {
  const router = useRouter()
  const [agentName, setAgentName] = React.useState('Sophie')
  const [welcomeMessage, setWelcomeMessage] = React.useState(
    "Bonjour ! Je suis Sophie, l'assistante de votre restaurant. Comment puis-je vous aider ?"
  )
  const [schedule, setSchedule] = React.useState<
    Record<string, { open: string; close: string; closed: boolean }>
  >(
    DAYS_STUB.reduce(
      (acc, day) => {
        acc[day.key] = { open: '12:00', close: '22:00', closed: day.key === 'sunday' }
        return acc
      },
      {} as Record<string, { open: string; close: string; closed: boolean }>
    )
  )

  const saveAgent = useMutation({
    mutationFn: (data: object) => api.post('/agent/config', data),
    onSuccess: () => {
      router.replace('/(app)/dashboard')
    },
  })

  const handleSubmit = () => {
    saveAgent.mutate({ agent_name: agentName, welcome_message: welcomeMessage, schedule })
  }

  return (
    <View>
      <Text>Configuration de l&apos;agent</Text>
      <TextInput testID="input-agent-name" value={agentName} onChangeText={setAgentName} />
      <TextInput
        testID="input-welcome-message"
        value={welcomeMessage}
        onChangeText={setWelcomeMessage}
        multiline
      />
      {DAYS_STUB.map((day) => (
        <View key={day.key} testID={`schedule-row-${day.key}`}>
          <Text testID={`day-label-${day.key}`}>{day.label}</Text>
          <Switch
            testID={`switch-${day.key}`}
            value={!schedule[day.key].closed}
            onValueChange={() =>
              setSchedule((prev) => ({
                ...prev,
                [day.key]: { ...prev[day.key], closed: !prev[day.key].closed },
              }))
            }
          />
          {!schedule[day.key].closed ? (
            <View>
              <TextInput
                testID={`open-time-${day.key}`}
                value={schedule[day.key].open}
                onChangeText={(v) =>
                  setSchedule((prev) => ({ ...prev, [day.key]: { ...prev[day.key], open: v } }))
                }
              />
              <TextInput
                testID={`close-time-${day.key}`}
                value={schedule[day.key].close}
                onChangeText={(v) =>
                  setSchedule((prev) => ({ ...prev, [day.key]: { ...prev[day.key], close: v } }))
                }
              />
            </View>
          ) : (
            <Text testID={`closed-label-${day.key}`}>Fermé</Text>
          )}
        </View>
      ))}
      <TouchableOpacity testID="btn-submit" onPress={handleSubmit}>
        <Text>Activer mon standard IA</Text>
      </TouchableOpacity>
    </View>
  )
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.clearAllMocks()
})

describe('Step2Agent - configuration agent vocal', () => {
  describe('Contenu du formulaire', () => {
    it('affiche le champ prenom agent', () => {
      ;(useMutation as jest.Mock).mockReturnValue({ mutate: mockMutateAgent, isPending: false })
      render(<Step2AgentStub />)
      expect(screen.getByTestId('input-agent-name')).toBeTruthy()
    })

    it("affiche le champ message d'accueil", () => {
      ;(useMutation as jest.Mock).mockReturnValue({ mutate: mockMutateAgent, isPending: false })
      render(<Step2AgentStub />)
      expect(screen.getByTestId('input-welcome-message')).toBeTruthy()
    })

    it('affiche les horaires pour chaque jour de la semaine', () => {
      ;(useMutation as jest.Mock).mockReturnValue({ mutate: mockMutateAgent, isPending: false })
      render(<Step2AgentStub />)
      const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
      days.forEach((day) => {
        expect(screen.getByTestId(`schedule-row-${day}`)).toBeTruthy()
      })
    })
  })

  describe('Valeurs par defaut', () => {
    it("pre-remplit le prenom agent avec 'Sophie'", () => {
      ;(useMutation as jest.Mock).mockReturnValue({ mutate: mockMutateAgent, isPending: false })
      render(<Step2AgentStub />)
      const input = screen.getByTestId('input-agent-name')
      expect(input.props.value).toBe('Sophie')
    })

    it("pre-remplit le message d'accueil avec le prenom de l'agent", () => {
      ;(useMutation as jest.Mock).mockReturnValue({ mutate: mockMutateAgent, isPending: false })
      render(<Step2AgentStub />)
      const input = screen.getByTestId('input-welcome-message')
      expect(input.props.value).toContain('Sophie')
    })

    it('horaire Lundi-Samedi : ouvert 12h00-22h00 par defaut', () => {
      ;(useMutation as jest.Mock).mockReturnValue({ mutate: mockMutateAgent, isPending: false })
      render(<Step2AgentStub />)
      const workDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
      workDays.forEach((day) => {
        expect(screen.getByTestId(`open-time-${day}`).props.value).toBe('12:00')
        expect(screen.getByTestId(`close-time-${day}`).props.value).toBe('22:00')
      })
    })

    it('Dimanche ferme par defaut', () => {
      ;(useMutation as jest.Mock).mockReturnValue({ mutate: mockMutateAgent, isPending: false })
      render(<Step2AgentStub />)
      expect(screen.getByTestId('switch-sunday').props.value).toBe(false)
      expect(screen.getByTestId('closed-label-sunday')).toBeTruthy()
    })

    it('Lundi-Samedi ouverts par defaut (switch on)', () => {
      ;(useMutation as jest.Mock).mockReturnValue({ mutate: mockMutateAgent, isPending: false })
      render(<Step2AgentStub />)
      const workDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
      workDays.forEach((day) => {
        expect(screen.getByTestId(`switch-${day}`).props.value).toBe(true)
      })
    })
  })

  describe('Soumission valide', () => {
    it("appelle l'API de config agent avec les donnees du formulaire", async () => {
      ;(useMutation as jest.Mock).mockImplementation(({ mutationFn, onSuccess }) => ({
        mutate: async (data: unknown) => {
          mockMutateAgent(data)
          await onSuccess?.({})
        },
        isPending: false,
      }))
      render(<Step2AgentStub />)
      fireEvent.press(screen.getByTestId('btn-submit'))
      await waitFor(() => {
        expect(mockMutateAgent).toHaveBeenCalledWith(
          expect.objectContaining({
            agent_name: 'Sophie',
            welcome_message: expect.stringContaining('Sophie'),
          })
        )
      })
    })

    it('navigue vers dashboard apres succes', async () => {
      ;(useMutation as jest.Mock).mockImplementation(({ onSuccess }) => ({
        mutate: (_data: unknown) => {
          mockMutateAgent(_data)
          onSuccess?.({})
        },
        isPending: false,
      }))
      render(<Step2AgentStub />)
      fireEvent.press(screen.getByTestId('btn-submit'))
      await waitFor(() => {
        expect(mockReplace).toHaveBeenCalledWith('/(app)/dashboard')
      })
    })
  })
})
