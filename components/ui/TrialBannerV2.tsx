import { ChevronRight, Clock } from 'lucide-react-native'
import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, radius, spacing } from '../../constants/theme'
import { daysLeftInTrial } from '../../utils/trial'

interface TrialBannerV2Props {
  trialEndsAt: string | null | undefined
  onPress: () => void
}

function getTrialStyle(days: number) {
  if (days > 7) return { bg: colors.successLight, border: colors.successBorder, text: colors.success }
  if (days > 3) return { bg: colors.warningLight, border: colors.warningBorder, text: colors.warning }
  return { bg: colors.errorLight, border: colors.errorBorder, text: colors.error }
}

function getTrialMessage(days: number): string {
  if (days > 7) return `Essai en cours · ${days} jours restants`
  if (days > 3) return `Essai se termine dans ${days} jours · Activez votre plan`
  if (days > 0) return `Dernier appel ! ${days} jour(s) avant la fin de votre essai`
  return `Essai expiré · Agent suspendu · Réactiver`
}

export function TrialBannerV2({ trialEndsAt, onPress }: TrialBannerV2Props) {
  if (!trialEndsAt) return null

  const days = daysLeftInTrial(trialEndsAt)
  const style = getTrialStyle(days)
  const message = getTrialMessage(days)

  return (
    <Pressable
      onPress={onPress}
      style={[styles.container, { backgroundColor: style.bg, borderColor: style.border }]}
    >
      <View style={styles.left}>
        <Clock size={14} color={style.text} />
        <Text style={[styles.text, { color: style.text }]}>{message}</Text>
      </View>
      <ChevronRight size={14} color={style.text} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderWidth: 1,
    borderRadius: radius.md,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    flex: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
})
