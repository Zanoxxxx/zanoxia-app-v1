import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '../../lib/supabase'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { colors, spacing, radius, webContentStyle } from '../../constants/theme'
import { API_URL } from '../../constants/config'

const loginSchema = z.object({
  email: z.string().email('Adresse email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<{ pendingDeletion?: string; email?: string }>()

  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [emailNotConfirmed, setEmailNotConfirmed] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
  const [accountPendingDeletion, setAccountPendingDeletion] = useState(
    params.pendingDeletion === 'true',
  )
  const [reactivationResent, setReactivationResent] = useState(false)
  const [forgotPasswordSent, setForgotPasswordSent] = useState(false)

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: params.email ?? '', password: '' },
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      setLoading(true)
      setGlobalError(null)
      setEmailNotConfirmed(false)
      setResendSuccess(false)
      setAccountPendingDeletion(false)
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })
      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          // Vérifier si le compte est en cours de suppression
          try {
            const res = await fetch(`${API_URL}/auth/check-pending-deletion?email=${encodeURIComponent(data.email)}`)
            const json = await res.json() as { pending: boolean }
            if (json.pending) {
              setAccountPendingDeletion(true)
              return
            }
          } catch {
            // Si le check échoue, on affiche l'erreur standard
          }
          setGlobalError('Email ou mot de passe incorrect.')
          return
        } else if (error.message.includes('Email not confirmed')) {
          setEmailNotConfirmed(true)
        } else {
          setGlobalError(error.message)
        }
        return
      }
      if (authData.user?.user_metadata?.must_change_password === true) {
        router.replace('/(auth)/change-password')
        return
      }
      router.replace('/')
    } catch {
      setGlobalError('Une erreur inattendue est survenue. Réessayez.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    const email = getValues('email')
    if (!email) {
      setGlobalError('Entrez votre adresse email pour réinitialiser votre mot de passe.')
      return
    }
    try {
      setResendLoading(true)
      await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      setForgotPasswordSent(true)
      setGlobalError(null)
    } catch {
      setGlobalError('Impossible d\'envoyer l\'email. Réessayez.')
    } finally {
      setResendLoading(false)
    }
  }

  const handleResendReactivation = async () => {
    const email = getValues('email') || params.email
    if (!email) return
    try {
      setResendLoading(true)
      await fetch(`${API_URL}/auth/resend-reactivation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      setReactivationResent(true)
    } catch {
      setGlobalError('Impossible de renvoyer l\'email. Réessayez.')
    } finally {
      setResendLoading(false)
    }
  }

  const handleResendConfirmation = async () => {
    const email = getValues('email')
    if (!email) return
    try {
      setResendLoading(true)
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: `${API_URL}/auth/confirm` },
      })
      if (error) {
        setGlobalError('Impossible de renvoyer l\'email. Réessayez.')
      } else {
        setResendSuccess(true)
        setEmailNotConfirmed(false)
      }
    } catch {
      setGlobalError('Une erreur inattendue est survenue.')
    } finally {
      setResendLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formWrapper}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>Z</Text>
          </View>
          <Text style={styles.appName}>ZanoxIA</Text>
          <Text style={styles.tagline}>Standard téléphonique IA pour restaurants</Text>
        </View>

        {/* Form card */}
        <View style={styles.card}>
          <Text style={styles.title}>Connexion</Text>
          <Text style={styles.subtitle}>Accédez à votre tableau de bord</Text>

          {globalError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{globalError}</Text>
            </View>
          )}

          {emailNotConfirmed && (
            <View style={styles.warningBanner}>
              <Text style={styles.warningTitle}>Email non confirmé</Text>
              <Text style={styles.warningText}>
                Vérifiez votre boîte mail et cliquez sur le lien de confirmation.
              </Text>
              <TouchableOpacity
                onPress={handleResendConfirmation}
                disabled={resendLoading}
                style={styles.resendBtn}
              >
                <Text style={styles.resendBtnText}>
                  {resendLoading ? 'Envoi...' : 'Renvoyer l\'email de confirmation'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {resendSuccess && (
            <View style={styles.successBanner}>
              <Text style={styles.successBannerText}>
                Email de confirmation renvoyé. Vérifiez votre boîte mail.
              </Text>
            </View>
          )}

          {accountPendingDeletion && (
            <View style={styles.deletionBanner}>
              <Text style={styles.deletionBannerTitle}>Compte en cours de suppression</Text>
              <Text style={styles.deletionBannerText}>
                Ce compte a été désactivé et sera définitivement supprimé dans 30 jours.
                Vous pouvez le réactiver depuis l'email reçu lors de la suppression.
              </Text>
              {reactivationResent ? (
                <Text style={styles.reactivationSentText}>
                  ✓ Email de réactivation renvoyé. Vérifiez votre boîte mail.
                </Text>
              ) : (
                <TouchableOpacity
                  onPress={handleResendReactivation}
                  disabled={resendLoading}
                  style={styles.resendBtn}
                >
                  <Text style={styles.resendBtnText}>
                    {resendLoading ? 'Envoi...' : 'Renvoyer l\'email de réactivation'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Adresse email"
                placeholder="restaurant@email.com"
                value={value}
                onChangeText={onChange}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Mot de passe"
                placeholder="••••••••"
                value={value}
                onChangeText={onChange}
                isPassword
                autoComplete="password"
                error={errors.password?.message}
              />
            )}
          />

          {forgotPasswordSent && (
            <View style={styles.successBanner}>
              <Text style={styles.successBannerText}>
                Email de réinitialisation envoyé. Vérifiez votre boîte mail.
              </Text>
            </View>
          )}

          <Button
            title="Se connecter"
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            fullWidth
            style={styles.submitBtn}
          />

          <TouchableOpacity
            onPress={handleForgotPassword}
            disabled={resendLoading}
            style={styles.forgotBtn}
          >
            <Text style={styles.forgotBtnText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Pas encore de compte ? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.footerLink}>Créer un compte</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.publicLinks}>
          <TouchableOpacity
            style={styles.publicLinkBtn}
            onPress={() => router.push('/(public)/demo')}
          >
            <Text style={styles.publicLinkText}>Explorer la démo</Text>
          </TouchableOpacity>
          <View style={styles.publicLinkDivider} />
          <TouchableOpacity
            style={styles.publicLinkBtn}
            onPress={() => router.push('/(public)/pricing')}
          >
            <Text style={styles.publicLinkText}>Voir les offres</Text>
          </TouchableOpacity>
        </View>
        </View>{/* /formWrapper */}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  formWrapper: {
    width: '100%',
    maxWidth: 480,
    // @ts-ignore — marginHorizontal auto fonctionne sur React Native Web
    marginHorizontal: 'auto',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl + spacing.sm,
  },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  logoText: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.white,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.error,
  },
  errorBannerText: {
    color: colors.error,
    fontSize: 13,
  },
  warningBanner: {
    backgroundColor: colors.warningLight,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  warningTitle: {
    color: colors.warning,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  warningText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  resendBtn: {
    marginTop: spacing.sm,
  },
  resendBtnText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  successBanner: {
    backgroundColor: colors.successLight,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
  },
  successBannerText: {
    color: colors.success,
    fontSize: 13,
  },
  deletionBanner: {
    backgroundColor: colors.errorLight,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.error,
  },
  deletionBannerTitle: {
    color: colors.error,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  deletionBannerText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  reactivationSentText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
  forgotBtn: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
  },
  forgotBtnText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  footerLink: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  publicLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  publicLinkBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  publicLinkText: {
    fontSize: 13,
    color: colors.textMuted,
    textDecorationLine: 'underline',
  },
  publicLinkDivider: {
    width: 1,
    height: 12,
    backgroundColor: colors.border,
    marginHorizontal: spacing.xs,
  },
})
