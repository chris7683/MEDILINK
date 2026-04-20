import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { colors, spacing, typography, radii } from '@/src/theme';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function PrimaryButton({ title, onPress, loading, disabled, size = 'lg', style }: Omit<ButtonProps, 'variant'>) {
  return (
    <TouchableOpacity
      style={[styles.base, styles.primary, sizeStyles[size], disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} size="small" />
      ) : (
        <Text style={[styles.text, styles.primaryText, sizeTextStyles[size]]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

export function SecondaryButton({ title, onPress, loading, disabled, size = 'lg', style }: Omit<ButtonProps, 'variant'>) {
  return (
    <TouchableOpacity
      style={[styles.base, styles.secondary, sizeStyles[size], disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} size="small" />
      ) : (
        <Text style={[styles.text, styles.secondaryText, sizeTextStyles[size]]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const sizeStyles: Record<string, ViewStyle> = {
  sm: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
  md: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl },
  lg: { paddingVertical: spacing.lg, paddingHorizontal: spacing['2xl'] },
};

const sizeTextStyles: Record<string, TextStyle> = {
  sm: typography.buttonSm,
  md: typography.button,
  lg: typography.button,
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primaryLight, borderWidth: 1, borderColor: colors.primary },
  text: { textAlign: 'center' },
  primaryText: { color: colors.white, ...typography.button },
  secondaryText: { color: colors.primary, ...typography.button },
  disabled: { opacity: 0.5 },
});
