import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader } from '@/src/components';
import { messageService } from '@/src/services';
import { aiService } from '@/src/services/aiService';
import { useAuth } from '@/src/context/AuthContext';
import { Message, Conversation } from '@/src/types';

export default function DoctorMessageThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // AI state
  const [summary, setSummary] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(true);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const aiLoadedForKey = useRef('');

  const myName = user ? `${user.firstName} ${user.lastName}` : '';
  const otherName = conversation?.participantNames.find(n => n !== myName) ?? 'Unknown';

  useEffect(() => {
    if (!id || !user) return;

    messageService.getConversations(user.id).then(convs => {
      const found = convs.find(c => c.id === id);
      if (found) setConversation(found);
    }).catch(() => {});

    const unsub = messageService.subscribeToMessages(id, msgs => {
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    });
    return unsub;
  }, [id, user]);

  // Fetch AI data once we have both messages and the real patient name
  useEffect(() => {
    if (messages.length < 2) return;
    if (otherName === 'Unknown') return;
    const key = `${messages.length}-${otherName}`;
    if (key === aiLoadedForKey.current) return;

    aiLoadedForKey.current = key;
    setAiError('');

    setSummaryLoading(true);
    aiService.summarizeConversation(messages, otherName)
      .then(s => { if (s) setSummary(s); })
      .catch(e => setAiError(e?.message ?? 'AI unavailable'))
      .finally(() => setSummaryLoading(false));

    setSuggestionsLoading(true);
    aiService.getSuggestedReplies(messages, myName)
      .then(s => setSuggestions(s))
      .catch(() => {})
      .finally(() => setSuggestionsLoading(false));
  }, [messages.length, otherName, myName]);

  const handleSend = async () => {
    if (!inputText.trim() || !user || !id) return;
    const text = inputText.trim();
    setInputText('');
    setSuggestions([]);
    setSending(true);
    try {
      await messageService.sendMessage(id, user.id, myName, text);
    } finally {
      setSending(false);
    }
  };

  const hasSummary = summary.length > 0;
  const showAiCard = hasSummary || summaryLoading || aiError.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title={otherName} showBack onBack={() => router.back()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        {/* AI Summary Card */}
        {showAiCard && (
          <TouchableOpacity
            style={styles.summaryCard}
            onPress={() => setSummaryExpanded(e => !e)}
            activeOpacity={0.8}
          >
            <View style={styles.summaryHeader}>
              <View style={styles.summaryTitleRow}>
                <Ionicons name="sparkles" size={14} color={colors.primary} />
                <Text style={styles.summaryTitle}>AI Summary</Text>
              </View>
              <Ionicons
                name={summaryExpanded ? 'chevron-up' : 'chevron-down'}
                size={14}
                color={colors.textTertiary}
              />
            </View>
            {summaryExpanded && (
              summaryLoading ? (
                <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: spacing.xs }} />
              ) : aiError ? (
                <Text style={styles.summaryError}>{aiError}</Text>
              ) : (
                <Text style={styles.summaryText}>{summary}</Text>
              )
            )}
          </TouchableOpacity>
        )}

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {messages.map(msg => {
            const isMe = msg.senderId === user?.id;
            return (
              <View key={msg.id} style={[styles.bubble, isMe ? styles.bubbleRight : styles.bubbleLeft]}>
                <Text style={[styles.bubbleText, isMe && styles.bubbleTextRight]}>{msg.text}</Text>
                <Text style={[styles.bubbleTime, isMe && styles.bubbleTimeRight]}>
                  {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        {/* Reply Suggestions */}
        {(suggestionsLoading || suggestions.length > 0) && (
          <View style={styles.suggestionsWrap}>
            {suggestionsLoading ? (
              <View style={styles.suggestionsLoading}>
                <Ionicons name="sparkles" size={12} color={colors.primary} />
                <Text style={styles.suggestionsLoadingText}>Generating suggestions...</Text>
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsScroll}>
                {suggestions.map((s, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.suggestionChip}
                    onPress={() => setInputText(s)}
                  >
                    <Text style={styles.suggestionText}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type a message..."
            placeholderTextColor={colors.textTertiary}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!inputText.trim() || sending) && { opacity: 0.5 }]}
            onPress={handleSend}
            disabled={!inputText.trim() || sending}
          >
            <Ionicons name="send" size={20} color={colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  summaryCard: {
    marginHorizontal: spacing.md, marginTop: spacing.sm, marginBottom: spacing.xs,
    backgroundColor: colors.primaryLight, borderRadius: radii.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.primary + '30',
    ...shadows.sm,
  },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  summaryTitle: { ...typography.captionMedium, color: colors.primary },
  summaryText: { ...typography.bodySm, color: colors.textPrimary, marginTop: spacing.sm, lineHeight: 18 },
  summaryError: { ...typography.bodySm, color: colors.error, marginTop: spacing.sm },

  scroll: { padding: spacing.lg, paddingBottom: spacing.md },
  bubble: { maxWidth: '80%', borderRadius: radii.lg, padding: spacing.md, marginBottom: spacing.sm },
  bubbleLeft: { alignSelf: 'flex-start', backgroundColor: colors.white, ...shadows.sm },
  bubbleRight: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  bubbleText: { ...typography.body, color: colors.textPrimary },
  bubbleTextRight: { color: colors.white },
  bubbleTime: { ...typography.caption, color: colors.textTertiary, marginTop: spacing.xs },
  bubbleTimeRight: { color: 'rgba(255,255,255,0.7)' },

  suggestionsWrap: {
    borderTopWidth: 1, borderTopColor: colors.border,
    backgroundColor: colors.white, paddingVertical: spacing.sm,
  },
  suggestionsLoading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, gap: spacing.xs },
  suggestionsLoadingText: { ...typography.caption, color: colors.textTertiary },
  suggestionsScroll: { paddingHorizontal: spacing.md, gap: spacing.sm },
  suggestionChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    backgroundColor: colors.primaryLight, borderRadius: radii.full,
    borderWidth: 1, borderColor: colors.primary + '40', maxWidth: 220,
  },
  suggestionText: { ...typography.bodySm, color: colors.primary },

  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', padding: spacing.md,
    backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border,
  },
  input: {
    flex: 1, ...typography.body, backgroundColor: colors.gray50, borderRadius: radii.lg,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md, marginRight: spacing.sm,
    maxHeight: 100, color: colors.textPrimary,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
});
