import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';

interface MessagePreviewCardProps {
  name: string;
  lastMessage: string;
  time: string;
  unread?: boolean;
  onPress?: () => void;
}

export function MessagePreviewCard({ name, lastMessage, time, unread, onPress }: MessagePreviewCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{name.charAt(0)}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.name, unread && styles.nameUnread]}>{name}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>
        <Text style={[styles.message, unread && styles.messageUnread]} numberOfLines={1}>
          {lastMessage}
        </Text>
      </View>
      {unread && <View style={styles.dot} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    ...shadows.sm,
    marginBottom: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: { ...typography.h4, color: colors.secondary },
  content: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { ...typography.bodyMedium, color: colors.textPrimary },
  nameUnread: { fontWeight: '700' },
  time: { ...typography.caption, color: colors.textTertiary },
  message: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  messageUnread: { color: colors.textPrimary },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginLeft: spacing.sm,
  },
});
