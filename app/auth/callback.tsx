import { useEffect } from 'react'
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { supabase } from '../../lib/supabase'
import { colors, spacing } from '../../constants/theme'

export default function AuthCallbackScreen() {
  const router = useRouter()
  const { access_token, refresh_token } = useLocalSearchParams<{
    access_token?: string
    refresh_token?: string
  }>()

  useEffect(() => {
    if (!access_token || !refresh_token) {
      router.replace('/(auth)/login')
      return
    }

    supabase.auth
      .setSession({ access_token, refresh_token })
      .then(({ error }) => {
        if (error) {
          router.replace('/(auth)/login')
        } else {
          // L'authStore sera mis à jour via onAuthStateChange dans _layout.tsx
          router.replace('/')
        }
      })
  }, [])

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>Connexion en cours...</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  text: {
    color: colors.textSecondary,
    fontSize: 15,
  },
})
