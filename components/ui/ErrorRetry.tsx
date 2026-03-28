import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { AlertCircle } from 'lucide-react-native'
import { colors, spacing } from '../../constants/theme'
import { Button } from './Button'

interface ErrorRetryProps {
  message?: string
  onRetry: () => void
}

export function ErrorRetry({
  message = 'Une erreur est survenue.',
  onRetry,
}: ErrorRetryProps) {
  return (
    <View style={styles.container}>
      <AlertCircle size={40} color={colors.error} style={styles.icon} />
      <Text style={styles.message}>{message}</Text>
      <Button title="Réessayer" onPress={onRetry} variant="secondary" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  icon: {
    marginBottom: spacing.md,
  },
  message: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
})
