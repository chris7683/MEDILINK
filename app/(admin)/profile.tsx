import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { PrimaryButton } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';

export default function AdminProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const initials = user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '?';

  const handleLogout = async () => {
    await logout();
    router.replace('/welcome');
  };

  const accessItems = [
    { icon: 'business-outline' as const, label: 'Clinics', desc: 'Full access' },
    { icon: 'flask-outline' as const, label: 'Lab Centers', desc: 'Full access' },
    { icon: 'scan-outline' as const, label: 'Radiology Centers', desc: 'Full access' },
    { icon: 'people-outline' as const, label: 'Patients', desc: 'Full access' },
    { icon: 'medkit-outline' as const, label: 'Doctors & Staff', desc: 'Full access' },
  ];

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
          <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
          <View style={styles.roleBadge}>
            <Ionicons name="shield-checkmark" size={14} color={colors.primary} />
            <Text style={styles.roleText}>Super Admin</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          {[
            { icon: 'mail-outline' as const, label: 'Email', value: user?.email },
            { icon: 'shield-outline' as const, label: 'Role', value: 'Super Administrator' },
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

        <Text style={styles.sectionTitle}>Access Permissions</Text>
        <View style={styles.accessCard}>
          {accessItems.map((item, i) => (
            <View key={i} style={[styles.accessRow, i > 0 && styles.accessRowBorder]}>
              <View style={styles.accessIcon}>
                <Ionicons name={item.icon} size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.accessLabel}>{item.label}</Text>
                <Text style={styles.accessDesc}>{item.desc}</Text>
              </View>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
            </View>
          ))}
        </View>

        <PrimaryButton
          title="Log Out"
          onPress={handleLogout}
          style={{ backgroundColor: colors.error, marginTop: spacing.xl }}
        />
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
  roleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: colors.primaryLight, borderRadius: radii.full,
    paddingHorizontal: spacing.md, paddingVertical: 4, marginTop: spacing.sm,
  },
  roleText: { ...typography.caption, color: colors.primary, fontWeight: '600' },
  infoCard: { backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.sm, overflow: 'hidden', marginBottom: spacing.lg },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  infoRowBorder: { borderTopWidth: 1, borderTopColor: colors.divider },
  infoContent: { marginLeft: spacing.md, flex: 1 },
  infoLabel: { ...typography.caption, color: colors.textTertiary },
  infoValue: { ...typography.body, color: colors.textPrimary, marginTop: 2 },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md },
  accessCard: { backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.sm, overflow: 'hidden' },
  accessRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  accessRowBorder: { borderTopWidth: 1, borderTopColor: colors.divider },
  accessIcon: {
    width: 32, height: 32, borderRadius: radii.sm, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  accessLabel: { ...typography.bodyMedium, color: colors.textPrimary },
  accessDesc: { ...typography.caption, color: colors.success, marginTop: 1 },
});
