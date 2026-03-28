import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import {
  CreditCard,
  Mic,
  Calendar,
  Bell,
  ChevronRight,
  LogOut,
  Package,
  Sparkles,
  Trash2,
  HelpCircle,
} from 'lucide-react-native'
import { useAuthStore } from '../../../stores/authStore'
import { colors, spacing, radius, shadows, webContentStyle } from '../../../constants/theme'
import { useRestaurant } from '../../../hooks/useRestaurant'
import { api } from '../../../lib/api/client'
import { supabase } from '../../../lib/supabase'

const MENU_ITEMS = [
  {
    id: 'subscription',
    label: 'Abonnement',
    description: 'Gérer votre plan et facturation',
    icon: CreditCard,
    route: '/(app)/settings/subscription',
    iconColor: colors.success,
  },
  {
    id: 'voice-agent',
    label: 'Agent vocal',
    description: 'Configurer votre standard IA',
    icon: Mic,
    route: '/(app)/settings/voice-agent',
    iconColor: colors.primary,
  },
  {
    id: 'google-calendar',
    label: 'Google Calendar',
    description: 'Synchronisation des réservations',
    icon: Calendar,
    route: '/(app)/settings/google-calendar',
    iconColor: colors.info,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'Alertes et résumés quotidiens',
    icon: Bell,
    route: '/(app)/settings/notifications',
    iconColor: colors.warning,
  },
  {
    id: 'ingredients',
    label: 'Ingrédients & stock',
    description: 'Gérer vos stocks et recettes',
    icon: Package,
    route: '/(app)/settings/ingredients',
    iconColor: colors.warning,
  },
  {
    id: 'support',
    label: 'Support & Aide',
    description: 'Tickets, FAQ et assistance',
    icon: HelpCircle,
    route: '/(app)/support',
    iconColor: colors.info,
  },
]

const TIER_LABELS: Record<string, string> = {
  starter: 'Starter',
  growth: 'Growth',
  premium: 'Premium',
}

const TIER_COLORS: Record<string, string> = {
  starter: colors.info,
  growth: colors.success,
  premium: colors.primary,
}

