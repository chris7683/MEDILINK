import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';

interface MedicationCardProps {
  name: string;
  dosage: string;
  frequency: string;
  adherence?: number;
  onPress?: () => void;
}

export function MedicationCard({ name, dosage, frequency, adherence, onPress }: MedicationCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.iconWrap}>
        <Ionicons name="medkit" size={20} color={colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.detail}>{dosage} - {frequency}</Text>
      </View>
      {adherence !== undefined && (
        <Text style={[styles.adherence, { color: adherence >= 80 ? colors.success : colors.warning }]}>
          {adherence}%
        </Text>
      )}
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
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  info: { flex: 1 },
  name: { ...typography.bodyMedium, color: colors.textPrimary },
  detail: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  adherence: { ...typography.h4 },
});
