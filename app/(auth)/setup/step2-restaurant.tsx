import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Minus } from 'lucide-react-native'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { colors, spacing, radius } from '../../../constants/theme'
import { api } from '../../../lib/api/client'
import { useQuery } from '@tanstack/react-query'
import type { RestaurantResponse } from '../../../types/api'

const schema = z.object({
  address: z.string().min(5, 'Adresse requise (min. 5 caractères)'),
  seats: z
    .string()
    .regex(/^\d+$/, 'Nombre entier requis')
    .refine((v) => parseInt(v) >= 1, 'Au moins 1 couvert'),
  description: z.string().max(250, 'Max 250 caractères').optional(),
})

type Form = z.infer<typeof schema>

interface InfoItem {
  title: string
  content: string
}

export default function SetupStep2RestaurantScreen() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [infoItems, setInfoItems] = useState<InfoItem[]>([])

  // Pré-remplir l'adresse si déjà saisie à l'onboarding
  const { data } = useQuery<RestaurantResponse>({
    queryKey: ['restaurant'],
    queryFn: () => api.get<RestaurantResponse>('/restaurants/me'),
  })

  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      address: data?.restaurant?.address ?? '',
      seats: '',
      description: data?.restaurant?.description ?? '',
    },
  })

  const addInfoItem = () => {
    setInfoItems((prev) => [...prev, { title: '', content: '' }])
  }

  const removeInfoItem = (index: number) => {
    setInfoItems((prev) => prev.filter((_, i) => i !== index))
  }

  const updateInfoItem = (index: number, field: 'title' | 'content', value: string) => {
    setInfoItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  const onSubmit = async (data: Form) => {
    // Filtrer les items vides
    const validItems = infoItems.filter((item) => item.title.trim() || item.content.trim())

    setLoading(true)
    try {
      await api.patch('/restaurants/me', {
        address: data.address,
        seats: parseInt(data.seats),
        description: data.description || null,
        additional_info: validItems,
      })
      router.push('/(auth)/setup/step3-agent')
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
          <Text style={styles.stepText}>Étape 2 / 3</Text>
        </View>

        <Text style={styles.title}>Votre restaurant</Text>
        <Text style={styles.subtitle}>
          Ces informations seront utilisées par votre agent vocal pour répondre aux clients.
        </Text>

        <Controller
          control={control}
          name="address"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Adresse complète"
              placeholder="15 rue de la Paix, 75001 Paris"
              value={value}
              onChangeText={onChange}
              error={errors.address?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="seats"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Nombre de couverts"
              placeholder="40"
              value={value}
              onChangeText={onChange}
              keyboardType="number-pad"
              hint="Capacité d'assise totale du restaurant"
              error={errors.seats?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Description courte (optionnel)"
              placeholder="Bistrot parisien traditionnel au cœur du Marais…"
              value={value ?? ''}
              onChangeText={onChange}
              hint="Max 250 caractères — résumé que l'agent peut présenter"
              error={errors.description?.message}
            />
          )}
        />

        {/* Informations supplémentaires pour l'IA */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Informations pour l'agent</Text>
            <Text style={styles.sectionSubtitle}>
              Renseignez les infos que votre agent vocal doit pouvoir communiquer (parking, accès, politique de réservation…)
            </Text>
          </View>
        </View>

        {infoItems.map((item, index) => (
          <View key={index} style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <TextInput
                style={styles.infoTitle}
                value={item.title}
                onChangeText={(v) => updateInfoItem(index, 'title', v)}
                placeholder="Titre (ex: Parking)"
                placeholderTextColor={colors.textMuted}
              />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => removeInfoItem(index)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Minus size={16} color={colors.error} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.infoContent}
              value={item.content}
              onChangeText={(v) => updateInfoItem(index, 'content', v)}
              placeholder="Décrivez l'information que l'agent doit communiquer…"
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        ))}

        <TouchableOpacity style={styles.addBtn} onPress={addInfoItem}>
          <Plus size={16} color={colors.primary} />
          <Text style={styles.addBtnText}>Ajouter une information</Text>
        </TouchableOpacity>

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
  sectionHeader: {
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  infoTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  removeBtn: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
  },
  infoContent: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
    minHeight: 64,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  cta: { marginTop: spacing.sm },
})
