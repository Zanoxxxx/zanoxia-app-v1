import React from 'react'
import { View, StyleSheet, ViewStyle } from 'react-native'
import { colors, spacing, radius, shadows } from '../../constants/theme'

interface CardProps {
  children: React.ReactNode
  style?: import('react-native').StyleProp<ViewStyle>
  padding?: number
  shadow?: 'sm' | 'md' | 'lg' | 'none'
}

export function Card({ children, style, padding = spacing.md, shadow = 'md' }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        shadow !== 'none' && shadows[shadow],
        { padding },
        style,
      ]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
})
