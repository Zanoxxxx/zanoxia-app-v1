import React from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { useRouter } from 'expo-router'
import { Lock } from 'lucide-react-native'
import type { SubscriptionStatus } from '../../types/database'
import { colors, spacing, radius, shadows } from '../../constants/theme'

interface SubscriptionGateProps {
  /** Statut d'abonnement du restaurant */
  subscriptionStatus: SubscriptionStatus | undefined | null
  /** Contenu à afficher si l'utilisateur est abonné */
  children: React.ReactNode
  /** Mode d'affichage : 'overlay' (par-dessus le contenu flou) ou 'replace' (remplace tout) */
  mode?: 'overlay' | 'replace'
  /** Message personnalisé */
  message?: string
}

/**
 * Affiche "Non disponible sans abonnement" si le statut est 'inactive' ou null/undefined.
 * En mode 'overlay' : le contenu enfant reste visible mais flou, avec une carte par-dessus.
 * En mode 'replace' : remplace entièrement le contenu par le message de verrouillage.
 */
export function SubscriptionGate({
  subscriptionStatus,
  children,
  mode = 'overlay',
  message = 'Disponible dès l\'activation de votre abonnement',
}: SubscriptionGateProps) {
  const router = useRouter()

  // Abonné : actif, trial ou en retard de paiement (toujours accès)
  const isSubscribed =
    subscriptionStatus === 'active' ||
    subscriptionStatus === 'trial' ||
    subscriptionStatus === 'past_due'

  if (isSubscribed) {
    return <>{children}</>
  }

  if (mode === 'replace') {
    return <GatePlaceholder message={message} router={router} />
  }

  // mode 'overlay' — contenu flou + carte par-dessus
  return (
    <View style={styles.container}>
      {/* Contenu derrière avec opacité réduite */}
      <View style={styles.blurredContent} pointerEvents="none">
        {children}
      </View>
      {/* Overlay */}
      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.gateCard}>
          <View style={styles.lockCircle}>
            <Lock size={22} color={colors.primary} />
          </View>
          <Text style={styles.gateTitle}>Non disponible sans abonnement</Text>
          <Text style={styles.gateMessage}>{message}</Text>
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={() => router.push('/(auth)/onboarding/step2-subscription')}
            activeOpacity={0.85}
          >
            <Text style={styles.ctaBtnText}>Démarrer mon essai gratuit →</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

function GatePlaceholder({
  message,
  router,
}: {
  message: string
  router: ReturnType<typeof useRouter>
}) {
  return (
    <View style={styles.replaceFull}>
      <View style={styles.gateCard}>
        <View style={styles.lockCircle}>
          <Lock size={22} color={colors.primary} />
        </View>
        <Text style={styles.gateTitle}>Non disponible sans abonnement</Text>
        <Text style={styles.gateMessage}>{message}</Text>
        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={() => router.push('/(auth)/onboarding/step2-subscription')}
          activeOpacity={0.85}
        >
          <Text style={styles.ctaBtnText}>Démarrer mon essai gratuit →</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  blurredContent: {
    flex: 1,
    opacity: 0.18,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  replaceFull: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  gateCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.lg,
  },
  lockCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  gateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  gateMessage: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  ctaBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  ctaBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
})
