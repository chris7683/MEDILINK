import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { adminService } from '@/src/services';

export default function AdminHomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [pendingCount, setPendingCount] = useState(0);
  const initials = user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '';

  useFocusEffect(useCallback(() => {
    adminService.getPendingRegistrations()
      .then(list => setPendingCount(list.length))
      .catch(() => {});
  }, []));

  const sections = [
    {
      label: 'Clinics',
      desc: 'Manage registered clinics and their doctors',
      icon: 'business-outline' as const,
      color: colors.primary,
      bg: colors.primaryLight,
      route: '/(admin)/clinics' as const,
    },
    {
      label: 'Lab Centers',
      desc: 'View lab centers and their orders',
      icon: 'flask-outline' as const,
      color: colors.secondary,
      bg: colors.secondaryLight,
      route: '/(admin)/labs' as const,
    },
    {
      label: 'Radiology Centers',
      desc: 'View radiology centers and imaging orders',
      icon: 'scan-outline' as const,
      color: colors.success,
      bg: colors.successLight,
      route: '/(admin)/radiology' as const,
    },
    {
      label: 'Registration Requests',
      desc: pendingCount > 0 ? `${pendingCount} pending approval` : 'No pending requests',
      icon: 'document-text-outline' as const,
      color: pendingCount > 0 ? colors.warning : colors.gray400,
      bg: pendingCount > 0 ? colors.warningLight : colors.gray100,
      route: '/(admin)/registrations' as const,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader
        title="MediLink Admin"
        subtitle={`Welcome, ${user?.firstName ?? 'Admin'}`}
        avatarInitials={initials}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {pendingCount > 0 && (
          <TouchableOpacity
            style={styles.alertBanner}
            onPress={() => router.push('/(admin)/registrations')}
            activeOpacity={0.8}
          >
            <Ionicons name="alert-circle" size={20} color={colors.warning} />
            <Text style={styles.alertText}>
              {pendingCount} registration {pendingCount === 1 ? 'request' : 'requests'} waiting for your approval
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.warning} />
          </TouchableOpacity>
        )}

        <Text style={styles.sectionTitle}>Manage</Text>
        {sections.map(item => (
          <TouchableOpacity
            key={item.label}
            style={styles.card}
            onPress={() => router.push(item.route)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardLabel}>{item.label}</Text>
              <Text style={styles.cardDesc}>{item.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.gray400} />
          </TouchableOpacity>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  alertBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.warningLight, borderRadius: radii.lg,
    padding: spacing.lg, marginBottom: spacing.xl,
    borderWidth: 1, borderColor: colors.warning + '40',
  },
  alertText: { ...typography.bodyMedium, color: colors.warning, flex: 1 },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm, marginBottom: spacing.md,
  },
  iconBox: {
    width: 46, height: 46, borderRadius: radii.md,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  cardContent: { flex: 1 },
  cardLabel: { ...typography.bodyMedium, color: colors.textPrimary },
  cardDesc: { ...typography.caption, color: colors.textSecondary, marginTop: 3 },
});
