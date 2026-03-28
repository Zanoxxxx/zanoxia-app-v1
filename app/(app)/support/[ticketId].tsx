import React, { useState, useRef, useEffect } from 'react'
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { ArrowLeft, Send } from 'lucide-react-native'
import { StatusBadge, getTicketStatusConfig } from '../../../components/ui/StatusBadge'
import { colors, spacing, radius } from '../../../constants/theme'
import { useTicket, useSendTicketMessage } from '../../../hooks/useSupport'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { TicketMessage } from '../../../types/database'

export default function TicketDetailScreen() {
  const { ticketId } = useLocalSearchParams<{ ticketId: string }>()
  const router = useRouter()

  const { data: ticket, isLoading, isError, refetch } = useTicket(ticketId ?? '')
  const sendMutation = useSendTicketMessage()

  const [newMessage, setNewMessage] = useState('')
  const flatListRef = useRef<FlatList>(null)

  const messages: TicketMessage[] = (ticket as unknown as { messages?: TicketMessage[] })?.messages ?? []
  const isClosed = ticket?.status === 'resolved' || ticket?.status === 'closed'
  const statusCfg = getTicketStatusConfig(ticket?.status ?? 'open')

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 100)
    }
  }, [messages.length])

  const sendMessage = async () => {
    if (!newMessage.trim() || !ticketId) return
    const content = newMessage.trim()
    setNewMessage('')
    await sendMutation.mutateAsync({ ticketId, content })
    await refetch()
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100)
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </SafeAreaView>
    )
  }

  if (isError || !ticket) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ticket introuvable</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {ticket.subject}
          </Text>
          <StatusBadge
            label={statusCfg.label}
            variant={statusCfg.variant}
            small
          />
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.messagesList}
        renderItem={({ item }) => {
          const isMe = item.sender_type === 'restaurant'
          return (
            <View
              style={[
                styles.messageRow,
                isMe ? styles.messageRowRight : styles.messageRowLeft,
              ]}
            >
              {!isMe && (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {getInitials(item.sender_name ?? 'SZ')}
                  </Text>
                </View>
              )}
              <View style={styles.messageBubbleWrapper}>
                {!isMe && (
                  <Text style={styles.messageSenderName}>{item.sender_name}</Text>
                )}
                <View
                  style={[
                    styles.bubble,
                    isMe ? styles.bubbleMe : styles.bubbleThem,
                  ]}
                >
                  <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>
                    {item.content}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.messageTime,
                    isMe ? styles.messageTimeRight : styles.messageTimeLeft,
                  ]}
                >
                  {format(new Date(item.created_at), 'HH:mm', { locale: fr })}
                </Text>
              </View>
              {isMe && (
                <View style={[styles.avatar, styles.avatarMe]}>
                  <Text style={[styles.avatarText, { color: colors.primary }]}>
                    Moi
                  </Text>
                </View>
              )}
            </View>
          )
        }}
        ListEmptyComponent={
          <View style={styles.emptyMessages}>
            <Text style={styles.emptyMessagesText}>Aucun message pour ce ticket.</Text>
          </View>
        }
      />

      {!isClosed && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={0}
        >
          <View style={styles.inputArea}>
            <TextInput
              style={styles.messageInput}
              value={newMessage}
              onChangeText={setNewMessage}
              placeholder="Votre message..."
              placeholderTextColor={colors.textSecondary}
              multiline
              maxLength={2000}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                (!newMessage.trim() || sendMutation.isPending) && styles.sendBtnDisabled,
              ]}
              onPress={sendMessage}
              disabled={!newMessage.trim() || sendMutation.isPending}
            >
              {sendMutation.isPending
                ? <ActivityIndicator size="small" color={colors.white} />
                : <Send size={20} color={colors.white} />
              }
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  backBtn: { padding: spacing.xs },
  headerCenter: {
    flex: 1,
    gap: 4,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  messagesList: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    maxWidth: '85%',
  },
  messageRowLeft: {
    alignSelf: 'flex-start',
  },
  messageRowRight: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarMe: {
    backgroundColor: colors.primaryLight,
  },
  avatarText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  messageBubbleWrapper: {
    flex: 1,
    gap: 2,
  },
  messageSenderName: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: 2,
  },
  bubble: {
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  bubbleMe: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  bubbleTextMe: {
    color: colors.white,
  },
  messageTime: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  messageTimeLeft: { alignSelf: 'flex-start' },
  messageTimeRight: { alignSelf: 'flex-end' },
  emptyMessages: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyMessagesText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  messageInput: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: 14,
    color: colors.textPrimary,
    maxHeight: 120,
  },
  sendBtn: {
    backgroundColor: colors.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: colors.border,
  },
})
