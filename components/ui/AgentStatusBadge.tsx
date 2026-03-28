import { Zap, ZapOff } from 'lucide-react-native'
import React, { useEffect, useRef } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, radius, spacing } from '../../constants/theme'

interface AgentStatusBadgeProps {
  isActive: boolean
  onPress: () => void
  size?: 'sm' | 'md'
}

export function AgentStatusBadge({ isActive, onPress, size = 'md' }: AgentStatusBadgeProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current

  useEffect(() => {
    if (!isActive) {
      pulseAnim.setValue(1)
      return
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1.0, duration: 1000, useNativeDriver: true }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [isActive, pulseAnim])

  const iconSize = size === 'sm' ? 11 : 13
  const iconColor = isActive ? colors.primary : colors.textMuted

  return (
    <Pressable onPress={onPress} style={[styles.badge, isActive ? styles.badgeActive : styles.badgeInactive]}>
      <Animated.View style={[styles.dot, isActive ? styles.dotActive : styles.dotInactive, { opacity: isActive ? pulseAnim : 1 }]} />
      {isActive
        ? <Zap size={iconSize} color={iconColor} />
        : <ZapOff size={iconSize} color={iconColor} />
      }
      <Text style={[styles.label, isActive ? styles.labelActive : styles.labelInactive]}>
        {isActive ? 'Standard actif' : 'Standard inactif'}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  badgeActive: {
    backgroundColor: colors.primaryLight,
    borderColor: 'rgba(232, 145, 77, 0.35)',
  },
  badgeInactive: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    backgroundColor: colors.primary,
  },
  dotInactive: {
    backgroundColor: colors.textMuted,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  labelActive: {
    color: colors.primary,
  },
  labelInactive: {
    color: colors.textMuted,
  },
})
