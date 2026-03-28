import React from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { ArrowLeft, Check } from 'lucide-react-native'
import { StatusBadge } from '../../../components/ui/StatusBadge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { TrialBannerV2 } from '../../../components/ui/TrialBannerV2'
import { colors, spacing, radius, shadows } from '../../../constants/theme'
import { useSubscription, useGetPortalUrl, useCreateCheckout } from '../../../hooks/useSubscription'
import { useRestaurant } from '../../../hooks/useRestaurant'

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 79,
    calls: 200,
    features: ['Standard IA 24h/24', 'Réservations', 'Informations menu', 'Support email'],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 149,
    calls: 400,
    features: ['Tout Starter', 'Commandes', 'Google Calendar', 'Stats avancées', 'Setup personnalisé'],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 249,
    calls: 800,
    features: ['Tout Growth', 'Multi-assistants', 'Intégration POS', 'Account manager'],
  },
]

const TIER_BADGE: Record<string, { label: string; variant: 'primary' | 'success' | 'warning' }> = {
  starter: { label: 'Starter', variant: 'primary' },
  growth: { label: 'Growth', variant: 'success' },
  premium: { label: 'Premium', variant: 'warning' },
}

export default function SubscriptionScreen() {
  const router = useRouter()
  const { data: subData } = useSubscription()
  const { data: restaurantData } = useRestaurant()
  const getPortalUrl = useGetPortalUrl()
  const createCheckout = useCreateCheckout()

  const sub = subData?.subscription
  const restaurant = restaurantData?.restaurant
  const tier = sub?.tier ?? restaurant?.subscription_tier ?? 'starter'
  const status = sub?.status ?? restaurant?.subscription_status ?? 'trial'
  const callsUsed = sub?.calls_used ?? restaurant?.monthly_calls_used ?? 0
  const callsIncluded = sub?.calls_included ?? restaurant?.monthly_calls_included ?? 200
  const trialEndsAt = sub?.trial_ends_at ?? restaurant?.trial_ends_at ?? null

  const quota = callsIncluded > 0 ? callsUsed / callsIncluded : 0
  const quotaPercent = Math.min(Math.round(quota * 100), 100)
  const tierBadge = TIER_BADGE[tier] ?? TIER_BADGE['starter']

  const openPortal = async () => {
    try {
      const result = await getPortalUrl.mutateAsync()
      Linking.openURL(result.url)
    } catch {
      Linking.openURL('https://billing.stripe.com')
    }
  }

  const startCheckout = async (planId: string) => {
    try {
      const result = await createCheckout.mutateAsync(planId)
      Linking.openURL(result.url)
    } catch {
      Alert.alert('Erreur', 'Impossible d\'ouvrir la page de paiement. Réessayez.')
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Abonnement</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Bandeau trial avec countdown */}
        {status === 'trial' && trialEndsAt && (
          <TrialBannerV2
            trialEndsAt={trialEndsAt}
            onPress={() => undefined}
          />
        )}

        {/* CTA "Activer mon plan" pour trial */}
        {status === 'trial' && (
          <View style={styles.activateBanner}>
            <Text style={styles.activateTitle}>Ajouter ma carte de paiement</Text>
            <Text style={styles.activateText}>
              Votre essai de 7 jours est gratuit. Aucun débit avant la fin — annulable à tout moment.
            </Text>
            <Button
              title="Activer mon plan Starter →"
              onPress={() => startCheckout('starter')}
              loading={createCheckout.isPending}
              fullWidth
              style={{ marginTop: spacing.sm }}
            />
          </View>
        )}

        {/* Current plan */}
        <Card shadow="sm">
          <View style={styles.currentPlanHeader}>
            <View>
              <Text style={styles.currentPlanLabel}>Plan actuel</Text>
              <Text style={styles.currentPlanName}>
                {PLANS.find((p) => p.id === tier)?.name}
              </Text>
            </View>
            <StatusBadge
              label={tierBadge.label}
              variant={tierBadge.variant}
            />
          </View>

          {/* Quota bar */}
          <View style={styles.quotaSection}>
            <View style={styles.quotaHeader}>
              <Text style={styles.quotaLabel}>Appels ce mois</Text>
              <Text style={styles.quotaCount}>
                {callsUsed} / {callsIncluded}
              </Text>
            </View>
            <View style={styles.quotaTrack}>
              <View
                style={[
                  styles.quotaFill,
                  {
                    width: `${quotaPercent}%`,
                    backgroundColor: quota >= 0.8 ? colors.warning : colors.primary,
                  },
                ]}
              />
            </View>
            <Text style={styles.quotaHint}>
              {callsIncluded - callsUsed} appels restants
            </Text>
          </View>

          <Button
            title="Gérer mon abonnement"
            onPress={openPortal}
            fullWidth
            style={{ marginTop: spacing.sm }}
          />
        </Card>

        {/* Plans comparison */}
        <Text style={styles.sectionTitle}>Comparer les plans</Text>
        {PLANS.map((plan) => {
          const isCurrent = plan.id === tier
          return (
            <View
              key={plan.id}
              style={[
                styles.planCard,
                isCurrent && styles.planCardCurrent,
              ]}
            >
              {isCurrent && (
                <View style={styles.currentBadge}>
                  <Text style={styles.currentBadgeText}>Plan actuel</Text>
                </View>
              )}
              <View style={styles.planHeader}>
                <Text style={[styles.planName, isCurrent && styles.planNameCurrent]}>
                  {plan.name}
                </Text>
                <View style={styles.priceRow}>
                  <Text
                    style={[styles.planPrice, isCurrent && styles.planPriceCurrent]}
                  >
                    {plan.price}€
                  </Text>
                  <Text style={styles.pricePer}>/mois</Text>
                </View>
                <Text style={styles.callsText}>{plan.calls} appels inclus</Text>
              </View>
              <View style={styles.featuresList}>
                {plan.features.map((f) => (
                  <View key={f} style={styles.featureRow}>
                    <Check
                      size={14}
                      color={isCurrent ? colors.primary : colors.success}
                    />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>
              {!isCurrent && (
                <Button
                  title={`Passer au plan ${plan.name}`}
                  variant="secondary"
                  size="sm"
                  onPress={openPortal}
                  fullWidth
                  style={{ marginTop: spacing.md }}
                />
              )}
            </View>
          )
        })}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  activateBanner: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.30)',
  },
  activateTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  activateText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { padding: spacing.xs },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  currentPlanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  currentPlanLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  currentPlanName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  quotaSection: {},
  quotaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  quotaLabel: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  quotaCount: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  quotaTrack: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  quotaFill: { height: '100%', borderRadius: 4 },
  quotaHint: { fontSize: 12, color: colors.textSecondary },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border,
    ...shadows.sm,
  },
  planCardCurrent: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  currentBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  currentBadgeText: { fontSize: 11, color: colors.primary, fontWeight: '700' },
  planHeader: { marginBottom: spacing.md },
  planName: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  planNameCurrent: { color: colors.primary },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  planPrice: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
  planPriceCurrent: { color: colors.primary },
  pricePer: { fontSize: 13, color: colors.textSecondary },
  callsText: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  featuresList: { gap: spacing.xs + 2 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  featureText: { fontSize: 13, color: colors.textSecondary },
})
