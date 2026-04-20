import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography } from '@/src/theme';
import { useAuth } from '@/src/context/AuthContext';

export default function AuthLoadingScreen() {
  const router = useRouter();
  const { user, isInitialized } = useAuth();

  useEffect(() => {
    if (!isInitialized) return;
    if (!user) {
      router.replace('/welcome');
      return;
    }
    if (user.status === 'pending' || user.status === 'rejected') {
      router.replace('/pending-approval');
      return;
    }
    if (user.role === 'super_admin') {
      router.replace('/(admin)/home');
    } else if (user.role === 'doctor_admin' || user.role === 'staff') {
      router.replace('/(doctor)/home');
    } else if (user.role === 'lab_staff') {
      router.replace('/(lab)/home');
    } else if (user.role === 'radiology_staff') {
      router.replace('/(radiology)/home');
    } else {
      if (!user.profileComplete) {
        router.replace('/complete-profile');
        return;
      }
      router.replace('/(patient)/home');
    }
  }, [isInitialized, user]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>Loading your account...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  text: { ...typography.body, color: colors.textSecondary, marginTop: spacing.lg },
});
