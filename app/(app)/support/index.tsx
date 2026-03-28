import React, { useState } from 'react'
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  RefreshControl,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { Plus, Search } from 'lucide-react-native'
import { useTickets, useFaqCategories } from '../../../hooks/useSupport'
import { SkeletonList } from '../../../components/ui/SkeletonLoader'
import { ErrorRetry } from '../../../components/ui/ErrorRetry'
import { StatusBadge, getTicketStatusConfig } from '../../../components/ui/StatusBadge'
import { colors, spacing, radius, shadows, webContentStyle } from '../../../constants/theme'
import { mockTickets, mockFaqCategories } from '../../../lib/mock-data'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { SupportTicket, FaqCategory } from '../../../types/database'

const CATEGORY_LABELS: Record<string, string> = {
  technical: 'Problème technique',
  billing: 'Facturation',
  setup: 'Demande de setup',
  menu: 'Aide menu',
  feature: 'Suggestion',
  other: 'Autre',
}

function TicketsList() {
  const router = useRouter()
  const { data, isLoading, isError, refetch } = useTickets()
  const [refreshing, setRefreshing] = useState(false)

  const tickets: SupportTicket[] = (data as unknown as SupportTicket[] | undefined) ?? []

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  if (isLoading && !refreshing) {
    return <SkeletonList count={4} />
  }

  if (isError) {
    return <ErrorRetry message="Impossible de charger les tickets." onRetry={refetch} />
  }

  return (
    <FlatList
      data={tickets}
      keyExtractor={(t) => t.id}
      contentContainerStyle={[styles.listContent, webContentStyle]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
      renderItem={({ item }) => {
        const statusCfg = getTicketStatusConfig(item.status)
        return (
          <TouchableOpacity
            style={styles.ticketCard}
            onPress={() => router.push(`/(app)/support/${item.id}`)}
            activeOpacity={0.85}
          >
            <View style={styles.ticketHeader}>
              <Text style={styles.ticketSubject} numberOfLines={2}>
                {item.subject}
              </Text>
              <StatusBadge label={statusCfg.label} variant={statusCfg.variant} small />
            </View>
            <View style={styles.ticketMeta}>
              <Text style={styles.ticketCategory}>
                {CATEGORY_LABELS[item.category] ?? item.category}
              </Text>
              <Text style={styles.ticketDate}>
                {format(new Date(item.updated_at), 'dd/MM/yy HH:mm', { locale: fr })}
              </Text>
            </View>
          </TouchableOpacity>
        )
      }}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Aucun ticket</Text>
          <Text style={styles.emptyText}>
            Vous n'avez pas encore de demande de support.
          </Text>
        </View>
      }
    />
  )
}

function FaqTab() {
  const router = useRouter()
  const { data } = useFaqCategories()
  const [query, setQuery] = useState('')

  const categories: FaqCategory[] = (data as unknown as FaqCategory[] | undefined) ?? []

  const filteredCategories = query
    ? categories.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase())
      )
    : categories

  return (
    <View style={styles.faqContainer}>
      <View style={styles.searchContainer}>
        <Search size={15} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher dans la FAQ..."
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
        />
      </View>

      <View style={styles.faqGrid}>
        {filteredCategories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={styles.faqCatCard}
            onPress={() => router.push(`/(app)/support/faq`)}
            activeOpacity={0.85}
          >
            <Text style={styles.faqCatIcon}>{cat.icon ?? '📚'}</Text>
            <Text style={styles.faqCatName}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.contactBtn}
        onPress={() => router.push('/(app)/support/new-ticket')}
      >
        <Text style={styles.contactBtnText}>
          Vous ne trouvez pas votre réponse ? Contacter le support →
        </Text>
      </TouchableOpacity>
    </View>
  )
}

export default function SupportScreen() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'tickets' | 'faq'>('tickets')

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Centre d'aide</Text>
        {activeTab === 'tickets' && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/(app)/support/new-ticket')}
          >
            <Plus size={18} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'tickets' && styles.tabActive]}
          onPress={() => setActiveTab('tickets')}
        >
          <Text style={[styles.tabText, activeTab === 'tickets' && styles.tabTextActive]}>
            Mes tickets
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'faq' && styles.tabActive]}
          onPress={() => setActiveTab('faq')}
        >
          <Text style={[styles.tabText, activeTab === 'faq' && styles.tabTextActive]}>
            FAQ
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'tickets' ? <TicketsList /> : <FaqTab />}

      {activeTab === 'tickets' && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/(app)/support/new-ticket')}
        >
          <Plus size={22} color={colors.white} />
        </TouchableOpacity>
      )}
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
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.xxl + spacing.xl,
  },
  ticketCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ticketHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  ticketSubject: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  ticketMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketCategory: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
  },
  ticketDate: {
    fontSize: 11,
    color: colors.textMuted,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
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
  // FAQ
  faqContainer: {
    flex: 1,
    padding: spacing.lg,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  searchInput: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    fontSize: 14,
    color: colors.textPrimary,
  },
  faqGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  faqCatCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  faqCatIcon: {
    fontSize: 28,
  },
  faqCatName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  contactBtn: {
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(232, 145, 77, 0.3)',
  },
  contactBtnText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 19,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.lg,
    backgroundColor: colors.primary,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
})
