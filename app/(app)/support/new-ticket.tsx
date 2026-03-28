import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateTicket } from '../../../hooks/useSupport'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { colors, spacing, radius } from '../../../constants/theme'

const CATEGORIES = [
  { id: 'technical', label: 'Problème technique' },
  { id: 'billing', label: 'Facturation' },
  { id: 'setup', label: 'Demande de setup' },
  { id: 'menu', label: 'Aide menu' },
  { id: 'feature', label: 'Suggestion de fonctionnalité' },
  { id: 'other', label: 'Autre' },
]

const ticketSchema = z.object({
  subject: z.string().min(5, 'Sujet requis (min. 5 caractères)'),
  category: z.string().min(1, 'Catégorie requise'),
  message: z.string().min(20, 'Message requis (min. 20 caractères)'),
})

type TicketForm = z.infer<typeof ticketSchema>

export default function NewTicketScreen() {
  const router = useRouter()
  const createTicket = useCreateTicket()
  const [selectedCategory, setSelectedCategory] = useState('')

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TicketForm>({
    resolver: zodResolver(ticketSchema),
    defaultValues: { subject: '', category: '', message: '' },
  })

  const onSubmit = async (data: TicketForm) => {
    try {
      await createTicket.mutateAsync(data)
      router.back()
    } catch {
      // Error handled by mutation
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouveau ticket</Text>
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
          <Controller
            control={control}
            name="subject"
            render={({ field: { onChange, value } }) => (
              <Input
                label="Sujet"
                placeholder="Décrivez brièvement votre problème"
                value={value}
                onChangeText={onChange}
                error={errors.subject?.message}
              />
            )}
          />

          <Text style={styles.label}>Catégorie</Text>
          {errors.category && (
            <Text style={styles.fieldError}>{errors.category.message}</Text>
          )}
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.catChip,
                  selectedCategory === cat.id && styles.catChipActive,
                ]}
                onPress={() => {
                  setSelectedCategory(cat.id)
                  setValue('category', cat.id, { shouldValidate: true })
                }}
              >
                <Text
                  style={[
                    styles.catText,
                    selectedCategory === cat.id && styles.catTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Controller
            control={control}
            name="message"
            render={({ field: { onChange, value } }) => (
              <View style={styles.textareaContainer}>
                <Text style={styles.label}>Message</Text>
                <TextInput
                  style={[
                    styles.textarea,
                    errors.message ? styles.textareaError : null,
                  ]}
                  value={value}
                  onChangeText={onChange}
                  multiline
                  numberOfLines={6}
                  placeholder="Décrivez en détail votre problème ou question..."
                  placeholderTextColor={colors.textSecondary}
                  textAlignVertical="top"
                />
                {errors.message && (
                  <Text style={styles.fieldError}>{errors.message.message}</Text>
                )}
              </View>
            )}
          />

          <Button
            title="Envoyer le ticket"
            onPress={handleSubmit(onSubmit)}
            loading={createTicket.isPending}
            fullWidth
            style={styles.submitBtn}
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  fieldError: {
    fontSize: 12,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  catChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  catChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  catText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  catTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  textareaContainer: { marginBottom: spacing.lg },
  textarea: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    minHeight: 140,
  },
  textareaError: {
    borderColor: colors.error,
  },
  submitBtn: {},
})
