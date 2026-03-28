import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import { Check } from 'lucide-react-native'
import { Button } from '../../../components/ui/Button'
import { colors, spacing, radius, shadows } from '../../../constants/theme'
import { useCreateCheckout } from '../../../hooks/useSubscription'

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: 79,
    calls: 200,
    features: [
      'Standard IA 24h/24',
      'Prise de réservations',
      'Informations menu',
      'Tableau de bord',
      'Support par email',
    ],
    highlight: false,
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 149,
    calls: 400,
    features: [
      'Tout Starter inclus',
      'Prise de commandes',
      'Intégration Google Calendar',
      'Statistiques avancées',
      'Setup personnalisé',
      'Support prioritaire',
    ],
    highlight: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 249,
    calls: 800,
    features: [
      'Tout Growth inclus',
      'Plusieurs assistants',
      'Rapport mensuel détaillé',
      'Intégration POS',
      'Account manager dédié',
      'SLA 99.9%',
    ],
    highlight: false,
  },
]

export default function Step2SubscriptionScreen() {
  const router = useRouter()
  const [selectedPlan, setSelectedPlan] = useState('growth')
  const createCheckout = useCreateCheckout()

  const handleContinue = async () => {
    try {
      const result = await createCheckout.mutateAsync(selectedPlan)
      // Ouvre Stripe Checkout — après paiement, Stripe redirige vers l'app
      // index.tsx prendra la relève en récupérant le statut depuis l'API
      await Linking.openURL(result.url)
    } catch {
      Alert.alert('Erreur', 'Impossible d\'ouvrir la page de paiement. Réessayez.')
    }
  }

  const handleSkip = () => {
    // L'utilisateur reporte le choix du plan — il restera sur step2 au prochain login
    // jusqu'à ce qu'il souscrive. Redirige vers dashboard (accès limité).
    router.replace('/(app)/dashboard')
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <Text style={styles.title}>Choisissez votre plan</Text>
      <Text style={styles.subtitle}>
        Essayez gratuitement pendant 14 jours. Aucun débit pendant la période d'essai.
      </Text>

      <View style={styles.plansContainer}>
        {plans.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={[
              styles.planCard,
              selectedPlan === plan.id && styles.planCardSelected,
              plan.highlight && styles.planCardHighlighted,
            ]}
            onPress={() => setSelectedPlan(plan.id)}
            activeOpacity={0.85}
          >
            {plan.highlight && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularBadgeText}>⭐ Populaire</Text>
              </View>
            )}

            <View style={styles.planHeader}>
              <Text
                style={[
                  styles.planName,
                  plan.highlight && styles.planNameHighlighted,
                ]}
              >
                {plan.name}
              </Text>
              <View style={styles.priceRow}>
                <Text
                  style={[
                    styles.planPrice,
                    plan.highlight && styles.planPriceHighlighted,
                  ]}
                >
                  {plan.price}€
                </Text>
                <Text style={styles.pricePer}>/mois</Text>
              </View>
              <Text
                style={[
                  styles.callsText,
                  plan.highlight && styles.callsTextHighlighted,
                ]}
              >
                {plan.calls} appels inclus
              </Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.featuresList}>
              {plan.features.map((feature) => (
                <View key={feature} style={styles.featureRow}>
                  <Check
                    size={14}
                    color={plan.highlight ? colors.primary : colors.success}
                    style={styles.checkIcon}
                  />
                  <Text
                    style={[
                      styles.featureText,
                      plan.highlight && styles.featureTextHighlighted,
                    ]}
                  >
                    {feature}
                  </Text>
                </View>
              ))}
            </View>

            {selectedPlan === plan.id && (
              <View style={styles.selectedIndicator}>
                <Check size={16} color="#FFFFFF" />
                <Text style={styles.selectedText}>Sélectionné</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.trialInfo}>
        <Text style={styles.trialTitle}>🎉 Essai gratuit 14 jours</Text>
        <Text style={styles.trialText}>
          Une carte bancaire est requise pour démarrer l'essai, mais aucun débit
          ne sera effectué pendant 14 jours. Annulez à tout moment.
        </Text>
      </View>

      <Button
        title={`Commencer avec ${plans.find((p) => p.id === selectedPlan)?.name} →`}
        onPress={handleContinue}
        loading={createCheckout.isPending}
        fullWidth
        style={styles.ctaBtn}
      />

      <TouchableOpacity onPress={handleSkip}>
        <Text style={styles.skipLink}>Passer pour l'instant (accès limité)</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    marginBottom: spacing.lg,
  },
  plansContainer: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.border,
    ...shadows.sm,
  },
  planCardSelected: {
    borderColor: colors.primary,
  },
  planCardHighlighted: {
    backgroundColor: '#FFF8F5',
    borderColor: colors.primary,
  },
  popularBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  popularBadgeText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '600',
  },
  planHeader: {
    marginBottom: spacing.md,
  },
  planName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  planNameHighlighted: {
    color: colors.primary,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  planPrice: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  planPriceHighlighted: {
    color: colors.primary,
  },
  pricePer: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  callsText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  callsTextHighlighted: {
    color: colors.primaryDark,
    fontWeight: '500',
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  featuresList: {
    gap: spacing.xs + 2,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkIcon: {
    marginRight: spacing.sm,
  },
  featureText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  featureTextHighlighted: {
    color: colors.textPrimary,
  },
  selectedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  selectedText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  trialInfo: {
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#C6F6D5',
  },
  trialTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#276749',
    marginBottom: spacing.xs,
  },
  trialText: {
    fontSize: 13,
    color: '#2F855A',
    lineHeight: 19,
  },
  ctaBtn: { marginBottom: spacing.md },
  skipLink: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: 14,
    paddingVertical: spacing.sm,
    textDecorationLine: 'underline',
  },
})
