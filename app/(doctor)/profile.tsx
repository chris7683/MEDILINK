import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { PrimaryButton } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';

export default function DoctorProfileScreen() {
  const { user, logout, clinicName } = useAuth();
  const router = useRouter();

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : '?';

  const handleLogout = async () => {
    await logout();
    router.replace('/welcome');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>Dr. {user?.firstName} {user?.lastName}</Text>
          <Text style={styles.role}>{user?.specialization ?? user?.role}</Text>
          <Text style={styles.clinic}>{clinicName}</Text>
        </View>

        <View style={styles.infoCard}>
          {[
            { icon: 'mail-outline' as const, label: 'Email', value: user?.email },
            { icon: 'call-outline' as const, label: 'Phone', value: user?.phone ?? '—' },
            { icon: 'business-outline' as const, label: 'Clinic', value: clinicName },
          ].map((item, i) => (
            <View key={i} style={[styles.infoRow, i > 0 && styles.infoRowBorder]}>
              <Ionicons name={item.icon} size={18} color={colors.textSecondary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>{item.label}</Text>
                <Text style={styles.infoValue}>{item.value ?? '—'}</Text>
              </View>
            </View>
          ))}
        </View>

        <PrimaryButton title="Log Out" onPress={handleLogout} style={{ backgroundColor: colors.error, marginTop: spacing.xl }} />
      </ScrollView>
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
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  profileCard: {
    backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.xl,
    ...shadows.sm, alignItems: 'center', marginBottom: spacing.lg,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md,
  },
  avatarText: { ...typography.h2, color: colors.white },
  name: { ...typography.h3, color: colors.textPrimary },
  role: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  clinic: { ...typography.bodySm, color: colors.primary, marginTop: spacing.xs },
  infoCard: { backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.sm, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  infoRowBorder: { borderTopWidth: 1, borderTopColor: colors.divider },
  infoContent: { marginLeft: spacing.md, flex: 1 },
  infoLabel: { ...typography.caption, color: colors.textTertiary },
  infoValue: { ...typography.body, color: colors.textPrimary, marginTop: 2 },
});
