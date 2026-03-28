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
import { useRouter } from 'expo-router'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '../../lib/supabase'
import { api } from '../../lib/api/client'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { colors, spacing, radius } from '../../constants/theme'
import { API_URL } from '../../constants/config'

const registerSchema = z.object({
  email: z.string().email('Adresse email invalide'),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  restaurant_name: z
    .string()
    .min(2, 'Nom du restaurant requis (min. 2 caractères)'),
  phone: z
    .string()
    .min(10, 'Numéro de téléphone invalide')
    .regex(/^[+\d\s()-]{10,}$/, 'Format de téléphone invalide'),
})

type RegisterForm = z.infer<typeof registerSchema>

export default function RegisterScreen() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [globalError, setGlobalError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState<string>('')
  const [resendLoading, setResendLoading] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: '',
      password: '',
      restaurant_name: '',
      phone: '',
    },
  })

  const onSubmit = async (formData: RegisterForm) => {
    try {
      setLoading(true)
      setGlobalError(null)

      await api.post('/auth/register', {
        email: formData.email,
        password: formData.password,
        restaurantName: formData.restaurant_name,
        phone: formData.phone,
      })

      setRegisteredEmail(formData.email)
      setSuccess(true)
    } catch (err: unknown) {
      const error = err as { status?: number; message?: string }
      if (error?.status === 409 && error?.message === 'ACCOUNT_PENDING_DELETION') {
        router.replace({
          pathname: '/(auth)/login',
          params: { pendingDeletion: 'true', email: formData.email },
        })
      } else if (error?.status === 409) {
        setGlobalError(
          'Un compte existe déjà avec cet email. Connectez-vous ou réinitialisez votre mot de passe.'
        )
      } else if (error?.message) {
        setGlobalError(error.message)
      } else {
        setGlobalError('Une erreur inattendue est survenue. Réessayez.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!registeredEmail) return
    try {
      setResendLoading(true)
      setResendSuccess(false)
      setGlobalError(null)
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: registeredEmail,
        options: { emailRedirectTo: `${API_URL}/auth/confirm` },
      })
      if (error) {
        setGlobalError("Impossible de renvoyer l'email. Réessayez.")
      } else {
        setResendSuccess(true)
      }
    } catch {
      setGlobalError('Une erreur inattendue est survenue.')
    } finally {
      setResendLoading(false)
    }
  }

  if (success) {
    return (
      <View style={styles.successContainer}>
        <View style={styles.successIcon}>
          <Text style={styles.successEmoji}>✉️</Text>
        </View>
        <Text style={styles.successTitle}>Vérifiez votre email</Text>
        <Text style={styles.successText}>
          Un lien de confirmation a été envoyé à{'\n'}
          <Text style={styles.successEmail}>{registeredEmail}</Text>
          {'\n\n'}Cliquez dessus pour activer votre compte et accéder au
          tableau de bord.
        </Text>

        {resendSuccess && (
          <View style={styles.resendBanner}>
            <Text style={styles.resendBannerText}>
              Email renvoyé. Vérifiez votre boîte mail.
            </Text>
          </View>
        )}
        {globalError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{globalError}</Text>
          </View>
        )}

        <Button
          title="Retour à la connexion"
          onPress={() => router.replace('/(auth)/login')}
          fullWidth
          style={styles.successBtn}
        />
        <TouchableOpacity
          onPress={handleResend}
          disabled={resendLoading}
          style={styles.resendLink}
        >
          <Text style={styles.resendLinkText}>
            {resendLoading ? 'Envoi en cours...' : "Renvoyer l'email de confirmation"}
          </Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>Z</Text>
          </View>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>
            Commencez votre essai gratuit de 14 jours
          </Text>
        </View>

        <View style={styles.card}>
          {globalError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{globalError}</Text>
            </View>
          )}

          <Controller
            control={control}
            name="restaurant_name"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Nom du restaurant"
                placeholder="Chez Marcel"
                value={value}
                onChangeText={onChange}
                error={errors.restaurant_name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Téléphone principal"
                placeholder="+33 1 23 45 67 89"
                value={value}
                onChangeText={onChange}
                keyboardType="phone-pad"
                hint="Numéro que vos clients composent actuellement"
                error={errors.phone?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Adresse email"
                placeholder="chef@monrestaurant.com"
                value={value}
                onChangeText={onChange}
                keyboardType="email-address"
                autoCapitalize="none"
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
                hint="Minimum 8 caractères"
                error={errors.password?.message}
              />
            )}
          />

          <Button
            title="Créer mon compte"
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            fullWidth
            style={styles.submitBtn}
          />

          <Text style={styles.legalText}>
            En créant un compte, vous acceptez nos{' '}
            <Text style={styles.legalLink}>Conditions d'utilisation</Text> et
            notre{' '}
            <Text style={styles.legalLink}>Politique de confidentialité</Text>.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Déjà un compte ? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.footerLink}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  backText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '500',
  },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.white,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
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
  submitBtn: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  legalText: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
  legalLink: {
    color: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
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
  successContainer: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  successEmoji: {
    fontSize: 36,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  successText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  successEmail: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  successBtn: {
    marginBottom: spacing.md,
  },
  resendLink: {
    paddingVertical: spacing.sm,
  },
  resendLinkText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  resendBanner: {
    backgroundColor: colors.successLight,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
    width: '100%',
  },
  resendBannerText: {
    color: colors.success,
    fontSize: 13,
    textAlign: 'center',
  },
})
