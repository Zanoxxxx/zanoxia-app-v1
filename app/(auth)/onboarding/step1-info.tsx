import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { z } from 'zod'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { StepProgress } from '../../../components/ui/StepProgress'
import { colors, spacing } from '../../../constants/theme'
import { api } from '../../../lib/api/client'
import type { RestaurantResponse } from '../../../types/api'

const step1Schema = z.object({
  name: z.string().min(2, 'Le nom doit faire au moins 2 caractères.'),
  phone: z
    .string()
    .min(10, 'Format invalide. Exemple : 06 12 34 56 78 ou +33 6 12 34 56 78')
    .regex(/^[+\d\s().-]{10,}$/, 'Format invalide. Exemple : 06 12 34 56 78'),
  seats: z
    .number({ invalid_type_error: 'Entrez un nombre de couverts (ex : 30).' })
    .int()
    .min(1, 'La capacité doit être d\'au moins 1 couvert.'),
})

type Step1Form = z.infer<typeof step1Schema>

export default function Step1InfoScreen() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Si un restaurant existe déjà, on repart vers index.tsx qui redirigera correctement
  useEffect(() => {
    api.get<RestaurantResponse>('/restaurants/me')
      .then((res) => {
        if (res?.restaurant) {
          router.replace('/')
        }
      })
      .catch(() => {
        // Pas de restaurant → on reste sur l'onboarding
      })
  }, [router])

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Step1Form>({
    resolver: zodResolver(step1Schema),
    defaultValues: { name: '', phone: '', seats: undefined },
  })

  const onSubmit = async (data: Step1Form) => {
    setIsSubmitting(true)
    try {
      await api.post('/restaurants', {
        name: data.name,
        phone: data.phone,
        seats: data.seats,
      })
      // index.tsx gère la redirection vers step2-agent
      router.replace('/')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Une erreur est survenue. Réessayez.'
      Alert.alert('Erreur', message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StepProgress totalSteps={2} currentStep={1} />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Bienvenue sur ZanoxIA</Text>
          <Text style={styles.subtitle}>
            3 informations et votre standard téléphonique IA est prêt.
          </Text>
        </View>

        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Nom du restaurant"
              placeholder="La Bonne Fourchette"
              value={value}
              onChangeText={onChange}
              error={errors.name?.message}
              autoCapitalize="words"
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Téléphone actuel du restaurant"
              placeholder="06 12 34 56 78"
              value={value}
              onChangeText={onChange}
              keyboardType="phone-pad"
              hint="Votre numéro actuel — les clients y seront redirigés si l'agent ne peut pas les aider."
              error={errors.phone?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="seats"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Capacité de votre salle"
              placeholder="40"
              value={value?.toString() ?? ''}
              onChangeText={(v) => onChange(v ? parseInt(v, 10) : undefined)}
              keyboardType="number-pad"
              hint="L'agent refusera automatiquement les réservations au-delà de cette capacité."
              error={errors.seats?.message}
            />
          )}
        />

        <Button
          title={isSubmitting ? 'Création en cours…' : 'Créer mon restaurant →'}
          onPress={handleSubmit(onSubmit)}
          fullWidth
          style={styles.ctaBtn}
          disabled={isSubmitting}
        />

        {isSubmitting && (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.sm }} />
        )}

        <Text style={styles.stepLabel}>Étape 1 sur 2</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: {
    marginBottom: spacing.xl,
    paddingTop: spacing.md,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  ctaBtn: { marginTop: spacing.lg },
  stepLabel: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
})
