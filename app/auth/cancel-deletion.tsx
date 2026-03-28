import React, { useEffect } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Mail } from 'lucide-react-native'
import { API_URL } from '../../constants/config'
import { colors, spacing, radius } from '../../constants/theme'

export default function CancelDeletionScreen() {
  const router = useRouter()
  const { token } = useLocalSearchParams<{ token?: string }>()

  useEffect(() => {
    if (token) {
      // Ouvrir l'URL de réactivation dans le navigateur externe
      const url = `${API_URL}/auth/reactivate?token=${encodeURIComponent(token)}`
      Linking.openURL(url).catch(() => {
        // Si l'ouverture échoue, on reste sur l'écran informatif
      })
    }
  }, [token])

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.iconWrapper}>
          <Mail size={40} color={colors.primary} />
        </View>

        <Text style={styles.title}>Réactivation de votre compte</Text>

        <Text style={styles.description}>
          Pour réactiver votre compte, utilisez le lien envoyé dans votre email.
          {token
            ? '\n\nOuverture du lien de réactivation en cours…'
            : ''}
        </Text>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => router.replace('/(auth)/login')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryBtnText}>Retour à la connexion</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.25)',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  description: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: spacing.md,
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md + 2,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  primaryBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
})
