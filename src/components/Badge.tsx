import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography, radii } from '@/src/theme';

interface BadgeProps {
  label: string;
  bgColor?: string;
  textColor?: string;
}

export function Badge({ label, bgColor = colors.primaryLight, textColor = colors.primary }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]}>
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.full,
  },
  text: { ...typography.captionMedium, textTransform: 'capitalize' },
});
