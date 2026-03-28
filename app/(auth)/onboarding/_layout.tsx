import React, { useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Stack, useSegments } from 'expo-router'
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated'
import { colors, spacing } from '../../../constants/theme'

const STEPS = ['Votre restaurant', 'Abonnement', 'Menu initial', 'Agent vocal']

function ProgressBar({ currentStep }: { currentStep: number }) {
  const progress = useSharedValue((currentStep + 1) / STEPS.length)

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }))

  return (
    <View style={styles.progressContainer}>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, animatedStyle]} />
      </View>
      <Text style={styles.progressText}>
        Étape {currentStep + 1} sur {STEPS.length} — {STEPS[currentStep]}
      </Text>
    </View>
  )
}

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={({ route }) => {
        const stepMap: Record<string, number> = {
          'step1-info': 0,
          'step2-subscription': 1,
          'step3-menu': 2,
          'step4-agent': 3,
        }
        const stepIndex = stepMap[route.name] ?? 0

        return {
          headerShown: true,
          headerTitle: () => <ProgressBar currentStep={stepIndex} />,
          headerLeft: () => null,
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
        }
      }}
    />
  )
}

const styles = StyleSheet.create({
  progressContainer: {
    paddingHorizontal: spacing.lg,
    flex: 1,
  },
  progressTrack: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
})
