import React, { useState } from 'react'
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Calendar, Clock, Plus, Users, Zap } from 'lucide-react-native'
import { addDays, format, isSameDay, subDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useReservations } from '../../../hooks/useReservations'
import { SkeletonList } from '../../../components/ui/SkeletonLoader'
import { ErrorRetry } from '../../../components/ui/ErrorRetry'
import { StatusBadge, getReservationStatusConfig } from '../../../components/ui/StatusBadge'
import { colors, radius, spacing, webContentStyle } from '../../../constants/theme'
import type { Reservation, ReservationStatus } from '../../../types/database'

type FilterChip = 'all' | 'pending' | 'confirmed'

const CHIPS: { key: FilterChip; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'pending', label: 'À confirmer' },
  { key: 'confirmed', label: 'Confirmées' },
]

export default function ReservationsScreen() {
  const router = useRouter()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [filter, setFilter] = useState<FilterChip>('all')
  const [refreshing, setRefreshing] = useState(false)

  const { data, isLoading, isError, refetch } = useReservations(
    format(selectedDate, 'yyyy-MM-dd')
  )

  const allReservations: Reservation[] = data?.reservations ?? []

  const reservations = filter === 'all'
    ? allReservations
    : allReservations.filter((r) => r.status === (filter as ReservationStatus))

  // pending au sommet de la liste
  const sorted = [...reservations].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1
    if (b.status === 'pending' && a.status !== 'pending') return 1
    return a.reservation_time.localeCompare(b.reservation_time)
  })

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  const dateRange = Array.from({ length: 7 }, (_, i) =>
    addDays(subDays(selectedDate, 3), i)
  )

  if (isLoading && !refreshing) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Réservations</Text>
        </View>
        <SkeletonList count={5} />
      </SafeAreaView>
    )
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.safe}>
        <ErrorRetry message="Impossible de charger les réservations." onRetry={refetch} />
      </SafeAreaView>
    )
  }

  const pendingCount = allReservations.filter((r) => r.status === 'pending').length

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Réservations</Text>
        {pendingCount > 0 && (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingText}>{pendingCount} en attente</Text>
          </View>
        )}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/(app)/reservations/new')}
        >
          <Plus size={18} color={colors.white} />
        </TouchableOpacity>
      </View>

      {/* Date selector */}
      <View style={styles.dateSelectorWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateSelector}
        >
          {dateRange.map((date) => {
            const isSelected = isSameDay(date, selectedDate)
            const isToday = isSameDay(date, new Date())
            return (
              <TouchableOpacity
                key={date.toISOString()}
                style={[styles.dateBtn, isSelected && styles.dateBtnActive]}
                onPress={() => setSelectedDate(date)}
              >
                <Text
                  style={[
                    styles.dateDayName,
                    isSelected && styles.dateDayNameActive,
                    isToday && !isSelected && styles.dateDayToday,
                  ]}
                >
                  {format(date, 'EEE', { locale: fr })}
                </Text>
                <Text style={[styles.dateDayNum, isSelected && styles.dateDayNumActive]}>
                  {format(date, 'd')}
                </Text>
                {isToday && (
                  <View style={[styles.todayDot, isSelected && styles.todayDotActive]} />
                )}
              </TouchableOpacity>
            )
          })}
        </ScrollView>
        <Text style={styles.dateLabel}>
          {format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })}
        </Text>
      </View>

      {/* Filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={styles.chipsWrapper}
      >
        {CHIPS.map((chip) => (
          <TouchableOpacity
            key={chip.key}
            style={[styles.chip, filter === chip.key && styles.chipActive]}
            onPress={() => setFilter(chip.key)}
          >
            <Text style={[styles.chipText, filter === chip.key && styles.chipTextActive]}>
              {chip.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={sorted}
        keyExtractor={(r) => r.id}
        contentContainerStyle={[styles.listContent, webContentStyle]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        renderItem={({ item }) => {
          const statusCfg = getReservationStatusConfig(item.status)
          const isPending = item.status === 'pending'
          return (
            <TouchableOpacity
              style={[styles.reservationCard, isPending && styles.reservationCardPending]}
              onPress={() => router.push(`/(app)/reservations/${item.id}`)}
              activeOpacity={0.85}
            >
              {isPending && <View style={styles.pendingAccent} />}
              <View style={styles.timeStrip}>
                <Clock size={12} color={colors.primary} />
                <Text style={styles.timeText}>{item.reservation_time}</Text>
              </View>
              <View style={styles.reservationBody}>
                <View style={styles.reservationMain}>
                  <Text style={styles.customerName}>{item.customer_name}</Text>
                  <View style={styles.partyRow}>
                    <Users size={11} color={colors.textMuted} />
                    <Text style={styles.partyText}>{item.party_size} pers.</Text>
                    {'source' in item && item.source === 'agent' && (
                      <View style={styles.agentBadge}>
                        <Zap size={9} color={colors.primary} />
                        <Text style={styles.agentBadgeText}>IA</Text>
                      </View>
                    )}
                  </View>
                  {item.notes && (
                    <Text style={styles.notes} numberOfLines={1}>{item.notes}</Text>
                  )}
                </View>
                <StatusBadge label={statusCfg.label} variant={statusCfg.variant} small />
              </View>
            </TouchableOpacity>
          )
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Calendar size={32} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Aucune réservation</Text>
            <Text style={styles.emptyText}>
              {filter === 'all'
                ? 'Pas de réservation pour ce jour.'
                : `Aucune réservation "${filter === 'pending' ? 'à confirmer' : 'confirmée'}" pour ce jour.`}
            </Text>
            <TouchableOpacity
              style={styles.emptyAddBtn}
              onPress={() => router.push('/(app)/reservations/new')}
            >
              <Text style={styles.emptyAddBtnText}>+ Ajouter une réservation</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
    flex: 1,
    letterSpacing: -0.3,
  },
  pendingBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.3)',
  },
  pendingText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateSelectorWrapper: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.sm,
  },
  dateSelector: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  dateBtn: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    minWidth: 46,
    gap: 2,
  },
  dateBtnActive: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.35)',
  },
  dateDayName: {
    fontSize: 10,
    color: colors.textMuted,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  dateDayNameActive: { color: colors.primary },
  dateDayToday: { color: colors.primary },
  dateDayNum: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  dateDayNumActive: { color: colors.primary },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
    marginTop: 1,
  },
  todayDotActive: { backgroundColor: colors.primary },
  dateLabel: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textSecondary,
    paddingHorizontal: spacing.lg,
    textTransform: 'capitalize',
  },
  chipsWrapper: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  chips: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: 'rgba(232, 145, 77, 0.35)',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  chipTextActive: { color: colors.primary },
  listContent: {
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  reservationCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  reservationCardPending: {
    borderColor: 'rgba(232, 145, 77, 0.45)',
  },
  pendingAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: colors.primary,
    borderTopLeftRadius: radius.md,
    borderBottomLeftRadius: radius.md,
  },
  timeStrip: {
    width: 54,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: spacing.md,
    borderRightWidth: 1,
    borderRightColor: 'rgba(232, 145, 77, 0.2)',
  },
  timeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  reservationBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  reservationMain: { flex: 1 },
  customerName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 3,
  },
  partyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  partyText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  agentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  agentBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary,
  },
  notes: {
    fontSize: 11,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptyAddBtn: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.3)',
  },
  emptyAddBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
})
