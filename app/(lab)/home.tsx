import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader, StatCard } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { referralService } from '@/src/services';
import { Referral } from '@/src/types';

export default function LabHomeScreen() {
  const { user, clinicName } = useAuth();
  const router = useRouter();
  const [referrals, setReferrals] = useState<Referral[]>([]);

  useFocusEffect(useCallback(() => {
    if (!user?.centerId) return;
    referralService.getByCenter(user.centerId, 'lab').then(setReferrals).catch(() => {});
  }, [user]));

  const pending = referrals.filter(r => r.status === 'pending').length;
  const processing = referrals.filter(r => r.status === 'processing').length;
  const completed = referrals.filter(r => r.status === 'completed').length;
  const initials = user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader
        title={clinicName}
        subtitle={`Welcome, ${user?.firstName ?? ''}`}
        avatarInitials={initials}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <StatCard label="Pending" value={pending} icon="time" iconColor={colors.warning} iconBg={colors.warningLight} />
          <View style={{ width: spacing.md }} />
          <StatCard label="Processing" value={processing} icon="reload" iconColor={colors.primary} iconBg={colors.primaryLight} />
          <View style={{ width: spacing.md }} />
          <StatCard label="Completed" value={completed} icon="checkmark-circle" iconColor={colors.success} iconBg={colors.successLight} />
        </View>

        {referrals.filter(r => r.status !== 'completed').length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Active Referrals</Text>
            {referrals.filter(r => r.status !== 'completed').map(r => (
              <View key={r.id} style={styles.card}>
                <View style={styles.cardRow}>
                  <Text style={styles.patientName}>{r.patientName}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: r.status === 'pending' ? colors.warningLight : colors.primaryLight }]}>
                    <Text style={[styles.statusText, { color: r.status === 'pending' ? colors.warning : colors.primary }]}>
                      {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                    </Text>
                  </View>
                </View>
                <Text style={styles.doctorText}>Ref. by {r.doctorName}</Text>
                {r.notes && <Text style={styles.notes} numberOfLines={2}>{r.notes}</Text>}
              </View>
            ))}
          </View>
        )}

        {referrals.length === 0 && (
          <Text style={styles.emptyText}>No referrals assigned to your center</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  statsRow: { flexDirection: 'row', marginBottom: spacing.xl },
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm, marginBottom: spacing.md },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  patientName: { ...typography.bodyMedium, color: colors.textPrimary },
  statusBadge: { borderRadius: radii.full, paddingHorizontal: spacing.md, paddingVertical: 2 },
  statusText: { ...typography.caption, fontWeight: '600' },
  doctorText: { ...typography.bodySm, color: colors.textSecondary },
  notes: { ...typography.bodySm, color: colors.textTertiary, marginTop: spacing.xs },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
});
