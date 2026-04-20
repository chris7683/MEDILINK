import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { referralService } from '@/src/services';
import { useAuth } from '@/src/context/AuthContext';
import { Referral } from '@/src/types';

type Tab = 'labs' | 'radiology';

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending:    { bg: colors.warningLight, text: colors.warning },
  received:   { bg: colors.primaryLight, text: colors.primary },
  processing: { bg: '#EDE9FE',           text: '#7C3AED' },
  completed:  { bg: colors.successLight, text: colors.success },
};

export default function PatientDiagnosticsScreen() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('labs');
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    setLoading(true);
    referralService.getByPatient(user.id)
      .then(setReferrals)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]));

  const displayed = referrals.filter(r => r.type === tab);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Diagnostics</Text>
      </View>

      <View style={styles.tabRow}>
        {(['labs', 'radiology'] as Tab[]).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tabChip, tab === t && styles.tabChipActive]}
            onPress={() => setTab(t)}
          >
            <Ionicons
              name={t === 'labs' ? 'flask-outline' : 'scan-outline'}
              size={14}
              color={tab === t ? colors.white : colors.textSecondary}
              style={{ marginRight: 4 }}
            />
            <Text style={[styles.tabChipText, tab === t && styles.tabChipTextActive]}>
              {t === 'labs' ? 'Lab Tests' : 'Radiology'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {displayed.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name={tab === 'labs' ? 'flask-outline' : 'scan-outline'} size={48} color={colors.gray400} />
              <Text style={styles.emptyText}>No {tab === 'labs' ? 'lab' : 'radiology'} referrals yet</Text>
            </View>
          ) : (
            displayed.map(r => {
              const sc = STATUS_COLORS[r.status] ?? STATUS_COLORS.pending;
              return (
                <View key={r.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={[styles.cardIcon, { backgroundColor: tab === 'labs' ? colors.primary + '12' : '#6366F110' }]}>
                      <Ionicons
                        name={tab === 'labs' ? 'flask-outline' : 'scan-outline'}
                        size={22}
                        color={tab === 'labs' ? colors.primary : '#6366F1'}
                      />
                    </View>
                    <View style={styles.cardBody}>
                      <Text style={styles.centerName}>{r.centerName}</Text>
                      <Text style={styles.cardSub}>Referred by {r.doctorName}</Text>
                      <Text style={styles.cardMeta}>{r.createdAt?.split('T')[0] ?? ''}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: sc.bg }]}>
                      <Text style={[styles.badgeText, { color: sc.text }]}>
                        {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                  {r.notes ? (
                    <Text style={styles.notesText} numberOfLines={2}>{r.notes}</Text>
                  ) : null}
                  {r.status === 'completed' && (r.findings || r.impression) ? (
                    <View style={styles.resultBox}>
                      <Text style={styles.resultLabel}>
                        {tab === 'labs' ? 'Findings' : 'Radiologist Impression'}
                      </Text>
                      <Text style={styles.resultText}>{r.findings ?? r.impression}</Text>
                    </View>
                  ) : null}
                </View>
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
  tabRow: {
    flexDirection: 'row', gap: spacing.sm,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  tabChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.full, backgroundColor: colors.gray100,
  },
  tabChipActive: { backgroundColor: colors.primary },
  tabChipText: { ...typography.caption, color: colors.textSecondary },
  tabChipTextActive: { color: colors.white },
  list: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.md, ...shadows.sm },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  cardIcon: {
    width: 44, height: 44, borderRadius: radii.md,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  cardBody: { flex: 1, marginRight: spacing.sm },
  centerName: { ...typography.bodyMedium, color: colors.textPrimary },
  cardSub: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  cardMeta: { ...typography.caption, color: colors.textTertiary, marginTop: 2 },
  badge: { borderRadius: radii.full, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  badgeText: { ...typography.caption, fontWeight: '600' },
  notesText: { ...typography.bodySm, color: colors.textTertiary, marginTop: spacing.sm },
  resultBox: {
    marginTop: spacing.sm, paddingTop: spacing.sm,
    borderTopWidth: 1, borderTopColor: colors.divider,
  },
  resultLabel: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: 4 },
  resultText: { ...typography.body, color: colors.textPrimary },
  empty: { alignItems: 'center', paddingTop: spacing['5xl'], gap: spacing.md },
  emptyText: { ...typography.body, color: colors.textTertiary },
});
