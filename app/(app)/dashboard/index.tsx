import { useQueryClient } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useRouter } from 'expo-router'
import {
  AlertCircle,
  Calendar,
  Phone,
  ShoppingBag,
  Zap,
} from 'lucide-react-native'
import React, { useState } from 'react'
import {
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AgentStatusBadge } from '../../../components/ui/AgentStatusBadge'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ErrorRetry } from '../../../components/ui/ErrorRetry'
import { LockedFeatureCard } from '../../../components/ui/LockedFeatureCard'
import { SkeletonList, SkeletonStatCard } from '../../../components/ui/SkeletonLoader'
import { TrialBannerV2 } from '../../../components/ui/TrialBannerV2'
import { colors, radius, shadows, spacing, webContentStyle } from '../../../constants/theme'
import { useReservations } from '../../../hooks/useReservations'
import { useRestaurant } from '../../../hooks/useRestaurant'

interface StatCardProps {
  icon: React.ReactNode
  value: string | number
  label: string
  color?: string
}

function StatCard({ icon, value, label, color = colors.primary }: StatCardProps) {
  return (
    <Card style={styles.statCard} shadow="sm">
      <View style={[styles.statIcon, { backgroundColor: `${color}18` }]}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  )
}

export default function DashboardScreen() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useRestaurant()
  const [toggleModalVisible, setToggleModalVisible] = useState(false)
  const [agentActive, setAgentActive] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const today = new Date().toISOString().split('T')[0]
  const { data: reservationsData } = useReservations(today)

  const restaurant = data?.restaurant

  const onRefresh = async () => {
    setRefreshing(true)
    await Promise.all([
      refetch(),
      queryClient.invalidateQueries({ queryKey: ['reservations'] }),
    ])
    setRefreshing(false)
  }

  if (isLoading && !refreshing) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <View>
            <View style={{ width: 120, height: 20, backgroundColor: colors.surfaceElevated, borderRadius: 4, marginBottom: 6 }} />
            <View style={{ width: 160, height: 14, backgroundColor: colors.surfaceElevated, borderRadius: 4 }} />
          </View>
        </View>
        <ScrollView contentContainerStyle={[styles.content, webContentStyle]}>
          <View style={styles.statsRow}>
            {[0, 1].map((i) => <SkeletonStatCard key={i} />)}
          </View>
          <SkeletonList count={3} />
        </ScrollView>
      </SafeAreaView>
    )
  }

  if (isError || !restaurant) {
    return (
      <SafeAreaView style={styles.safe}>
        <ErrorRetry message="Impossible de charger le tableau de bord." onRetry={refetch} />
      </SafeAreaView>
    )
  }

  const quota = restaurant.monthly_calls_used / restaurant.monthly_calls_included
  const quotaWarning = quota >= 0.8

  const todayReservations = reservationsData?.reservations ?? []
  const callsToday = restaurant.monthly_calls_used // approximation si pas de stat dédiée

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <Text style={styles.headerSubtitle}>
            {todayReservations.length} réservation{todayReservations.length !== 1 ? 's' : ''} aujourd'hui
          </Text>
        </View>
        <AgentStatusBadge
          isActive={agentActive}
          onPress={() => setToggleModalVisible(true)}
          size="md"
        />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, webContentStyle]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Trial Banner V2 */}
        {restaurant.subscription_status === 'trial' && restaurant.trial_ends_at && (
          <TrialBannerV2
            trialEndsAt={restaurant.trial_ends_at}
            onPress={() => router.push('/(app)/settings/subscription')}
          />
        )}

        {/* Alerte quota */}
        {quotaWarning && (
          <View style={[styles.alert, styles.alertWarning]}>
            <AlertCircle size={15} color={colors.warning} />
            <Text style={styles.alertText}>
              {Math.round(quota * 100)}% du quota d'appels atteint ce mois-ci
            </Text>
          </View>
        )}

        {/* Stats du jour */}
        <Text style={styles.sectionLabel}>AUJOURD'HUI</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
        >
          <StatCard
            icon={<Phone size={18} color={colors.primary} />}
            value={callsToday}
            label="Appels ce mois"
          />
          <StatCard
            icon={<Calendar size={18} color={colors.success} />}
            value={todayReservations.length}
            label="Réservations"
            color={colors.success}
          />
        </ScrollView>

        {/* Quota appels */}
        <Card style={styles.quotaCard} shadow="sm">
          <View style={styles.quotaHeader}>
            <Text style={styles.quotaTitle}>Appels ce mois</Text>
            <Text style={[styles.quotaCount, { color: quotaWarning ? colors.warning : colors.textPrimary }]}>
              {restaurant.monthly_calls_used}
              <Text style={styles.quotaTotal}> / {restaurant.monthly_calls_included}</Text>
            </Text>
          </View>
          <View style={styles.quotaTrack}>
            <View
              style={[
                styles.quotaFill,
                {
                  width: `${Math.min(quota * 100, 100)}%` as `${number}%`,
                  backgroundColor: quotaWarning ? colors.warning : colors.primary,
                },
              ]}
            />
          </View>
          <Text style={styles.quotaHint}>
            {restaurant.monthly_calls_included - restaurant.monthly_calls_used} appels restants ce mois
          </Text>
        </Card>

        {/* Réservations à venir */}
        <Text style={styles.sectionLabel}>RÉSERVATIONS À VENIR</Text>
        {todayReservations.length === 0 ? (
          <View style={styles.emptyState}>
            <Calendar size={28} color={colors.textMuted} />
            <Text style={styles.emptyStateText}>Aucune réservation aujourd'hui</Text>
            <TouchableOpacity
              style={styles.emptyStateCta}
              onPress={() => router.push('/(app)/reservations/new')}
            >
              <Text style={styles.emptyStateCtaText}>+ Ajouter une réservation</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.activityList}>
            {todayReservations.slice(0, 4).map((r) => (
              <TouchableOpacity
                key={r.id}
                style={styles.activityItem}
                onPress={() => router.push(`/(app)/reservations/${r.id}`)}
              >
                <View style={[styles.activityDot, {
                  backgroundColor: r.status === 'pending' ? colors.warning : colors.success
                }]} />
                <View style={styles.activityContent}>
                  <Text style={styles.activityText}>
                    {r.customer_name} — {r.party_size} pers. à {r.reservation_time}
                  </Text>
                  <Text style={styles.activityTime}>
                    {formatDistanceToNow(new Date(r.created_at), { addSuffix: true, locale: fr })}
                  </Text>
                </View>
                {'source' in r && r.source === 'agent' && (
                  <View style={styles.agentBadge}>
                    <Zap size={10} color={colors.primary} />
                    <Text style={styles.agentBadgeText}>IA</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
            {todayReservations.length > 4 && (
              <TouchableOpacity
                style={styles.viewAllBtn}
                onPress={() => router.push('/(app)/reservations')}
              >
                <Text style={styles.viewAllText}>
                  Voir toutes les réservations ({todayReservations.length}) →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Teaser Click & Collect */}
        <Text style={styles.sectionLabel}>BIENTÔT DISPONIBLE</Text>
        <LockedFeatureCard
          title="Click & Collect"
          description="Votre agent prend les commandes par téléphone — sans intermédiaire. Disponible avec le plan Growth."
          requiredPlan="growth"
          icon={<ShoppingBag size={20} color={colors.textSecondary} />}
          onUpgrade={() => router.push('/(app)/settings/subscription')}
        />
      </ScrollView>

      {/* Modal toggle agent */}
      <Modal
        visible={toggleModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setToggleModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={[styles.modalIconWrap, { backgroundColor: agentActive ? colors.errorLight : colors.primaryLight }]}>
              <Zap size={28} color={agentActive ? colors.error : colors.primary} />
            </View>
            <Text style={styles.modalTitle}>
              {agentActive ? 'Désactiver le standard ?' : 'Activer le standard ?'}
            </Text>
            <Text style={styles.modalText}>
              {agentActive
                ? 'Votre agent vocal ne répondra plus aux appels entrants.'
                : "Votre agent vocal répondra à nouveau aux appels de vos clients."}
            </Text>
            <View style={styles.modalActions}>
              <Button
                title="Annuler"
                variant="secondary"
                onPress={() => setToggleModalVisible(false)}
                style={styles.modalBtn}
              />
              <Button
                title={agentActive ? 'Désactiver' : 'Activer'}
                variant={agentActive ? 'danger' : 'primary'}
                onPress={() => {
                  setAgentActive((v) => !v)
                  setToggleModalVisible(false)
                }}
                style={styles.modalBtn}
              />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {},
  restaurantName: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl + spacing.xl,
    gap: spacing.md,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: -spacing.xs,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
  },
  alertWarning: {
    backgroundColor: colors.warningLight,
    borderColor: 'rgba(251, 191, 36, 0.25)',
  },
  alertText: {
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  statCard: {
    width: 140,
    alignItems: 'flex-start',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  quotaCard: {
    gap: spacing.xs,
  },
  quotaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: spacing.xs,
  },
  quotaTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  quotaCount: {
    fontSize: 16,
    fontWeight: '700',
  },
  quotaTotal: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.textSecondary,
  },
  quotaTrack: {
    height: 5,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  quotaFill: {
    height: '100%',
    borderRadius: 3,
  },
  quotaHint: {
    fontSize: 11,
    color: colors.textMuted,
  },
  emptyState: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
  },
  emptyStateCta: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
  },
  emptyStateCtaText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  activityList: {
    gap: spacing.xs + 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  activityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 5,
    flexShrink: 0,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 19,
  },
  activityTime: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 3,
  },
  agentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'center',
  },
  agentBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
  },
  viewAllBtn: {
    padding: spacing.sm,
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.lg,
  },
  modalIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: spacing.xl,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
  },
  modalBtn: {
    flex: 1,
  },
})
