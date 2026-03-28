import React from 'react'
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import { useFaqCategories } from '../../../../hooks/useSupport'
import { SkeletonList } from '../../../../components/ui/SkeletonLoader'
import { colors, spacing, radius, shadows } from '../../../../constants/theme'
import { mockFaqCategories, mockFaqArticles } from '../../../../lib/mock-data'
import type { FaqCategory } from '../../../../types/database'

export default function FaqCategoriesScreen() {
  const router = useRouter()
  const { data, isLoading } = useFaqCategories()
  const categories: FaqCategory[] = data?.categories ?? mockFaqCategories

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <SkeletonList count={4} />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Base de connaissances</Text>
        <View style={{ width: 36 }} />
      </View>

      <FlatList
        data={categories}
        keyExtractor={(c) => c.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const articleCount = mockFaqArticles.filter(
            (a) => a.category_id === item.id
          ).length
          return (
            <TouchableOpacity
              style={styles.catCard}
              onPress={() => router.push(`/(app)/support/faq/${item.id}`)}
              activeOpacity={0.85}
            >
              <Text style={styles.catIcon}>{item.icon ?? '📚'}</Text>
              <Text style={styles.catName}>{item.name}</Text>
              <Text style={styles.catCount}>
                {articleCount} article{articleCount !== 1 ? 's' : ''}
              </Text>
            </TouchableOpacity>
          )
        }}
      />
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
  },
  grid: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: {
    gap: spacing.md,
  },
  catCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
    gap: spacing.sm,
  },
  catIcon: {
    fontSize: 36,
  },
  catName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  catCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
})
