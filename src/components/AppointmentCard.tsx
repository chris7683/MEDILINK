import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { Badge } from './Badge';

interface AppointmentCardProps {
  patientName: string;
  doctorName?: string;
  date: string;
  time: string;
  type: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  onPress?: () => void;
}

const statusColors = {
  upcoming: { bg: colors.primaryLight, text: colors.primary },
  completed: { bg: colors.successLight, text: colors.success },
  cancelled: { bg: colors.errorLight, text: colors.error },
};

export function AppointmentCard({ patientName, doctorName, date, time, type, status, onPress }: AppointmentCardProps) {
  const sc = statusColors[status];
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.name}>{doctorName ?? patientName}</Text>
          <Text style={styles.type}>{type}</Text>
        </View>
        <Badge label={status} bgColor={sc.bg} textColor={sc.text} />
      </View>
      <View style={styles.meta}>
        <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
        <Text style={styles.metaText}>{date}</Text>
        <Ionicons name="time-outline" size={14} color={colors.textSecondary} style={{ marginLeft: spacing.md }} />
        <Text style={styles.metaText}>{time}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    ...shadows.sm,
    marginBottom: spacing.md,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  info: { flex: 1, marginRight: spacing.md },
  name: { ...typography.h4, color: colors.textPrimary },
  type: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  metaText: { ...typography.bodySm, color: colors.textSecondary, marginLeft: spacing.xs },
});
