import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors, radii, spacing } from '@/src/theme';

interface LoadingSkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
}

export function LoadingSkeleton({ width = '100%', height = 16, borderRadius = radii.md }: LoadingSkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width: width as any, height, borderRadius, opacity },
      ]}
    />
  );
}

export function CardSkeleton() {
  return (
    <View style={styles.card}>
      <LoadingSkeleton height={14} width="40%" />
      <LoadingSkeleton height={20} width="70%" />
      <LoadingSkeleton height={12} width="55%" />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: { backgroundColor: colors.gray200, marginBottom: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
});
