import { Mic } from 'lucide-react-native'
import React, { useEffect, useRef, useState } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import { colors, radius, spacing } from '../../constants/theme'

interface LiveCallCardProps {
  callerName: string
  transcript: string
  startDurationSeconds?: number
}

export function LiveCallCard({ callerName, transcript, startDurationSeconds = 73 }: LiveCallCardProps) {
  const [duration, setDuration] = useState(startDurationSeconds)
  const pulse1 = useRef(new Animated.Value(1)).current
  const pulse1Opacity = useRef(new Animated.Value(0.8)).current
  const pulse2 = useRef(new Animated.Value(1)).current
  const pulse2Opacity = useRef(new Animated.Value(0.8)).current
  const textOpacity = useRef(new Animated.Value(1)).current

  useEffect(() => {
    // Compteur live
    const interval = setInterval(() => setDuration((d) => d + 1), 1000)

    // Animation sonar — 2 ondes décalées
    const sonar1 = Animated.loop(
      Animated.parallel([
        Animated.timing(pulse1, { toValue: 1.5, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulse1Opacity, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ]),
    )
    const sonar2 = Animated.loop(
      Animated.parallel([
        Animated.timing(pulse2, { toValue: 1.5, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulse2Opacity, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ]),
    )
    sonar1.start()
    setTimeout(() => sonar2.start(), 1000)

    // Texte clignotant
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(textOpacity, { toValue: 0.5, duration: 800, useNativeDriver: true }),
        Animated.timing(textOpacity, { toValue: 1.0, duration: 800, useNativeDriver: true }),
      ]),
    )
    blink.start()

    return () => {
      clearInterval(interval)
      sonar1.stop()
      sonar2.stop()
      blink.stop()
    }
  }, [pulse1, pulse1Opacity, pulse2, pulse2Opacity, textOpacity])

  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60
  const durationLabel = `${minutes} min ${seconds < 10 ? '0' : ''}${seconds} s`

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconWrapper}>
          <Animated.View style={[styles.pulse, { transform: [{ scale: pulse1 }], opacity: pulse1Opacity }]} />
          <Animated.View style={[styles.pulse, { transform: [{ scale: pulse2 }], opacity: pulse2Opacity }]} />
          <View style={styles.iconBg}>
            <Mic size={18} color={colors.white} />
          </View>
        </View>
        <View style={styles.callInfo}>
          <Text style={styles.callLabel}>Appel en cours</Text>
          <Text style={styles.callerName}>{callerName}</Text>
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{durationLabel}</Text>
        </View>
      </View>
      <View style={styles.transcriptBox}>
        <Text style={styles.transcriptText} numberOfLines={2}>
          "{transcript}"
        </Text>
        <Animated.Text style={[styles.agentLabel, { opacity: textOpacity }]}>
          ⚡ L'agent prend la réservation...
        </Animated.Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.35)',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(232, 145, 77, 0.20)',
  },
  iconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callInfo: {
    flex: 1,
  },
  callLabel: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  callerName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 1,
  },
  durationBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  durationText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '600',
  },
  transcriptBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    gap: spacing.xs,
  },
  transcriptText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  agentLabel: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
})
