import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { Check, Lock, PauseCircle } from 'lucide-react-native'
import React, { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  AppState,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useCreateCheckout } from '../../hooks/useSubscription'
import { colors, radius, spacing } from '../../constants/theme'

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 79,
    calls: 200,
    highlighted: true,
    features: [
      'Standard IA 24h/24',
      'Réservations illimitées',
      '200 appels/mois inclus',
      'Support email',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 149,
    calls: 400,
    highlighted: false,
    features: [
      'Tout Starter',
      'Click & Collect',
      '400 appels/mois inclus',
      'Stats avancées',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 249,
    calls: 800,
    highlighted: false,
    features: [
      'Tout Growth',
      'Livraison',
      '800 appels/mois inclus',
      'Account manager',
    ],
  },
]

export default function PaywallScreen() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const createCheckout = useCreateCheckout()
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null)
  const appState = useRef(AppState.currentState)

  // Quand l'utilisateur revient de Stripe, on revalide le cache restaurant
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        queryClient.invalidateQueries({ queryKey: ['restaurant'] })
        queryClient.invalidateQueries({ queryKey: ['subscription'] })
        // index.tsx redirigera si le paiement a réussi
        router.replace('/')
      }
      appState.current = nextState
    })
    return () => sub.remove()
  }, [queryClient, router])

  const handleChoosePlan = async (tier: string) => {
    setLoadingPlan(tier)
    try {
      const data = await createCheckout.mutateAsync(tier)
      const url = (data as { url: string }).url
      if (url) {
        await Linking.openURL(url)
      }
    } catch {
      Alert.alert(
        'Erreur',
        'Impossible d\'ouvrir la page de paiement. Réessayez.',
      )
    } finally {
      setLoadingPlan(null)
    }
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.iconWrapper}>
          <PauseCircle size={36} color={colors.error} />
        </View>
        <Text style={styles.title}>Votre essai a expiré</Text>
        <Text style={styles.subtitle}>Votre agent vocal est en pause.</Text>
        <View style={styles.dataBadge}>
          <Lock size={12} color={colors.success} />
          <Text style={styles.dataBadgeText}>Vos données sont conservées</Text>
        </View>
      </View>

      {/* Plans */}
      <Text style={styles.sectionTitle}>Choisissez votre plan</Text>

      {PLANS.map((plan) => (
        <View
          key={plan.id}
          style={[styles.planCard, plan.highlighted && styles.planCardHighlighted]}
        >
          {plan.highlighted && (
            <View style={styles.recommendedBadge}>
              <Text style={styles.recommendedText}>Recommandé</Text>
            </View>
          )}

          <View style={styles.planHeader}>
            <Text style={[styles.planName, plan.highlighted && styles.planNameHighlighted]}>
              {plan.name}
            </Text>
            <View style={styles.planPriceRow}>
              <Text style={[styles.planPrice, plan.highlighted && styles.planPriceHighlighted]}>
                {plan.price}€
              </Text>
              <Text style={styles.planPriceSuffix}>/mois</Text>
            </View>
          </View>

          <View style={styles.features}>
            {plan.features.map((f) => (
              <View key={f} style={styles.featureRow}>
                <Check
                  size={14}
                  color={plan.highlighted ? colors.primary : colors.success}
                />
                <Text style={styles.featureText}>{f}</Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.ctaBtn, plan.highlighted && styles.ctaBtnHighlighted]}
            onPress={() => handleChoosePlan(plan.id)}
            disabled={loadingPlan !== null}
          >
            {loadingPlan === plan.id ? (
              <ActivityIndicator
                size="small"
                color={plan.highlighted ? colors.white : colors.primary}
              />
            ) : (
              <Text
                style={[styles.ctaBtnText, plan.highlighted && styles.ctaBtnTextHighlighted]}
              >
                Choisir ce plan →
              </Text>
            )}
          </TouchableOpacity>
        </View>
      ))}

      <Text style={styles.footer}>
        Sans engagement · Résiliable à tout moment
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  iconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  dataBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.successLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    marginTop: spacing.xs,
  },
  dataBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.success,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  planCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  planCardHighlighted: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceElevated,
  },
  recommendedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.3,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  planName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  planNameHighlighted: {
    color: colors.textPrimary,
  },
  planPriceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  planPrice: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  planPriceHighlighted: {
    color: colors.primary,
  },
  planPriceSuffix: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 4,
  },
  features: {
    gap: 6,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  featureText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  ctaBtn: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  ctaBtnHighlighted: {
    backgroundColor: colors.primary,
  },
  ctaBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  ctaBtnTextHighlighted: {
    color: colors.white,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
})
