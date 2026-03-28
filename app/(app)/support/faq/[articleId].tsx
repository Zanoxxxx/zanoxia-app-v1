import React, { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { ArrowLeft, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react-native'
import { colors, spacing, radius, shadows } from '../../../../constants/theme'
import { mockFaqArticles } from '../../../../lib/mock-data'

// Simplified markdown renderer
function MarkdownText({ content }: { content: string }) {
  const lines = content.split('\n')
  return (
    <View style={{ gap: 8 }}>
      {lines.map((line, idx) => {
        if (line.startsWith('## ')) {
          return (
            <Text key={idx} style={md.h2}>
              {line.slice(3)}
            </Text>
          )
        }
        if (line.startsWith('# ')) {
          return (
            <Text key={idx} style={md.h1}>
              {line.slice(2)}
            </Text>
          )
        }
        if (line.startsWith('- ')) {
          const text = line.slice(2)
          return (
            <View key={idx} style={md.listRow}>
              <Text style={md.bullet}>•</Text>
              <Text style={md.listText}>{renderInline(text)}</Text>
            </View>
          )
        }
        if (/^\d+\. /.test(line)) {
          const [num, ...rest] = line.split('. ')
          return (
            <View key={idx} style={md.listRow}>
              <Text style={md.bullet}>{num}.</Text>
              <Text style={md.listText}>{renderInline(rest.join('. '))}</Text>
            </View>
          )
        }
        if (line.trim() === '') {
          return <View key={idx} style={{ height: 4 }} />
        }
        return (
          <Text key={idx} style={md.p}>
            {renderInline(line)}
          </Text>
        )
      })}
    </View>
  )
}

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <Text key={i} style={{ fontWeight: '700' }}>
          {part.slice(2, -2)}
        </Text>
      )
    }
    return part
  })
}

const md = StyleSheet.create({
  h1: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  h2: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 4,
  },
  p: {
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 23,
  },
  listRow: {
    flexDirection: 'row',
    gap: 8,
    paddingLeft: 4,
  },
  bullet: {
    fontSize: 15,
    color: colors.primary,
    fontWeight: '700',
    width: 16,
  },
  listText: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 23,
  },
})

export default function FaqArticleScreen() {
  const { articleId } = useLocalSearchParams<{ articleId: string }>()
  const router = useRouter()

  const article = mockFaqArticles.find((a) => a.id === articleId) ??
    mockFaqArticles[0]
  const [voted, setVoted] = useState<'yes' | 'no' | null>(null)
  const [helpfulYes, setHelpfulYes] = useState(article.helpful_yes)
  const [helpfulNo, setHelpfulNo] = useState(article.helpful_no)

  const vote = (type: 'yes' | 'no') => {
    if (voted) return
    setVoted(type)
    if (type === 'yes') setHelpfulYes((v) => v + 1)
    else setHelpfulNo((v) => v + 1)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          FAQ
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.articleTitle}>{article.title}</Text>

        <View style={styles.articleBody}>
          <MarkdownText content={article.content} />
        </View>

        {/* Helpful vote */}
        {!voted ? (
          <View style={styles.voteCard}>
            <Text style={styles.voteTitle}>Cet article vous a-t-il aidé ?</Text>
            <View style={styles.voteButtons}>
              <TouchableOpacity
                style={styles.voteBtn}
                onPress={() => vote('yes')}
                activeOpacity={0.75}
              >
                <ThumbsUp size={18} color={colors.success} />
                <Text style={[styles.voteBtnText, { color: colors.success }]}>
                  Oui ({helpfulYes})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.voteBtn}
                onPress={() => vote('no')}
                activeOpacity={0.75}
              >
                <ThumbsDown size={18} color={colors.error} />
                <Text style={[styles.voteBtnText, { color: colors.error }]}>
                  Non ({helpfulNo})
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.votedCard}>
            <Text style={styles.votedText}>
              {voted === 'yes'
                ? '👍 Merci pour votre retour !'
                : '👎 Merci — nous allons améliorer cet article.'}
            </Text>
          </View>
        )}

        {/* Contact support */}
        <View style={styles.contactCard}>
          <MessageSquare size={20} color={colors.primary} />
          <View style={styles.contactContent}>
            <Text style={styles.contactTitle}>Vous n'avez pas trouvé votre réponse ?</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/support/new-ticket')}>
              <Text style={styles.contactLink}>Contacter le support →</Text>
            </TouchableOpacity>
          </View>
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
  backBtn: { padding: spacing.xs },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
  articleTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 30,
  },
  articleBody: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  voteCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...shadows.sm,
  },
  voteTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  voteButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  voteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  voteBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  votedCard: {
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.successBorder,
  },
  votedText: {
    fontSize: 14,
    color: colors.success,
    fontWeight: '500',
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  contactContent: { flex: 1 },
  contactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  contactLink: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '700',
  },
})
