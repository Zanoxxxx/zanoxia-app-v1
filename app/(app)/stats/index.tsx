import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Share,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Clock, TrendingUp, Phone, CalendarCheck, ShoppingBag, Share2 } from 'lucide-react-native'
import { useStats } from '../../../hooks/useStats'
import { useRestaurant } from '../../../hooks/useRestaurant'
import { SkeletonList } from '../../../components/ui/SkeletonLoader'
import { ErrorRetry } from '../../../components/ui/ErrorRetry'
import { Card } from '../../../components/ui/Card'
import { SubscriptionGate } from '../../../components/ui/SubscriptionGate'
import { colors, spacing, radius, shadows, webContentStyle } from '../../../constants/theme'
import { mockStats } from '../../../lib/mock-data'

type Period = '7d' | '30d' | '3m' | 'all'

const PERIODS: { key: Period; label: string }[] = [
  { key: '7d', label: '7 j' },
  { key: '30d', label: '30 j' },
  { key: '3m', label: '3 mois' },
  { key: 'all', label: 'Tout' },
]

const DAYS_SHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

const OUTCOME_LABELS: Record<string, string> = {
  reservation_created: 'Réservation créée',
  order_created: 'Commande créée',
  info_provided: 'Information fournie',
  transferred: 'Transféré',
  no_answer: 'Sans réponse',
  out_of_scope: 'Hors périmètre',
}

const OUTCOME_COLORS: Record<string, string> = {
  reservation_created: colors.success,
  order_created: colors.primary,
  info_provided: colors.info,
  transferred: colors.purple,
  no_answer: colors.textMuted,
  out_of_scope: colors.error,
}

function HeatmapCell({ count, maxCount }: { count: number; maxCount: number }) {
  const intensity = maxCount > 0 ? count / maxCount : 0
  const bg =
    count === 0
      ? colors.border
      : `rgba(232, 145, 77, ${0.12 + intensity * 0.85})`

  return <View style={[styles.heatCell, { backgroundColor: bg }]} />
}

