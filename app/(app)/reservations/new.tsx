import { zodResolver } from '@hookform/resolvers/zod'
import { addDays, format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useRouter } from 'expo-router'
import { ArrowLeft, Minus, Plus } from 'lucide-react-native'
import React, { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { z } from 'zod'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { colors, radius, spacing } from '../../../constants/theme'
import { useCreateReservation } from '../../../hooks/useReservations'

const TIME_SLOTS = [
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '19:00', '19:30', '20:00', '20:30',
  '21:00', '21:30',
]

const today = new Date()
const DATE_CHIPS = [
  { label: "Aujourd'hui", date: format(today, 'yyyy-MM-dd') },
  { label: 'Demain', date: format(addDays(today, 1), 'yyyy-MM-dd') },
  { label: format(addDays(today, 2), 'EEE d', { locale: fr }), date: format(addDays(today, 2), 'yyyy-MM-dd') },
]

const schema = z.object({
  customer_name: z.string().min(2, 'Nom requis (min. 2 caractères).'),
  customer_phone: z.string().optional(),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function NewReservationScreen() {
  const router = useRouter()
  const createReservation = useCreateReservation()
  const [partySizeValue, setPartySizeValue] = useState(2)
  const [selectedDate, setSelectedDate] = useState(DATE_CHIPS[0].date)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { customer_name: '', customer_phone: '', notes: '' },
  })

  const onSubmit = async (data: FormData) => {
    if (!selectedTime) {
      Alert.alert('Heure manquante', 'Veuillez sélectionner un créneau horaire.')
      return
    }
    createReservation.mutate(
      {
        customer_name: data.customer_name,
        customer_phone: data.customer_phone || undefined,
        party_size: partySizeValue,
        reservation_date: selectedDate,
        reservation_time: selectedTime,
        notes: data.notes || undefined,
      },
      {
        onSuccess: () => router.back(),
        onError: (err) => {
          const message = err instanceof Error ? err.message : 'Une erreur est survenue.'
          Alert.alert('Erreur', message)
        },
      },
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle réservation</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Nom client */}
          <Controller
            control={control}
            name="customer_name"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Nom du client"
                placeholder="Marie Dupont"
                value={value}
                onChangeText={onChange}
                error={errors.customer_name?.message}
                autoCapitalize="words"
              />
            )}
          />

          {/* Téléphone (optionnel) */}
          <Controller
            control={control}
            name="customer_phone"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Téléphone (optionnel)"
                placeholder="06 12 34 56 78"
                value={value ?? ''}
                onChangeText={onChange}
                keyboardType="phone-pad"
              />
            )}
          />

          {/* Nombre de couverts */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Couverts</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity
                style={[styles.counterBtn, partySizeValue <= 1 && styles.counterBtnDisabled]}
                onPress={() => setPartySizeValue((v) => Math.max(1, v - 1))}
                disabled={partySizeValue <= 1}
              >
                <Minus size={16} color={partySizeValue <= 1 ? colors.textMuted : colors.primary} />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{partySizeValue}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setPartySizeValue((v) => v + 1)}
              >
                <Plus size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Date */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Date</Text>
            <View style={styles.chipRow}>
              {DATE_CHIPS.map((chip) => (
                <TouchableOpacity
                  key={chip.date}
                  style={[styles.chip, selectedDate === chip.date && styles.chipActive]}
                  onPress={() => setSelectedDate(chip.date)}
                >
                  <Text style={[styles.chipText, selectedDate === chip.date && styles.chipTextActive]}>
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Heure */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Heure</Text>
            <View style={styles.timeGrid}>
              {TIME_SLOTS.map((slot) => (
                <TouchableOpacity
                  key={slot}
                  style={[styles.timeSlot, selectedTime === slot && styles.timeSlotActive]}
                  onPress={() => setSelectedTime(slot)}
                >
                  <Text style={[styles.timeSlotText, selectedTime === slot && styles.timeSlotTextActive]}>
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Notes */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Notes (optionnel)</Text>
            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.textarea}
                  value={value ?? ''}
                  onChangeText={onChange}
                  multiline
                  numberOfLines={3}
                  placeholder="Allergie, anniversaire, table en terrasse…"
                  placeholderTextColor={colors.textMuted}
                />
              )}
            />
          </View>

          <Button
            title={createReservation.isPending ? 'Enregistrement…' : 'Confirmer la réservation'}
            onPress={handleSubmit(onSubmit)}
            fullWidth
            disabled={createReservation.isPending}
            style={styles.cta}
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  backBtn: { padding: spacing.xs },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    letterSpacing: -0.3,
  },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
  fieldBlock: { gap: spacing.xs },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  counterBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnDisabled: {
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  counterValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    minWidth: 32,
    textAlign: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: 'rgba(232, 145, 77, 0.35)',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'capitalize',
  },
  chipTextActive: { color: colors.primary },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  timeSlot: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm - 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  timeSlotActive: {
    backgroundColor: colors.primaryLight,
    borderColor: 'rgba(232, 145, 77, 0.35)',
  },
  timeSlotText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  timeSlotTextActive: { color: colors.primary },
  textarea: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  cta: { marginTop: spacing.sm },
})
