import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography } from '@/src/theme';
import { SearchBar, MessagePreviewCard, EmptyState } from '@/src/components';
import { messageService, appointmentService } from '@/src/services';
import { useAuth } from '@/src/context/AuthContext';
import { Conversation } from '@/src/types';

export default function PatientMessagesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    setLoading(true);
    Promise.all([
      messageService.getConversations(user.id),
      appointmentService.getByPatient(user.id),
    ]).then(([convs, apts]) => {
      // Only keep conversations with doctors who have at least one non-cancelled appointment
      const allowedDoctorIds = new Set(
        apts.filter(a => a.status !== 'cancelled').map(a => a.doctorId)
      );
      setConversations(convs.filter(c =>
        c.participants.some(p => p !== user.id && allowedDoctorIds.has(p))
      ));
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, [user]));

  const filtered = conversations.filter(c => {
    if (!search) return true;
    const other = c.participantNames.find(n => n !== `${user?.firstName} ${user?.lastName}`) ?? '';
    return other.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
      </View>
      <View style={styles.searchWrap}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search conversations..." />
      </View>
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <EmptyState icon="chatbubbles-outline" title="No messages yet" description="Messages with your doctor will appear here." />
          ) : (
            filtered.map(conv => {
              const myName = `${user?.firstName} ${user?.lastName}`;
              const otherName = conv.participantNames.find(n => n !== myName) ?? 'Unknown';
              return (
                <MessagePreviewCard
                  key={conv.id}
                  name={otherName}
                  lastMessage={conv.lastMessage}
                  time={conv.lastMessageTime ? new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  unread={conv.unreadCount > 0}
                  onPress={() => router.push(`/(patient)/messages/${conv.id}`)}
                />
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { ...typography.h2, color: colors.textPrimary },
  searchWrap: { padding: spacing.lg, backgroundColor: colors.white },
  list: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
});
