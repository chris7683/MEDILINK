import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader } from '@/src/components';
import { messageService } from '@/src/services';
import { useAuth } from '@/src/context/AuthContext';
import { Message, Conversation } from '@/src/types';

export default function PatientMessageThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const myName = user ? `${user.firstName} ${user.lastName}` : '';
  const otherName = conversation?.participantNames.find(n => n !== myName) ?? 'Unknown';

  useEffect(() => {
    if (!id || !user) return;

    // Fetch conversation metadata
    messageService.getConversations(user.id).then(convs => {
      const found = convs.find(c => c.id === id);
      if (found) setConversation(found);
    }).catch(() => {});

    // Real-time messages
    const unsub = messageService.subscribeToMessages(id, msgs => {
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    });
    return unsub;
  }, [id, user]);

  const handleSend = async () => {
    if (!inputText.trim() || !user || !id) return;
    const text = inputText.trim();
    setInputText('');
    setSending(true);
    try {
      await messageService.sendMessage(id, user.id, myName, text);
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title={otherName} showBack onBack={() => router.back()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type a message..."
            placeholderTextColor={colors.textTertiary}
            multiline
          />
          <TouchableOpacity style={[styles.sendBtn, (!inputText.trim() || sending) && { opacity: 0.5 }]} onPress={handleSend} disabled={!inputText.trim() || sending}>
            <Ionicons name="send" size={20} color={colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.md },
  bubble: { maxWidth: '80%', borderRadius: radii.lg, padding: spacing.md, marginBottom: spacing.sm },
  bubbleLeft: { alignSelf: 'flex-start', backgroundColor: colors.white, ...shadows.sm },
  bubbleRight: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  bubbleText: { ...typography.body, color: colors.textPrimary },
  bubbleTextRight: { color: colors.white },
  bubbleTime: { ...typography.caption, color: colors.textTertiary, marginTop: spacing.xs },
  bubbleTimeRight: { color: 'rgba(255,255,255,0.7)' },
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