export default function SettingsScreen() {
  const router = useRouter()
  const signOut = useAuthStore((s) => s.signOut)
  const { data: restaurantData } = useRestaurant()
  const restaurant = restaurantData?.restaurant

  // États suppression de compte (période de grâce)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [deletionPassword, setDeletionPassword] = useState('')
  const [requestingDeletion, setRequestingDeletion] = useState(false)

  const tierColor = TIER_COLORS[restaurant?.subscription_tier ?? ''] ?? colors.textSecondary
  const tierLabel = TIER_LABELS[restaurant?.subscription_tier ?? ''] ?? (restaurant?.subscription_tier ?? '')

  // Étape 1 : première alerte d'avertissement
  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer mon compte',
      'Cette action planifiera la suppression définitive de votre compte, restaurant et données dans 30 jours. Vous pourrez annuler pendant ce délai.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Je comprends, continuer',
          style: 'destructive',
          onPress: handleDeleteAccountConfirm,
        },
      ],
    )
  }

  // Étape 2 : confirmation finale avant demande de mot de passe
  const handleDeleteAccountConfirm = () => {
    Alert.alert(
      'Confirmation finale',
      'Vous êtes sur le point de planifier la suppression de votre compte. Cette action déclenchera une période de grâce de 30 jours.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Continuer',
          style: 'destructive',
          onPress: () => setShowPasswordModal(true),
        },
      ],
    )
  }

  // Étape 3 : appel API avec le mot de passe
  const confirmDeletionRequest = async () => {
    setRequestingDeletion(true)
    try {
      await api.post<{ scheduledDeletionAt: string }>('/auth/request-deletion', {
        password: deletionPassword,
      })
      setShowPasswordModal(false)
      setDeletionPassword('')
      // Le compte est immédiatement supprimé côté serveur — on vide la session locale
      await supabase.auth.signOut().catch(() => undefined) // Vide AsyncStorage même si le compte est déjà supprimé
      await signOut() // Vide le state Zustand
      router.replace('/(auth)/login')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Une erreur est survenue'
      if (msg.includes('Mot de passe incorrect')) {
        Alert.alert('Mot de passe incorrect', 'Veuillez réessayer.')
      } else {
        Alert.alert('Erreur', msg)
      }
    } finally {
      setRequestingDeletion(false)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Paramètres</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.content, webContentStyle]} showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={[styles.profileAvatar, { backgroundColor: `${tierColor}18` }]}>
            <Sparkles size={24} color={tierColor} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{restaurant?.name ?? '—'}</Text>
            <View style={styles.profilePlanRow}>
              <View style={[styles.planDot, { backgroundColor: tierColor }]} />
              <Text style={[styles.profilePlan, { color: tierColor }]}>
                Plan {tierLabel}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: restaurant?.subscription_status === 'active'
                  ? colors.successLight
                  : colors.errorLight,
                borderColor: restaurant?.subscription_status === 'active'
                  ? 'rgba(52, 211, 153, 0.25)'
                  : 'rgba(248, 113, 113, 0.25)',
              },
            ]}
          >
            <Text style={[styles.statusPillText, {
              color: restaurant?.subscription_status === 'active' ? colors.success : colors.error,
            }]}>
              {restaurant?.subscription_status === 'active' ? 'Actif' : 'Inactif'}
            </Text>
          </View>
        </View>

        {/* Menu items */}
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, idx) => {
            const Icon = item.icon
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.menuItem,
                  idx < MENU_ITEMS.length - 1 && styles.menuItemBorder,
                ]}
                onPress={() => router.push(item.route as Parameters<typeof router.push>[0])}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.menuIconContainer,
                    { backgroundColor: `${item.iconColor}16` },
                  ]}
                >
                  <Icon size={18} color={item.iconColor} />
                </View>
                <View style={styles.menuItemContent}>
                  <Text style={styles.menuItemLabel}>{item.label}</Text>
                  <Text style={styles.menuItemDesc}>{item.description}</Text>
                </View>
                <ChevronRight size={16} color={colors.textMuted} />
              </TouchableOpacity>
            )
          })}
        </View>

        {/* App info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>ZanoxIA v1.0.0</Text>
        </View>

        {/* Se déconnecter */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={async () => {
            await signOut()
            router.replace('/(auth)/login')
          }}
          activeOpacity={0.75}
        >
          <LogOut size={16} color={colors.error} />
          <Text style={styles.signOutText}>Se déconnecter</Text>
        </TouchableOpacity>

        {/* Zone dangereuse */}
        <View style={styles.dangerZone}>
          <Text style={styles.dangerZoneTitle}>Zone dangereuse</Text>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDeleteAccount}
            activeOpacity={0.75}
          >
            <Trash2 size={16} color={colors.error} />
            <Text style={styles.deleteText}>Supprimer mon compte</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal de saisie du mot de passe */}
      <Modal
        visible={showPasswordModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowPasswordModal(false)
          setDeletionPassword('')
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Confirmer la suppression</Text>
            <Text style={styles.modalDesc}>
              Entrez votre mot de passe pour confirmer la planification de la suppression de votre compte.
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Mot de passe"
              placeholderTextColor={colors.textMuted}
              value={deletionPassword}
              onChangeText={setDeletionPassword}
              secureTextEntry
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => {
                  setShowPasswordModal(false)
                  setDeletionPassword('')
                }}
              >
                <Text style={styles.modalCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, (!deletionPassword || requestingDeletion) && styles.modalConfirmDisabled]}
                onPress={confirmDeletionRequest}
                disabled={!deletionPassword || requestingDeletion}
              >
                <Text style={styles.modalConfirmText}>
                  {requestingDeletion ? 'Vérification…' : 'Confirmer'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  screenTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...shadows.sm,
  },
  profileAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: { flex: 1 },
  profileName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  profilePlanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 3,
  },
  planDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  profilePlan: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuIconContainer: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemContent: { flex: 1 },
  menuItemLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  menuItemDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  appInfo: {
    alignItems: 'center',
  },
  appInfoText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorLight,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.25)',
  },
  signOutText: {
    color: colors.error,
    fontSize: 14,
    fontWeight: '600',
  },
  dangerZone: {
    gap: spacing.sm,
  },
  dangerZoneTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.error,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorLight,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.25)',
  },
  deleteText: {
    color: colors.error,
    fontSize: 14,
    fontWeight: '600',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalContainer: {
    width: '100%',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    gap: spacing.md,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  modalInput: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.textPrimary,
    fontSize: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  modalCancel: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalCancelText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  modalConfirm: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.error,
    alignItems: 'center',
  },
  modalConfirmDisabled: {
    opacity: 0.4,
  },
  modalConfirmText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
})
