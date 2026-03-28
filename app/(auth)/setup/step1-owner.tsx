import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { colors, spacing } from '../../../constants/theme'
import { api } from '../../../lib/api/client'

const schema = z.object({
  owner_firstname: z.string().min(1, 'Prénom requis'),
  owner_lastname: z.string().min(1, 'Nom requis'),
  owner_phone: z
    .string()
    .min(10, 'Numéro invalide')
    .regex(/^[+\d\s()-]{10,}$/, 'Format invalide'),
})

type Form = z.infer<typeof schema>

export default function SetupStep1OwnerScreen() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { owner_firstname: '', owner_lastname: '', owner_phone: '' },
  })

  const onSubmit = async (data: Form) => {
    setLoading(true)
    try {
      await api.patch('/restaurants/me', data)
      router.push('/(auth)/setup/step2-restaurant')
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder. Réessayez.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.stepIndicator}>
          <Text style={styles.stepText}>Étape 1 / 3</Text>
        </View>

        <Text style={styles.title}>Vos informations</Text>
        <Text style={styles.subtitle}>
          Ces informations nous permettent de personnaliser votre expérience et de vous contacter si nécessaire.
        </Text>

        <Controller
          control={control}
          name="owner_firstname"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Prénom"
              placeholder="Jean"
              value={value}
              onChangeText={onChange}
              error={errors.owner_firstname?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="owner_lastname"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Nom"
              placeholder="Dupont"
              value={value}
              onChangeText={onChange}
              error={errors.owner_lastname?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="owner_phone"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Téléphone direct"
              placeholder="+33 6 12 34 56 78"
              value={value}
              onChangeText={onChange}
              keyboardType="phone-pad"
              hint="Votre numéro personnel (distinct du téléphone du restaurant)"
              error={errors.owner_phone?.message}
            />
          )}
        />

        <Button
          title="Continuer →"
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          fullWidth
          style={styles.cta}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  stepIndicator: { marginBottom: spacing.lg },
  stepText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    marginBottom: spacing.lg,
  },
  cta: { marginTop: spacing.md },
})
