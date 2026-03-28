import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { ArrowLeft, Check, Clock, FileText, Phone, Users, X, Zap } from 'lucide-react-native'
import React from 'react'
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '../../../components/ui/Button'
import { Card } from '../../../components/ui/Card'
import { ErrorRetry } from '../../../components/ui/ErrorRetry'
import { StatusBadge, getReservationStatusConfig } from '../../../components/ui/StatusBadge'
import { colors, radius, spacing } from '../../../constants/theme'
import { useReservation, useUpdateReservationStatus } from '../../../hooks/useReservations'
import type { ReservationStatus } from '../../../types/database'

export default function ReservationDetailScreen() {
  const { reservationId } = useLocalSearchParams<{ reservationId: string }>()
  const router = useRouter()
  const { data, isLoading, isError, refetch } = useReservation(reservationId)
  const updateStatus = useUpdateReservationStatus()

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Réservation</Text>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    )
  }

  if (isError || !data?.reservation) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Réservation</Text>
        </View>
        <ErrorRetry message="Impossible de charger la réservation." onRetry={refetch} />
      </SafeAreaView>
    )
  }

  const reservation = data.reservation
  const status = reservation.status
  const statusCfg = getReservationStatusConfig(status)

  const handleUpdateStatus = (newStatus: ReservationStatus) => {
    updateStatus.mutate(
      { id: reservation.id, status: newStatus },
      { onError: () => Alert.alert('Erreur', 'Impossible de mettre à jour le statut.') },
    )
  }

  const callCustomer = () => {
    if (!reservation.customer_phone) return
    const url = `tel:${reservation.customer_phone}`
    Linking.canOpenURL(url).then((canOpen) => {
      if (canOpen) Linking.openURL(url)
      else Alert.alert('Impossible d\'appeler', 'Votre appareil ne supporte pas les appels.')
    })
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Réservation</Text>
        <StatusBadge label={statusCfg.label} variant={statusCfg.variant} small />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Client */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Client</Text>
          <View style={styles.customerHeader}>
            <Text style={styles.customerName}>{reservation.customer_name}</Text>
            {'source' in reservation && reservation.source === 'agent' && (
              <View style={styles.agentBadge}>
                <Zap size={10} color={colors.primary} />
                <Text style={styles.agentBadgeText}>Réservation IA</Text>
              </View>
            )}
          </View>
          {reservation.customer_phone ? (
            <TouchableOpacity style={styles.phoneRow} onPress={callCustomer} activeOpacity={0.7}>
              <Phone size={16} color={colors.primary} />
              <Text style={styles.phoneText}>{reservation.customer_phone}</Text>
              <Text style={styles.callLink}>Appeler</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.noPhone}>Pas de numéro renseigné</Text>
          )}
        </Card>

        {/* Détails */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Détails</Text>
          <View style={styles.detailRow}>
            <Clock size={16} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Date et heure</Text>
            <Text style={styles.detailValue}>
              {format(new Date(reservation.reservation_date), 'EEEE d MMMM yyyy', { locale: fr })}
              {' à '}
              {reservation.reservation_time}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Users size={16} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Couverts</Text>
            <Text style={styles.detailValue}>
              {reservation.party_size} personne{reservation.party_size > 1 ? 's' : ''}
            </Text>
          </View>
          {reservation.notes && (
            <View style={styles.detailRow}>
              <FileText size={16} color={colors.textSecondary} />
              <Text style={styles.detailLabel}>Notes</Text>
              <Text style={[styles.detailValue, styles.noteText]}>{reservation.notes}</Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Clock size={16} color={colors.textSecondary} />
            <Text style={styles.detailLabel}>Créée</Text>
            <Text style={styles.detailValue}>
              {format(new Date(reservation.created_at), 'dd/MM/yyyy HH:mm')}
            </Text>
          </View>
        </Card>

        {/* Actions */}
        {status === 'pending' && (
          <View style={styles.actionsRow}>
            <Button
              title="Confirmer"
              onPress={() => handleUpdateStatus('confirmed')}
              loading={updateStatus.isPending}
              style={styles.actionBtn}
            />
            <Button
              title="Annuler"
              variant="danger"
              onPress={() =>
                Alert.alert('Annuler la réservation', 'Êtes-vous sûr ?', [
                  { text: 'Non', style: 'cancel' },
                  { text: 'Oui', onPress: () => handleUpdateStatus('cancelled') },
                ])
              }
              loading={updateStatus.isPending}
              style={styles.actionBtn}
            />
          </View>
        )}

        {status === 'confirmed' && (
          <View style={styles.actionsRow}>
            <Button
              title="Marquer terminée"
              onPress={() => handleUpdateStatus('completed')}
              loading={updateStatus.isPending}
              style={[styles.actionBtn, { flex: 1 }]}
            />
            <Button
              title="Annuler"
              variant="danger"
              onPress={() =>
                Alert.alert('Annuler la réservation', 'Êtes-vous sûr ?', [
                  { text: 'Non', style: 'cancel' },
                  { text: 'Oui', onPress: () => handleUpdateStatus('cancelled') },
                ])
              }
              loading={updateStatus.isPending}
              style={styles.actionBtn}
            />
          </View>
        )}

        {(status === 'completed' || status === 'cancelled') && (
          <View style={styles.finishedBanner}>
            {status === 'completed' ? (
              <Check size={18} color={colors.success} />
            ) : (
              <X size={18} color={colors.error} />
            )}
            <Text style={[styles.finishedText, { color: status === 'completed' ? colors.success : colors.error }]}>
              {status === 'completed'
                ? 'Cette réservation est terminée'
                : 'Cette réservation a été annulée'}
            </Text>
          </View>
        )}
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
  backBtn: { padding: spacing.xs },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    marginLeft: spacing.sm,
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  section: {},
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  customerName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  agentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  agentBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
  },
  phoneText: { fontSize: 15, color: colors.textPrimary, flex: 1 },
  callLink: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  noPhone: { fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  detailLabel: { fontSize: 13, color: colors.textSecondary, width: 80 },
  detailValue: { fontSize: 13, color: colors.textPrimary, fontWeight: '500', flex: 1 },
  noteText: {
    fontStyle: 'italic',
    color: colors.textSecondary,
    backgroundColor: colors.warningLight,
    padding: spacing.xs,
    borderRadius: 4,
  },
  actionsRow: { flexDirection: 'row', gap: spacing.md },
  actionBtn: { flex: 1 },
  finishedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  finishedText: { fontSize: 14, fontWeight: '600' },
})
