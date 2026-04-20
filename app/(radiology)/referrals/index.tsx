import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { useAuth } from '@/src/context/AuthContext';
import { referralService } from '@/src/services';
import { Referral } from '@/src/types';

type Filter = 'all' | 'pending' | 'processing' | 'completed';

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending:    { bg: colors.warningLight,  text: colors.warning },
  received:   { bg: colors.primaryLight,  text: colors.primary },
  processing: { bg: '#EDE9FE',            text: '#7C3AED' },
  completed:  { bg: colors.successLight,  text: colors.success },
};

export default function RadiologyReferralsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>('all');
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!user?.centerId) return;
    setLoading(true);
    referralService.getByCenter(user.centerId, 'radiology')
      .then(setReferrals).catch(() => {}).finally(() => setLoading(false));
  }, [user]));

  const filtered = referrals.filter(r => filter === 'all' || r.status === filter);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Imaging Referrals</Text>
      </View>

      <View style={styles.filters}>
        {(['all', 'pending', 'processing', 'completed'] as Filter[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <Text style={styles.emptyText}>No referrals found</Text>
          ) : (
            filtered.map(r => {
              const sc = STATUS_COLORS[r.status] ?? STATUS_COLORS.pending;
              return (
                <TouchableOpacity
                  key={r.id}
                  style={styles.card}
                  onPress={() => router.push(`/(radiology)/referrals/${r.id}`)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardRow}>
                    <Text style={styles.patientName}>{r.patientName}</Text>
                    <View style={[styles.badge, { backgroundColor: sc.bg }]}>
                      <Text style={[styles.badgeText, { color: sc.text }]}>
                        {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.sub}>Referred by {r.doctorName}</Text>
                  {r.notes ? <Text style={styles.notes} numberOfLines={1}>{r.notes}</Text> : null}
                  <Text style={styles.date}>{r.createdAt?.split('T')[0] ?? ''}</Text>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}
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
  filters: { flexDirection: 'row', gap: spacing.sm, padding: spacing.lg },
  filterChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.full, backgroundColor: colors.gray100,
  },
  filterActive: { backgroundColor: colors.primary },
  filterText: { ...typography.captionMedium, color: colors.textSecondary },
  filterTextActive: { color: colors.white },
  list: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  patientName: { ...typography.bodyMedium, color: colors.textPrimary },
  badge: { borderRadius: radii.full, paddingHorizontal: spacing.md, paddingVertical: 2 },
  badgeText: { ...typography.caption, fontWeight: '600' },
  sub: { ...typography.bodySm, color: colors.textSecondary },
  notes: { ...typography.bodySm, color: colors.textTertiary, marginTop: 2 },
  date: { ...typography.caption, color: colors.textTertiary, marginTop: spacing.xs },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
});
