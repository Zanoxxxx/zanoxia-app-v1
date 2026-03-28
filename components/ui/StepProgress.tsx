import React from 'react'
import { StyleSheet, View } from 'react-native'
import { colors, radius, spacing } from '../../constants/theme'

interface StepProgressProps {
  totalSteps: number
  currentStep: number // 1-based
}

export function StepProgress({ totalSteps, currentStep }: StepProgressProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: totalSteps }).map((_, index) => {
        const stepNumber = index + 1
        const isCompleted = stepNumber < currentStep
        const isActive = stepNumber === currentStep
        return (
          <View
            key={index}
            style={[
              styles.segment,
              isActive && styles.segmentActive,
              isCompleted && styles.segmentCompleted,
            ]}
          />
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  segment: {
    flex: 1,
    height: 3,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentCompleted: {
    backgroundColor: colors.primaryDark,
    opacity: 0.6,
  },
})
