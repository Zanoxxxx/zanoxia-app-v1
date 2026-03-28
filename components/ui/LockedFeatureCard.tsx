import { Lock } from 'lucide-react-native'
import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, radius, spacing } from '../../constants/theme'

interface LockedFeatureCardProps {
  title: string
  description: string
  requiredPlan: 'growth' | 'premium' | null // null = coming soon
  icon: React.ReactNode
  onUpgrade?: () => void
}

const PLAN_LABELS: Record<string, string> = {
  growth: 'Plan Growth',
  premium: 'Plan Premium',
}

export function LockedFeatureCard({ title, description, requiredPlan, icon, onUpgrade }: LockedFeatureCardProps) {
  const badgeLabel = requiredPlan ? PLAN_LABELS[requiredPlan] : 'Bientôt'
  const ctaLabel = requiredPlan ? `Voir les plans →` : 'Être notifié'

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.iconContainer}>
          <View style={{ opacity: 0.45 }}>{icon}</View>
        </View>
        <View style={styles.badge}>
          <Lock size={10} color={colors.purple} />
          <Text style={styles.badgeText}>{badgeLabel}</Text>
        </View>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {onUpgrade && (
        <Pressable onPress={onUpgrade} style={styles.cta}>
          <Text style={styles.ctaText}>{ctaLabel}</Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.lockedBorder,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.comingSoonBg,
    borderWidth: 1,
    borderColor: colors.comingSoonBorder,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.purple,
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  description: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
  cta: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: colors.comingSoonBg,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.comingSoonBorder,
  },
  ctaText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.purple,
  },
})
