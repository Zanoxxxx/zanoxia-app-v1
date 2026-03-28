import { ActivityIndicator, View } from 'react-native'
import { Redirect } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../stores/authStore'
import { api } from '../lib/api/client'
import type { RestaurantResponse } from '../types/api'
import { colors } from '../constants/theme'
import { isTrialExpired } from '../utils/trial'

/**
 * Point d'entrée unique V1 — routing guard.
 *
 * 1. Pas de session                  → login
 * 2. Pas de restaurant               → step1-info (onboarding)
 * 3. setup_completed_at null         → step2-agent (config agent)
 * 4. subscription_status = inactive  → step2-agent (trial non démarré, cas rare)
 * 5. Trial expiré / past_due         → paywall
 * 6. Tout OK (trial | active)        → dashboard
 */
export default function Index() {
  const { session, loading } = useAuthStore()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['restaurant'],
    queryFn: () => api.get<RestaurantResponse>('/restaurants/me'),
    enabled: !!session,
    retry: 2,
    retryDelay: 1000,
  })

  if (loading || (session && isLoading)) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />
  }

  if (isError || !data?.restaurant) {
    return <Redirect href="/(auth)/onboarding/step1-info" />
  }

  const { subscription_status, trial_ends_at, setup_completed_at } = data.restaurant

  // Setup non terminé → configurer l'agent
  if (!setup_completed_at) {
    return <Redirect href="/(auth)/onboarding/step2-agent" />
  }

  // Trial non démarré (cas rare — onboarding interrompu avant initializeTrial)
  if (subscription_status === 'inactive') {
    return <Redirect href="/(auth)/onboarding/step2-agent" />
  }

  // Trial expiré ou paiement échoué → paywall
  if (isTrialExpired(subscription_status, trial_ends_at) || subscription_status === 'past_due') {
    return <Redirect href="/(app)/paywall" />
  }

  return <Redirect href="/(app)/dashboard" />
}
