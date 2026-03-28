import { useRouter } from 'expo-router'
import { Calendar, Eye, Phone, TrendingUp, Zap } from 'lucide-react-native'
import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AgentStatusBadge } from '../../components/ui/AgentStatusBadge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { LiveCallCard } from '../../components/demo/LiveCallCard'
import { colors, radius, spacing } from '../../constants/theme'
import {
  DEMO_CALL_LOG,
  DEMO_FOMO,
  DEMO_LIVE_CALL,
  DEMO_RESERVATIONS,
  DEMO_RESTAURANT,
  DEMO_STATS,
} from '../../lib/demo-data'

const OUTCOME_LABELS: Record<string, { label: string; color: string }> = {
  reservation_created: { label: 'Réservation', color: colors.success },
  info_provided: { label: 'Info fournie', color: colors.info },
  transferred: { label: 'Transféré', color: colors.warning },
}

function StatCard({ icon, value, label, color }: { icon: React.ReactNode; value: string | number; label: string; color: string }) {
  return (
    <Card style={styles.statCard} shadow="sm">
      <View style={[styles.statIcon, { backgroundColor: `${color}18` }]}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  )
}

export default function DemoScreen() {
  const router = useRouter()

  const handleCTA = () => router.push('/(auth)/register')

  return (
    <SafeAreaView style={styles.safe}>
      {/* Bandeau démo discret */}
      <View style={styles.demoBanner}>
        <Eye size={13} color={colors.textMuted} />
        <Text style={styles.demoBannerText}>
          Mode démo — données fictives
        </Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.demoBannerClose}>
          <Text style={styles.demoBannerCloseText}>← Retour</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header restaurant */}
        <View style={styles.restaurantHeader}>
          <View>
            <Text style={styles.restaurantName}>{DEMO_RESTAURANT.name}</Text>
            <Text style={styles.restaurantType}>
              {DEMO_RESTAURANT.type} · {DEMO_RESTAURANT.city}
            </Text>
          </View>
          <AgentStatusBadge isActive size="md" />
        </View>

        {/* HERO : appel en cours */}
        <LiveCallCard
          callerName={DEMO_LIVE_CALL.callerName}
          transcript={DEMO_LIVE_CALL.transcript}
          startDurationSeconds={DEMO_LIVE_CALL.startDurationSeconds}
        />

        {/* Stats du jour */}
        <Text style={styles.sectionLabel}>VENDREDI SOIR — EN DIRECT</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
        >
          <StatCard icon={<Phone size={18} color={colors.primary} />} value={DEMO_STATS.calls_today} label="Appels" color={colors.primary} />
          <StatCard icon={<Calendar size={18} color={colors.success} />} value={DEMO_STATS.reservations_today} label="Réservations" color={colors.success} />
          <StatCard icon={<TrendingUp size={18} color={colors.warning} />} value={`${DEMO_STATS.revenue_estimated}€`} label="CA estimé" color={colors.warning} />
          <StatCard icon={<Zap size={18} color={colors.info} />} value={`${DEMO_STATS.time_saved_minutes} min`} label="Économisées" color={colors.info} />
        </ScrollView>

        {/* CTA #1 */}
        <Button
          title="Essayer gratuitement 7 jours — sans carte bancaire"
          onPress={handleCTA}
          fullWidth
          style={styles.ctaPrimary}
        />
        <Text style={styles.ctaHint}>Votre agent vocal actif en moins de 5 minutes.</Text>

        {/* Journal d'appels */}
        <Text style={styles.sectionLabel}>JOURNAL D'APPELS</Text>
        <View style={styles.callLog}>
          {DEMO_CALL_LOG.map((call) => {
            const outcome = OUTCOME_LABELS[call.outcome]
            return (
              <View key={call.id} style={styles.callRow}>
                <View style={[styles.outcomeBar, { backgroundColor: `${outcome.color}22` }]}>
                  <View style={[styles.outcomeDot, { backgroundColor: outcome.color }]} />
                </View>
                <View style={styles.callContent}>
                  <View style={styles.callHeader}>
                    <Text style={styles.callerName}>{call.caller}</Text>
                    <Text style={styles.callTime}>{call.time}</Text>
                  </View>
                  <Text style={styles.callSummary} numberOfLines={2}>{call.summary}</Text>
                  <View style={styles.callMeta}>
                    <View style={[styles.outcomePill, { backgroundColor: `${outcome.color}18` }]}>
                      <Text style={[styles.outcomePillText, { color: outcome.color }]}>
                        {outcome.label}
                      </Text>
                    </View>
                    <Text style={styles.callDuration}>{call.duration}</Text>
                  </View>
                </View>
              </View>
            )
          })}
        </View>

        {/* Bloc FOMO */}
        <View style={styles.fomoCard}>
          <Text style={styles.fomoTitle}>
            📵 Sans ZanoxIA ce soir : {DEMO_FOMO.missedCalls} appels perdus
          </Text>
          <Text style={styles.fomoText}>
            Ces {DEMO_FOMO.missedCalls} appels non répondus représentent environ{' '}
            <Text style={styles.fomoAmount}>{DEMO_FOMO.lostRevenue}€</Text> de chiffre d'affaires envolé.
          </Text>
          <Text style={styles.fomoSubText}>
            {DEMO_RESTAURANT.agentName} les aurait tous traités. Automatiquement.
          </Text>
        </View>

        {/* Réservations du soir */}
        <Text style={styles.sectionLabel}>RÉSERVATIONS CE SOIR</Text>
        <View style={styles.reservationList}>
          {DEMO_RESERVATIONS.filter(r => r.reservation_date === new Date().toISOString().split('T')[0]).map((r) => (
            <View key={r.id} style={[styles.resvCard, r.status === 'pending' && styles.resvCardPending]}>
              <View style={styles.resvTime}>
                <Text style={styles.resvTimeText}>{r.reservation_time}</Text>
              </View>
              <View style={styles.resvBody}>
                <Text style={styles.resvName}>{r.customer_name}</Text>
                <Text style={styles.resvDetail}>{r.party_size} pers.{r.notes ? ` · ${r.notes}` : ''}</Text>
              </View>
              <View style={styles.resvBadges}>
                {r.source === 'agent' && (
                  <View style={styles.agentBadge}>
                    <Zap size={9} color={colors.primary} />
                    <Text style={styles.agentBadgeText}>IA</Text>
                  </View>
                )}
                <View style={[styles.statusPill, r.status === 'pending' ? styles.statusPending : styles.statusConfirmed]}>
                  <Text style={[styles.statusText, r.status === 'pending' ? styles.statusTextPending : styles.statusTextConfirmed]}>
                    {r.status === 'pending' ? 'En attente' : 'Confirmée'}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Bloc ROI */}
        <View style={styles.roiCard}>
          <Text style={styles.roiTitle}>Le calcul qui convainc</Text>
          <View style={styles.roiRow}>
            <Text style={styles.roiLabel}>{DEMO_FOMO.reservationsThisMonth} réservations × {DEMO_FOMO.averageTicket}€</Text>
            <Text style={styles.roiValue}>{DEMO_FOMO.monthlyRevenue}€</Text>
          </View>
          <View style={styles.roiRow}>
            <Text style={styles.roiLabel}>ZanoxIA Starter</Text>
            <Text style={[styles.roiValue, { color: colors.primary }]}>79€/mois</Text>
          </View>
          <View style={styles.roiDivider} />
          <Text style={styles.roiResult}>
            ROI estimé : <Text style={styles.roiResultAmount}>{DEMO_FOMO.monthlyRevenue - 79}€</Text> le premier mois
          </Text>
        </View>

        {/* CTA #2 final */}
        <Button
          title="Démarrer mon essai gratuit →"
          onPress={handleCTA}
          fullWidth
          style={styles.ctaFinal}
        />
        <Text style={styles.ctaFinalHint}>
          Sans carte bancaire · 7 jours gratuits · Résiliable à tout moment
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  demoBannerText: {
    fontSize: 12,
    color: colors.textMuted,
    flex: 1,
  },
  demoBannerClose: { padding: 4 },
  demoBannerCloseText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  restaurantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  restaurantName: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  restaurantType: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 3,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1,
    marginBottom: -spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  statCard: {
    width: 130,
    alignItems: 'flex-start',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  ctaPrimary: { marginTop: -spacing.xs },
  ctaHint: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: -spacing.sm,
  },
  callLog: {
    gap: spacing.xs,
  },
  callRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  outcomeBar: {
    width: 6,
    alignItems: 'center',
    paddingTop: 16,
  },
  outcomeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  callContent: {
    flex: 1,
    padding: spacing.md,
    gap: 4,
  },
  callHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  callerName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  callTime: {
    fontSize: 11,
    color: colors.textMuted,
  },
  callSummary: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  callMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: 2,
  },
  outcomePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  outcomePillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  callDuration: {
    fontSize: 11,
    color: colors.textMuted,
  },
  fomoCard: {
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.25)',
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  fomoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  fomoText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  fomoAmount: {
    fontWeight: '700',
    color: colors.error,
  },
  fomoSubText: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  reservationList: {
    gap: spacing.xs,
  },
  resvCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    gap: spacing.sm,
  },
  resvCardPending: {
    borderColor: 'rgba(232, 145, 77, 0.45)',
  },
  resvTime: {
    width: 54,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    alignSelf: 'stretch',
    borderRightWidth: 1,
    borderRightColor: 'rgba(232, 145, 77, 0.2)',
  },
  resvTimeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  resvBody: {
    flex: 1,
    paddingVertical: spacing.sm,
  },
  resvName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  resvDetail: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  resvBadges: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 4,
    paddingRight: spacing.md,
    paddingVertical: spacing.sm,
  },
  agentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  agentBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
  },
  statusPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  statusConfirmed: { backgroundColor: colors.successLight },
  statusPending: { backgroundColor: colors.primaryLight },
  statusText: { fontSize: 10, fontWeight: '700' },
  statusTextConfirmed: { color: colors.success },
  statusTextPending: { color: colors.primary },
  roiCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  roiTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  roiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roiLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  roiValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  roiDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  roiResult: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  roiResultAmount: {
    color: colors.success,
    fontWeight: '800',
  },
  ctaFinal: {},
  ctaFinalHint: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: -spacing.sm,
  },
})
