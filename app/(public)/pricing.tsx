import React from 'react'
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native'
import { useRouter } from 'expo-router'
import { ArrowLeft, Check, Lock } from 'lucide-react-native'
import { Button } from '../../components/ui/Button'
import { colors, spacing, radius, shadows } from '../../constants/theme'

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: 79,
    calls: 200,
    highlight: true,
    available: true,
    badge: 'Le plus populaire',
    features: [
      'Standard IA 24h/24',
      'Réservations automatiques',
      'Transfert d\'appels',
      'Support email',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: 149,
    calls: 400,
    highlight: false,
    available: false,
    badge: 'Bientôt disponible',
    features: [
      'Tout Starter',
      'Click & Collect',
      'Statistiques avancées',
      'Google Calendar',
      'Setup personnalisé',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 249,
    calls: 800,
    highlight: false,
    available: false,
    badge: 'Bientôt disponible',
    features: [
      'Tout Growth',
      'Multi-assistants',
      'Intégration POS',
      'Account manager dédié',
    ],
  },
]

export default function PricingScreen() {
  const router = useRouter()

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tarifs</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>7 jours gratuits, sans carte bancaire</Text>
          <Text style={styles.heroSubtitle}>
            Votre standard IA opérationnel en 5 minutes. Annulable à tout moment.
          </Text>
        </View>

        {/* Plan cards */}
        <View style={styles.plansContainer}>
          {plans.map((plan) => (
            <View
              key={plan.id}
              style={[
                styles.planCard,
                plan.highlight && styles.planCardHighlighted,
                !plan.available && styles.planCardLocked,
              ]}
            >
              {plan.badge && (
                <View style={[styles.badge, !plan.available && styles.badgeLocked]}>
                  {!plan.available && <Lock size={10} color={colors.textMuted} style={{ marginRight: 4 }} />}
                  <Text style={[styles.badgeText, !plan.available && styles.badgeTextLocked]}>
                    {plan.badge}
                  </Text>
                </View>
              )}

              <View style={styles.planHeader}>
                <Text style={[styles.planName, plan.highlight && styles.planNameHighlighted, !plan.available && styles.planNameLocked]}>
                  {plan.name}
                </Text>
                <View style={styles.priceRow}>
                  <Text style={[styles.planPrice, plan.highlight && styles.planPriceHighlighted, !plan.available && styles.planPriceLocked]}>
                    {plan.price}€
                  </Text>
                  <Text style={[styles.pricePer, !plan.available && styles.pricePerLocked]}>/mois</Text>
                </View>
                <Text style={[styles.callsText, !plan.available && styles.callsTextLocked]}>
                  {plan.calls} appels inclus
                </Text>
              </View>

              <View style={[styles.separator, !plan.available && styles.separatorLocked]} />

              <View style={styles.featuresList}>
                {plan.features.map((feature) => (
                  <View key={feature} style={styles.featureRow}>
                    <Check
                      size={14}
                      color={!plan.available ? colors.textMuted : plan.highlight ? colors.primary : colors.success}
                      style={styles.checkIcon}
                    />
                    <Text style={[styles.featureText, plan.highlight && styles.featureTextHighlighted, !plan.available && styles.featureTextLocked]}>
                      {feature}
                    </Text>
                  </View>
                ))}
              </View>

              {plan.available ? (
                <Button
                  title="Démarrer l'essai gratuit →"
                  variant="primary"
                  size="sm"
                  onPress={() => router.push('/(auth)/register')}
                  fullWidth
                  style={styles.planCta}
                />
              ) : (
                <View style={styles.lockedCta}>
                  <Lock size={13} color={colors.textMuted} />
                  <Text style={styles.lockedCtaText}>Disponible prochainement</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Bottom note */}
        <Text style={styles.bottomNote}>
          Dépassement : 0,18€/appel · Sans engagement · Résiliation en 1 clic
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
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
  backBtn: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 36,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingTop: spacing.md,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  heroSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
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
  planCardHighlighted: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    ...shadows.md,
  },
  planCardLocked: {
    opacity: 0.6,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  badgeLocked: {
    backgroundColor: colors.surfaceElevated,
  },
  badgeText: {
    fontSize: 11,
    color: colors.white,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  badgeTextLocked: {
    color: colors.textMuted,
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
  planNameLocked: {
    color: colors.textSecondary,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  planPrice: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  planPriceHighlighted: {
    color: colors.primary,
  },
  planPriceLocked: {
    color: colors.textSecondary,
  },
  pricePer: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  pricePerLocked: {
    color: colors.textMuted,
  },
  callsText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  callsTextLocked: {
    color: colors.textMuted,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  separatorLocked: {
    backgroundColor: colors.border,
    opacity: 0.5,
  },
  featuresList: {
    gap: spacing.xs + 2,
    marginBottom: spacing.sm,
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
  featureTextLocked: {
    color: colors.textMuted,
  },
  planCta: {
    marginTop: spacing.md,
  },
  lockedCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  lockedCtaText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  bottomNote: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
})
