import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  Alert,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { colors, spacing, radius } from '../../../constants/theme'
import { api } from '../../../lib/api/client'

const DAYS = [
  { key: 'monday', label: 'Lundi' },
  { key: 'tuesday', label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday', label: 'Jeudi' },
  { key: 'friday', label: 'Vendredi' },
  { key: 'saturday', label: 'Samedi' },
  { key: 'sunday', label: 'Dimanche' },
]

interface DaySchedule {
  open: string
  close: string
  closed: boolean
}

const schema = z.object({
  agent_name: z.string().min(1, 'Prénom requis'),
  welcome_message: z.string().min(10, 'Message d\'accueil requis (min. 10 caractères)'),
  max_items_per_order: z.string().regex(/^\d+$/, 'Nombre entier requis'),
  max_order_price: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Montant valide requis'),
  average_ticket: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Montant valide requis'),
})

type Form = z.infer<typeof schema>

export default function SetupStep3AgentScreen() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [schedule, setSchedule] = useState<Record<string, DaySchedule>>(
    DAYS.reduce((acc, day) => {
      acc[day.key] = { open: '12:00', close: '22:00', closed: day.key === 'sunday' }
      return acc
    }, {} as Record<string, DaySchedule>)
  )

  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      agent_name: 'Sophie',
      welcome_message: "Bonjour ! Je suis Sophie, l'assistante de votre restaurant. Comment puis-je vous aider ?",
      max_items_per_order: '10',
      max_order_price: '100',
      average_ticket: '25',
    },
  })

  const toggleDayClosed = (dayKey: string) => {
    setSchedule((prev) => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], closed: !prev[dayKey].closed },
    }))
  }

  const updateTime = (dayKey: string, field: 'open' | 'close', value: string) => {
    setSchedule((prev) => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], [field]: value },
    }))
  }

  const onSubmit = async (data: Form) => {
    setLoading(true)
    try {
      // 1. Sauvegarder la config agent
      await api.patch('/agent/config', {
        agent_name: data.agent_name,
        welcome_message: data.welcome_message,
        max_items_per_order: parseInt(data.max_items_per_order),
        max_order_price: parseFloat(data.max_order_price),
        average_ticket: parseFloat(data.average_ticket),
        active_hours: schedule,
      })

      // 2. Marquer le setup comme complété
      await api.patch('/restaurants/me', {
        setup_completed_at: new Date().toISOString(),
      })

      // 3. Retour à index.tsx qui redirigera vers le dashboard complet
      router.replace('/')
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder la configuration. Réessayez.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={styles.stepIndicator}>
        <Text style={styles.stepText}>Étape 3 / 3</Text>
      </View>

      <Text style={styles.title}>Votre agent vocal</Text>
      <Text style={styles.subtitle}>
        Configurez votre standard téléphonique IA. Ces paramètres sont modifiables à tout moment depuis les paramètres.
      </Text>

      <Text style={styles.sectionTitle}>Identité de l'agent</Text>

      <Controller
        control={control}
        name="agent_name"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Prénom de l'agent"
            placeholder="Sophie"
            value={value}
            onChangeText={onChange}
            hint="Prénom que l'agent utilisera pour se présenter"
            error={errors.agent_name?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="welcome_message"
        render={({ field: { onChange, value } }) => (
          <View style={styles.textareaContainer}>
            <Text style={styles.label}>Message d'accueil</Text>
            <TextInput
              style={styles.textarea}
              value={value}
              onChangeText={onChange}
              multiline
              numberOfLines={4}
              placeholder="Bonjour, je suis Sophie..."
              placeholderTextColor={colors.textMuted}
              textAlignVertical="top"
            />
            {errors.welcome_message && (
              <Text style={styles.fieldError}>{errors.welcome_message.message}</Text>
            )}
          </View>
        )}
      />

      <Text style={styles.sectionTitle}>Limites de commande</Text>

      <View style={styles.row}>
        <Controller
          control={control}
          name="max_items_per_order"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Max. articles/commande"
              placeholder="10"
              value={value}
              onChangeText={onChange}
              keyboardType="number-pad"
              containerStyle={styles.halfInput}
              error={errors.max_items_per_order?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="max_order_price"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Prix max. (€)"
              placeholder="100"
              value={value}
              onChangeText={onChange}
              keyboardType="decimal-pad"
              containerStyle={styles.halfInput}
              error={errors.max_order_price?.message}
            />
          )}
        />
      </View>

      <Controller
        control={control}
        name="average_ticket"
        render={({ field: { onChange, value } }) => (
          <Input
            label="Ticket moyen (€)"
            placeholder="25"
            value={value}
            onChangeText={onChange}
            keyboardType="decimal-pad"
            hint="Valeur moyenne d'une commande ou réservation"
            error={errors.average_ticket?.message}
          />
        )}
      />

      <Text style={styles.sectionTitle}>Horaires d'ouverture</Text>

      <View style={styles.scheduleContainer}>
        {DAYS.map((day) => (
          <View key={day.key} style={styles.dayRow}>
            <Text style={styles.dayLabel}>{day.label}</Text>
            <Switch
              value={!schedule[day.key].closed}
              onValueChange={() => toggleDayClosed(day.key)}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={!schedule[day.key].closed ? colors.primary : colors.textSecondary}
            />
            {!schedule[day.key].closed ? (
              <View style={styles.timeRow}>
                <TextInput
                  style={styles.timeInput}
                  value={schedule[day.key].open}
                  onChangeText={(v) => updateTime(day.key, 'open', v)}
                  placeholder="12:00"
                  placeholderTextColor={colors.textMuted}
                />
                <Text style={styles.timeSep}>—</Text>
                <TextInput
                  style={styles.timeInput}
                  value={schedule[day.key].close}
                  onChangeText={(v) => updateTime(day.key, 'close', v)}
                  placeholder="22:00"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            ) : (
              <Text style={styles.closedText}>Fermé</Text>
            )}
          </View>
        ))}
      </View>

      <Button
        title="Terminer la configuration 🚀"
        onPress={handleSubmit(onSubmit)}
        loading={loading}
        fullWidth
        style={styles.cta}
      />
    </ScrollView>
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
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  textareaContainer: { marginBottom: spacing.md },
  textarea: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 90,
  },
  fieldError: { marginTop: spacing.xs, fontSize: 12, color: colors.error },
  row: { flexDirection: 'row', gap: spacing.sm },
  halfInput: { flex: 1, marginBottom: spacing.md },
  scheduleContainer: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  dayLabel: { width: 90, fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  timeRow: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'flex-end' },
  timeInput: {
    width: 60,
    textAlign: 'center',
    fontSize: 13,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 4,
  },
  timeSep: { color: colors.textSecondary, marginHorizontal: spacing.xs },
  closedText: {
    flex: 1,
    textAlign: 'right',
    fontSize: 13,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  cta: { marginTop: spacing.sm },
})
