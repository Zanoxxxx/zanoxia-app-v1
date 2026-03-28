import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import React, { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { z } from 'zod'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { StepProgress } from '../../../components/ui/StepProgress'
import { colors, radius, spacing } from '../../../constants/theme'
import { useSetupAgent } from '../../../hooks/useAgentConfig'

const HOURS_TEMPLATE = 'Lun–Sam 12h–14h30 / 19h–22h, Dim fermé'

const DAYS = [
  { key: 'monday', label: 'Lun' },
  { key: 'tuesday', label: 'Mar' },
  { key: 'wednesday', label: 'Mer' },
  { key: 'thursday', label: 'Jeu' },
  { key: 'friday', label: 'Ven' },
  { key: 'saturday', label: 'Sam' },
  { key: 'sunday', label: 'Dim' },
]

const DEFAULT_SCHEDULE: Record<string, { open: string; close: string; closed: boolean }> =
  DAYS.reduce(
    (acc, day) => {
      acc[day.key] = {
        open: '12:00',
        close: '22:00',
        closed: day.key === 'sunday',
      }
      return acc
    },
    {} as Record<string, { open: string; close: string; closed: boolean }>,
  )

const step2Schema = z.object({
  agent_name: z.string().min(1, 'Prénom requis.'),
  welcome_message: z
    .string()
    .min(10, 'Message d\'accueil requis (min. 10 caractères).'),
})

type Step2Form = z.infer<typeof step2Schema>

export default function Step2AgentScreen() {
  const router = useRouter()
  const setupAgent = useSetupAgent()
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Step2Form>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      agent_name: 'Sophie',
      welcome_message:
        "Bonjour ! Je suis Sophie, l'assistante de votre restaurant. Comment puis-je vous aider ?",
    },
  })

  const agentName = useWatch({ control, name: 'agent_name' })

  const toggleDay = (dayKey: string) => {
    setSchedule((prev) => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], closed: !prev[dayKey].closed },
    }))
  }

  const applyTemplate = () => {
    setSchedule({
      monday: { open: '12:00', close: '14:30', closed: false },
      tuesday: { open: '12:00', close: '14:30', closed: false },
      wednesday: { open: '12:00', close: '14:30', closed: false },
      thursday: { open: '12:00', close: '14:30', closed: false },
      friday: { open: '12:00', close: '14:30', closed: false },
      saturday: { open: '12:00', close: '22:00', closed: false },
      sunday: { open: '12:00', close: '14:30', closed: true },
    })
  }

  const onSubmit = async (data: Step2Form) => {
    setIsSubmitting(true)
    try {
      await setupAgent.mutateAsync({
        agent_name: data.agent_name,
        welcome_message: data.welcome_message,
        active_hours: schedule,
      })
      // index.tsx détecte setup_completed_at != null → dashboard
      router.replace('/')
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Une erreur est survenue. Réessayez.'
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
      <StepProgress totalSteps={2} currentStep={2} />
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Donnez une voix à votre restaurant</Text>
          <Text style={styles.subtitle}>
            Votre standard sera actif dès que vous validez. Tout est modifiable dans
            les paramètres.
          </Text>
        </View>

        {/* Prénom de l'agent */}
        <Controller
          control={control}
          name="agent_name"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Prénom de l'agent"
              placeholder="Sophie"
              value={value}
              onChangeText={onChange}
              hint="Le prénom que l'agent utilisera pour se présenter."
              error={errors.agent_name?.message}
              autoCapitalize="words"
            />
          )}
        />

        {/* Preview card temps réel */}
        {agentName.trim().length > 0 && (
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Aperçu</Text>
            <Text style={styles.previewText}>
              Votre agent s'appellera{' '}
              <Text style={styles.previewName}>{agentName.trim()}</Text> ✨
            </Text>
          </View>
        )}

        {/* Message d'accueil */}
        <View style={styles.fieldBlock}>
          <Text style={styles.label}>Message d'accueil</Text>
          <Controller
            control={control}
            name="welcome_message"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.textarea}
                value={value}
                onChangeText={onChange}
                multiline
                numberOfLines={4}
                placeholder="Bonjour ! Je suis Sophie…"
                placeholderTextColor={colors.textMuted}
              />
            )}
          />
          {errors.welcome_message && (
            <Text style={styles.fieldError}>{errors.welcome_message.message}</Text>
          )}
        </View>

        {/* Horaires */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Horaires d'ouverture</Text>
          <Pressable style={styles.templateChip} onPress={applyTemplate}>
            <Text style={styles.templateChipText}>⚡ Appliquer le template</Text>
          </Pressable>
        </View>
        <Text style={styles.templateHint}>« {HOURS_TEMPLATE} »</Text>

        <View style={styles.scheduleCard}>
          {DAYS.map((day, idx) => (
            <View
              key={day.key}
              style={[styles.dayRow, idx === DAYS.length - 1 && styles.dayRowLast]}
            >
              <Pressable
                style={[
                  styles.dayToggle,
                  !schedule[day.key].closed && styles.dayToggleActive,
                ]}
                onPress={() => toggleDay(day.key)}
              >
                <Text
                  style={[
                    styles.dayLabel,
                    !schedule[day.key].closed && styles.dayLabelActive,
                  ]}
                >
                  {day.label}
                </Text>
              </Pressable>
              {schedule[day.key].closed ? (
                <Text style={styles.closedText}>Fermé</Text>
              ) : (
                <Text style={styles.hoursText}>
                  {schedule[day.key].open} – {schedule[day.key].close}
                </Text>
              )}
            </View>
          ))}
        </View>
        <Text style={styles.scheduleHint}>
          Appuyez sur un jour pour le fermer. Modifiez les horaires précis depuis
          les paramètres.
        </Text>

        <Button
          title={isSubmitting ? 'Activation en cours…' : 'Activer mon standard →'}
          onPress={handleSubmit(onSubmit)}
          fullWidth
          style={styles.ctaBtn}
          disabled={isSubmitting}
        />

        {isSubmitting && (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.sm }} />
        )}

        <Text style={styles.stepLabel}>Étape 2 sur 2</Text>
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
  previewCard: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.30)',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  previewLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  previewText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  previewName: {
    fontWeight: '700',
    color: colors.primary,
  },
  fieldBlock: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  textarea: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  fieldError: {
    marginTop: spacing.xs,
    fontSize: 12,
    color: colors.error,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  templateChip: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  templateChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  templateHint: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  scheduleCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  dayRowLast: {
    borderBottomWidth: 0,
  },
  dayToggle: {
    width: 44,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayToggleActive: {
    backgroundColor: colors.primaryLight,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  dayLabelActive: {
    color: colors.primary,
  },
  closedText: {
    flex: 1,
    fontSize: 13,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  hoursText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
  },
  scheduleHint: {
    fontSize: 11,
    color: colors.textMuted,
    lineHeight: 16,
    marginBottom: spacing.lg,
  },
  ctaBtn: { marginTop: spacing.sm },
  stepLabel: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
})
