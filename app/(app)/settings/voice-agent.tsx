import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { ArrowLeft, Phone, Copy, Lock } from 'lucide-react-native'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { colors, spacing, radius } from '../../../constants/theme'
import { useSubscription } from '../../../hooks/useSubscription'

const DAYS = [
  { key: 'monday', label: 'Lundi' },
  { key: 'tuesday', label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday', label: 'Jeudi' },
  { key: 'friday', label: 'Vendredi' },
  { key: 'saturday', label: 'Samedi' },
  { key: 'sunday', label: 'Dimanche' },
]

const agentSchema = z.object({
  agent_name: z.string().min(1, 'Prénom requis'),
  welcome_message: z.string().min(10, "Message d'accueil requis"),
  max_items_per_order: z.string().regex(/^\d+$/, 'Entier requis'),
  max_order_price: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Montant valide requis'),
  average_ticket: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Montant valide requis'),
})

type AgentForm = z.infer<typeof agentSchema>

interface DaySchedule {
  open: string
  close: string
  closed: boolean
}

export default function VoiceAgentScreen() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [isActive, setIsActive] = useState(true)
  const PHONE_NUMBER = '+33 1 23 45 67 89' // Mock phone number

  const { data: subData, isLoading: subLoading } = useSubscription()
  const sub = subData?.subscription
  const hasAccess =
    (sub?.trial_started_at !== null && sub?.trial_started_at !== undefined) ||
    sub?.status === 'active' ||
    sub?.status === 'trial'

  const [schedule, setSchedule] = useState<Record<string, DaySchedule>>(
    DAYS.reduce((acc, day) => {
      acc[day.key] = {
        open: '12:00',
        close: '22:00',
        closed: day.key === 'sunday',
      }
      return acc
    }, {} as Record<string, DaySchedule>)
  )

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AgentForm>({
    resolver: zodResolver(agentSchema),
    defaultValues: {
      agent_name: 'Sophie',
      welcome_message:
        "Bonjour ! Je suis Sophie de Tacos & Co. Comment puis-je vous aider aujourd'hui ?",
      max_items_per_order: '10',
      max_order_price: '100',
      average_ticket: '25',
    },
  })

  const onSave = async (_data: AgentForm) => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      router.back()
    }, 800)
  }

  const toggleDay = (key: string) => {
    setSchedule((prev) => ({
      ...prev,
      [key]: { ...prev[key], closed: !prev[key].closed },
    }))
  }

  const updateTime = (key: string, field: 'open' | 'close', value: string) => {
    setSchedule((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }))
  }

  if (!subLoading && !hasAccess) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Agent vocal</Text>
          <View style={{ width: 36 }} />
        </View>
        <View style={styles.paywallContainer}>
          <View style={styles.paywallIconWrap}>
            <Lock size={32} color={colors.primary} />
          </View>
          <Text style={styles.paywallTitle}>Accès restreint</Text>
          <Text style={styles.paywallText}>
            Activez votre essai gratuit pour accéder à la configuration de l'agent vocal.
          </Text>
          <Button
            title="Démarrer l'essai gratuit"
            onPress={() => router.push('/(app)/settings/subscription')}
            fullWidth
            style={styles.paywallBtn}
          />
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Agent vocal</Text>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Phone number */}
          <View style={styles.phoneCard}>
            <Phone size={20} color={colors.primary} />
            <View style={styles.phoneInfo}>
              <Text style={styles.phoneLabel}>Numéro attribué</Text>
              <Text style={styles.phoneNumber}>{PHONE_NUMBER}</Text>
            </View>
            <TouchableOpacity style={styles.copyBtn}>
              <Copy size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Active toggle */}
          <View style={styles.activeToggle}>
            <View>
              <Text style={styles.activeLabel}>Agent actif</Text>
              <Text style={styles.activeHint}>
                {isActive
                  ? 'Répond actuellement aux appels'
                  : 'Ne répond pas aux appels'}
              </Text>
            </View>
            <Switch
              value={isActive}
              onValueChange={setIsActive}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={isActive ? colors.primary : colors.switchThumbInactive}
            />
          </View>

          <Text style={styles.sectionTitle}>Identité</Text>

          <Controller
            control={control}
            name="agent_name"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Prénom de l'agent"
                value={value}
                onChangeText={onChange}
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
                  placeholderTextColor={colors.textSecondary}
                  textAlignVertical="top"
                />
                {errors.welcome_message && (
                  <Text style={styles.fieldError}>
                    {errors.welcome_message.message}
                  </Text>
                )}
              </View>
            )}
          />

          <Text style={styles.sectionTitle}>Paramètres</Text>

          <View style={styles.row}>
            <Controller
              control={control}
              name="max_items_per_order"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Max. articles/commande"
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
                value={value}
                onChangeText={onChange}
                keyboardType="decimal-pad"
                hint="Utilisé pour les statistiques de ROI"
                error={errors.average_ticket?.message}
              />
            )}
          />

          <Text style={styles.sectionTitle}>Horaires</Text>

          <View style={styles.scheduleContainer}>
            {DAYS.map((day, idx) => (
              <View
                key={day.key}
                style={[
                  styles.dayRow,
                  idx < DAYS.length - 1 && styles.dayRowBorder,
                ]}
              >
                <Text style={styles.dayLabel}>{day.label}</Text>
                <Switch
                  value={!schedule[day.key].closed}
                  onValueChange={() => toggleDay(day.key)}
                  trackColor={{ false: colors.border, true: colors.primaryLight }}
                  thumbColor={
                    !schedule[day.key].closed ? colors.primary : colors.switchThumbInactive
                  }
                />
                {!schedule[day.key].closed ? (
                  <View style={styles.timeRow}>
                    <TextInput
                      style={styles.timeInput}
                      value={schedule[day.key].open}
                      onChangeText={(v) => updateTime(day.key, 'open', v)}
                      placeholder="12:00"
                    />
                    <Text style={styles.timeSep}>—</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={schedule[day.key].close}
                      onChangeText={(v) => updateTime(day.key, 'close', v)}
                      placeholder="22:00"
                    />
                  </View>
                ) : (
                  <Text style={styles.closedText}>Fermé</Text>
                )}
              </View>
            ))}
          </View>

          <Button
            title="Enregistrer"
            onPress={handleSubmit(onSave)}
            loading={saving}
            fullWidth
            style={{ marginTop: spacing.sm }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { padding: spacing.xs },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  phoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
    marginBottom: spacing.sm,
  },
  phoneInfo: { flex: 1 },
  phoneLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  phoneNumber: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginTop: 2 },
  copyBtn: { padding: spacing.xs },
  activeToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  activeLabel: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  activeHint: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  label: { fontSize: 13, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.xs },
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
  fieldError: { fontSize: 12, color: colors.error, marginTop: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.sm },
  halfInput: { flex: 1, marginBottom: spacing.md },
  scheduleContainer: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  dayRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  dayLabel: { width: 90, fontSize: 14, fontWeight: '500', color: colors.textPrimary },
  timeRow: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'flex-end' },
  timeInput: {
    width: 58,
    textAlign: 'center',
    fontSize: 13,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 4,
  },
  timeSep: { color: colors.textSecondary, marginHorizontal: spacing.xs },
  closedText: { flex: 1, textAlign: 'right', fontSize: 13, color: colors.textSecondary, fontStyle: 'italic' },
  paywallContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  paywallIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  paywallTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  paywallText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  paywallBtn: {},
})