export default function StatsScreen() {
  const [period, setPeriod] = useState<Period>('30d')
  const { data, isLoading, isError, refetch } = useStats(period)
  const { data: restaurantData } = useRestaurant()
  const subscriptionStatus = restaurantData?.restaurant?.subscription_status

  const stats = {
    ...mockStats,
    ...data,
    calls: { ...mockStats.calls, ...(data?.calls ?? {}) },
    reservations: { ...mockStats.reservations, ...(data?.reservations ?? {}) },
    orders: { ...mockStats.orders, ...(data?.orders ?? {}) },
    heatmap: data?.heatmap ?? mockStats.heatmap,
  }

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          `📊 Rapport ZanoxIA — ${period}\n\n` +
          `⏱ ${stats.time_saved_hours.toFixed(1)}h libérées\n` +
          `📞 ${stats.calls.total} appels gérés\n` +
          `🏆 ROI × ${stats.roi_multiplier.toFixed(1)}\n` +
          `💰 CA via réservations : ${stats.reservations.revenue}€\n` +
          `🛒 CA via commandes : ${stats.orders.revenue}€`,
      })
    } catch {}
  }

  // Vérification abonnement en priorité — pas besoin de charger les stats si inactif
  // On attend que restaurantData soit chargé (undefined = chargement en cours)
  if (subscriptionStatus === 'inactive') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Statistiques</Text>
        </View>
        <SubscriptionGate
          subscriptionStatus={subscriptionStatus}
          mode="replace"
          message="Les statistiques sont disponibles dès votre premier mois d'abonnement."
        >
          <View />
        </SubscriptionGate>
      </SafeAreaView>
    )
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Statistiques</Text>
        </View>
        <SkeletonList count={5} />
      </SafeAreaView>
    )
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.safe}>
        <ErrorRetry message="Impossible de charger les statistiques." onRetry={refetch} />
      </SafeAreaView>
    )
  }

  const maxHeatCount = Math.max(...stats.heatmap.map((d) => d.count), 1)
  const totalRevenue = stats.reservations.revenue + stats.orders.revenue
  const outcomesTotal = Object.values(stats.calls.by_outcome).reduce(
    (a, b) => a + b,
    0
  )

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Statistiques</Text>
        <TouchableOpacity onPress={handleShare} style={styles.shareBtn}>
          <Share2 size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Period selector */}
      <View style={styles.periodRow}>
        {PERIODS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[styles.periodBtn, period === p.key && styles.periodBtnActive]}
            onPress={() => setPeriod(p.key)}
          >
            <Text
              style={[
                styles.periodBtnText,
                period === p.key && styles.periodBtnTextActive,
              ]}
            >
              {p.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, webContentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {/* HERO — Temps libéré */}
        <View style={styles.heroCard}>
          <View style={styles.heroLeft}>
            <View style={styles.heroIconWrap}>
              <Clock size={20} color={colors.primary} />
            </View>
            <Text style={styles.heroLabel}>TEMPS LIBÉRÉ</Text>
            <Text style={styles.heroValue}>{stats.time_saved_hours.toFixed(1)}h</Text>
            <Text style={styles.heroSub}>
              ≈ {(stats.time_saved_hours / 8).toFixed(1)} journées de travail économisées
            </Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroRight}>
            <View style={styles.heroStatBlock}>
              <Text style={styles.heroStatValue}>×{stats.roi_multiplier.toFixed(1)}</Text>
              <Text style={styles.heroStatLabel}>ROI</Text>
            </View>
            <View style={styles.heroStatBlock}>
              <Text style={[styles.heroStatValue, { color: colors.success }]}>{stats.calls.total}</Text>
              <Text style={styles.heroStatLabel}>Appels</Text>
            </View>
          </View>
        </View>

        {/* Revenus */}
        <Text style={styles.sectionLabel}>CA GÉNÉRÉ</Text>
        <View style={styles.revenueGrid}>
          <Card style={styles.revenueCard} shadow="sm">
            <Text style={styles.revenueLine}>Réservations</Text>
            <Text style={styles.revenueValue}>{stats.reservations.revenue}€</Text>
          </Card>
          <Card style={styles.revenueCard} shadow="sm">
            <Text style={styles.revenueLine}>Commandes</Text>
            <Text style={styles.revenueValue}>{stats.orders.revenue}€</Text>
          </Card>
          <Card style={[styles.revenueCard, styles.roiCard]} shadow="sm">
            <Text style={[styles.revenueLine, { color: colors.primary }]}>Total</Text>
            <Text style={[styles.revenueValue, { color: colors.primary }]}>{totalRevenue}€</Text>
          </Card>
        </View>

        {/* Appels simultanés */}
        <Text style={styles.sectionLabel}>APPELS SIMULTANÉS</Text>
        <Card shadow="sm" style={styles.simultaneousCard}>
          <View style={styles.simultaneousRow}>
            <View style={styles.simultaneousStat}>
              <Text style={styles.simultaneousValue}>{stats.calls.simultaneous_record}</Text>
              <Text style={styles.simultaneousLabel}>Record</Text>
            </View>
            <View style={styles.simultaneousDivider} />
            <View style={styles.simultaneousStat}>
              <Text style={styles.simultaneousValue}>
                {stats.calls.simultaneous_occurrences}
              </Text>
              <Text style={styles.simultaneousLabel}>Occurrences</Text>
            </View>
            <View style={styles.simultaneousDivider} />
            <View style={styles.simultaneousStat}>
              <Text style={[styles.simultaneousValue, { color: colors.success }]}>
                {stats.calls.lost_without_agent}
              </Text>
              <Text style={styles.simultaneousLabel}>Sauvés</Text>
            </View>
          </View>
          <Text style={styles.simultaneousNote}>
            {stats.calls.lost_without_agent} appels auraient été perdus sans l'agent
          </Text>
        </Card>

        {/* Volume */}
        <Text style={styles.sectionLabel}>VOLUME ET CONVERSION</Text>
        <View style={styles.volumeGrid}>
          <Card style={styles.volumeCard} shadow="sm">
            <Phone size={18} color={colors.primary} />
            <Text style={styles.volumeValue}>{stats.calls.total}</Text>
            <Text style={styles.volumeLabel}>Appels</Text>
            {stats.calls.delta !== 0 && (
              <Text
                style={[
                  styles.volumeDelta,
                  { color: stats.calls.delta > 0 ? colors.success : colors.error },
                ]}
              >
                {stats.calls.delta > 0 ? '+' : ''}{stats.calls.delta}%
              </Text>
            )}
          </Card>
          <Card style={styles.volumeCard} shadow="sm">
            <TrendingUp size={18} color={colors.success} />
            <Text style={[styles.volumeValue, { color: colors.success }]}>
              {(stats.conversion_rate * 100).toFixed(0)}%
            </Text>
            <Text style={styles.volumeLabel}>Conversion</Text>
          </Card>
          <Card style={styles.volumeCard} shadow="sm">
            <CalendarCheck size={18} color={colors.success} />
            <Text style={[styles.volumeValue, { color: colors.success }]}>
              {stats.reservations.total}
            </Text>
            <Text style={styles.volumeLabel}>Réservations</Text>
          </Card>
          <Card style={styles.volumeCard} shadow="sm">
            <ShoppingBag size={18} color={colors.info} />
            <Text style={[styles.volumeValue, { color: colors.info }]}>
              {stats.orders.total}
            </Text>
            <Text style={styles.volumeLabel}>Commandes</Text>
          </Card>
        </View>

        {/* Heatmap */}
        <Text style={styles.sectionLabel}>ACTIVITÉ HEURE × JOUR</Text>
        <Card shadow="sm" style={styles.heatmapCard}>
          <View style={styles.heatmapDaysRow}>
            <View style={{ width: 28 }} />
            {DAYS_SHORT.map((d) => (
              <Text key={d} style={styles.heatDayLabel}>
                {d}
              </Text>
            ))}
          </View>
          {Array.from({ length: 24 }, (_, hour) => (
            <View key={hour} style={styles.heatRow}>
              <Text style={styles.heatHourLabel}>
                {hour % 3 === 0 ? `${hour}h` : ''}
              </Text>
              {DAYS_SHORT.map((_, day) => {
                const cell = stats.heatmap.find(
                  (d) => d.hour === hour && d.day === day
                )
                return (
                  <HeatmapCell
                    key={day}
                    count={cell?.count ?? 0}
                    maxCount={maxHeatCount}
                  />
                )
              })}
            </View>
          ))}
        </Card>

        {/* Outcomes */}
        <Text style={styles.sectionLabel}>RÉSULTAT DES APPELS</Text>
        <Card shadow="sm" style={styles.outcomesCard}>
          {Object.entries(stats.calls.by_outcome).map(([outcome, count]) => {
            const pct = outcomesTotal > 0 ? (count / outcomesTotal) * 100 : 0
            return (
              <View key={outcome} style={styles.outcomeRow}>
                <Text style={styles.outcomeName} numberOfLines={1}>
                  {OUTCOME_LABELS[outcome] ?? outcome}
                </Text>
                <View style={styles.outcomeBar}>
                  <View
                    style={[
                      styles.outcomeBarFill,
                      {
                        width: `${pct}%`,
                        backgroundColor: OUTCOME_COLORS[outcome] ?? colors.textSecondary,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.outcomeCount}>
                  {count} ({pct.toFixed(0)}%)
                </Text>
              </View>
            )
          })}
        </Card>

        {/* Résumé / export */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Résumé de la période</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryValue}>{stats.calls.total}</Text>
              <Text style={styles.summaryLabel}>Appels gérés</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryValue}>{stats.time_saved_hours.toFixed(0)}h</Text>
              <Text style={styles.summaryLabel}>Économisées</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryValue}>{totalRevenue}€</Text>
              <Text style={styles.summaryLabel}>CA généré</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryValue}>×{stats.roi_multiplier.toFixed(1)}</Text>
              <Text style={styles.summaryLabel}>ROI</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.exportBtn} onPress={handleShare}>
            <Share2 size={15} color={colors.primary} />
            <Text style={styles.exportBtnText}>Partager ce rapport</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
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
  screenTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  shareBtn: { padding: spacing.xs },
  periodRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodBtnActive: {
    backgroundColor: colors.primaryLight,
    borderColor: 'rgba(232, 145, 77, 0.35)',
  },
  periodBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  periodBtnTextActive: {
    color: colors.primary,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: -spacing.xs,
  },
  // Hero
  heroCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.md,
  },
  heroLeft: {
    flex: 1.4,
    padding: spacing.lg,
  },
  heroIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  heroValue: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -2,
    lineHeight: 52,
  },
  heroSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 17,
  },
  heroDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  heroRight: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xl,
    padding: spacing.lg,
  },
  heroStatBlock: {
    alignItems: 'center',
  },
  heroStatValue: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  heroStatLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  // Revenus
  revenueGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  revenueCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  roiCard: {
    borderColor: 'rgba(232, 145, 77, 0.3)',
    backgroundColor: colors.primaryLight,
  },
  revenueLine: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  revenueValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  // Simultanés
  simultaneousCard: {},
  simultaneousRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  simultaneousStat: {
    flex: 1,
    alignItems: 'center',
  },
  simultaneousDivider: {
    width: 1,
    backgroundColor: colors.border,
  },
  simultaneousValue: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  simultaneousLabel: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 2,
    fontWeight: '500',
  },
  simultaneousNote: {
    fontSize: 12,
    color: colors.textSecondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  // Volume
  volumeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  volumeCard: {
    width: '48%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: 4,
  },
  volumeValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  volumeLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
  },
  volumeDelta: {
    fontSize: 12,
    fontWeight: '700',
  },
  // Heatmap
  heatmapCard: {
    padding: spacing.sm,
    overflow: 'hidden',
  },
  heatmapDaysRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  heatDayLabel: {
    flex: 1,
    fontSize: 9,
    color: colors.textMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
  heatRow: {
    flexDirection: 'row',
    marginBottom: 2,
    alignItems: 'center',
  },
  heatHourLabel: {
    width: 28,
    fontSize: 9,
    color: colors.textMuted,
    textAlign: 'right',
    paddingRight: 4,
  },
  heatCell: {
    flex: 1,
    height: 10,
    borderRadius: 2,
    marginHorizontal: 1,
  },
  // Outcomes
  outcomesCard: {
    gap: spacing.sm,
  },
  outcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  outcomeName: {
    width: 130,
    fontSize: 12,
    color: colors.textSecondary,
  },
  outcomeBar: {
    flex: 1,
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  outcomeBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  outcomeCount: {
    width: 70,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'right',
  },
  // Résumé
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  summaryStat: {
    width: '47%',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  summaryLabel: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
    fontWeight: '500',
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.3)',
  },
  exportBtnText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
})
