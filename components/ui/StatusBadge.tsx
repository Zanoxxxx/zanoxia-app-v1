import React from 'react'
import { View, Text, StyleSheet, ViewStyle } from 'react-native'
import { colors, spacing, radius } from '../../constants/theme'

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'primary'

interface StatusBadgeProps {
  label: string
  variant?: BadgeVariant
  style?: ViewStyle
  small?: boolean
}

const variantConfig: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  success: { bg: colors.successLight, text: colors.success, border: 'rgba(52, 211, 153, 0.25)' },
  warning: { bg: colors.warningLight, text: colors.warning, border: 'rgba(251, 191, 36, 0.25)' },
  error: { bg: colors.errorLight, text: colors.error, border: 'rgba(248, 113, 113, 0.25)' },
  info: { bg: colors.infoLight, text: colors.info, border: 'rgba(96, 165, 250, 0.25)' },
  neutral: { bg: colors.surfaceElevated, text: colors.textSecondary, border: colors.border },
  primary: { bg: colors.primaryLight, text: colors.primary, border: 'rgba(232, 145, 77, 0.25)' },
}

export function StatusBadge({ label, variant = 'neutral', style, small = false }: StatusBadgeProps) {
  const cfg = variantConfig[variant]
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: cfg.bg, borderColor: cfg.border },
        small && styles.small,
        style,
      ]}
    >
      <Text
        style={[styles.text, { color: cfg.text }, small && styles.smallText]}
      >
        {label}
      </Text>
    </View>
  )
}

export function getTicketStatusConfig(status: string): { label: string; variant: BadgeVariant } {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    open: { label: 'Ouvert', variant: 'error' },
    in_progress: { label: 'En cours', variant: 'primary' },
    waiting_customer: { label: 'En attente', variant: 'warning' },
    resolved: { label: 'Résolu', variant: 'success' },
    closed: { label: 'Fermé', variant: 'neutral' },
  }
  return map[status] || { label: status, variant: 'neutral' }
}

export function getOrderStatusConfig(status: string): { label: string; variant: BadgeVariant } {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    pending: { label: 'En attente', variant: 'warning' },
    confirmed: { label: 'Confirmé', variant: 'info' },
    preparing: { label: 'En préparation', variant: 'primary' },
    ready: { label: 'Prêt', variant: 'success' },
    delivered: { label: 'Livré', variant: 'neutral' },
    cancelled: { label: 'Annulé', variant: 'error' },
  }
  return map[status] || { label: status, variant: 'neutral' }
}

export function getReservationStatusConfig(status: string): {
  label: string
  variant: BadgeVariant
} {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    pending: { label: 'En attente', variant: 'warning' },
    confirmed: { label: 'Confirmée', variant: 'success' },
    cancelled: { label: 'Annulée', variant: 'error' },
    completed: { label: 'Terminée', variant: 'neutral' },
  }
  return map[status] || { label: status, variant: 'neutral' }
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs - 1,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  small: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  smallText: {
    fontSize: 10,
  },
})
