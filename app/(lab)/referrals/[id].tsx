import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader, PrimaryButton, TextField } from '@/src/components';
import { referralService } from '@/src/services';
import { Referral } from '@/src/types';

const STATUS_ORDER: Referral['status'][] = ['pending', 'received', 'processing', 'completed'];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending:    { bg: colors.warningLight, text: colors.warning },
  received:   { bg: colors.primaryLight, text: colors.primary },
  processing: { bg: '#EDE9FE',           text: '#7C3AED' },
  completed:  { bg: colors.successLight, text: colors.success },
};

export default function LabReferralDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [referral, setReferral] = useState<Referral | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [findings, setFindings] = useState('');
  const [showFindingsInput, setShowFindingsInput] = useState(false);

  useEffect(() => {
    referralService.getByPatient('').then(() => {}).catch(() => {});
    // Fetch by id — use getByDoctor as proxy to get one doc via id directly
    import('@/src/config/firebase').then(({ db }) => {
      import('firebase/firestore').then(({ getDoc, doc }) => {
        getDoc(doc(db, 'referrals', id)).then(snap => {
          if (snap.exists()) setReferral({ id: snap.id, ...snap.data() } as Referral);
        }).finally(() => setLoading(false));
      });
    });
  }, [id]);

  const advanceStatus = async () => {
    if (!referral) return;
    const idx = STATUS_ORDER.indexOf(referral.status);
    if (idx >= STATUS_ORDER.length - 2) {
      // Next step is completing — show findings input
      setShowFindingsInput(true);
      return;
    }
    const next = STATUS_ORDER[idx + 1];
    setUpdating(true);
    try {
      await referralService.updateStatus(id, next);
      setReferral(prev => prev ? { ...prev, status: next } : prev);
    } catch {
      Alert.alert('Error', 'Could not update status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleComplete = async () => {
    if (!findings.trim()) {
      Alert.alert('Error', 'Please enter test findings before completing.');
      return;
    }
    setUpdating(true);
    try {
      await referralService.complete(id, { findings: findings.trim() });
      setReferral(prev => prev ? { ...prev, status: 'completed', findings: findings.trim() } : prev);
      setShowFindingsInput(false);
      Alert.alert('Done', 'Results have been submitted and the patient has been notified.');
    } catch {
      Alert.alert('Error', 'Could not submit results.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppHeader title="Referral" showBack onBack={() => router.back()} />
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      </SafeAreaView>
    );
  }

  if (!referral) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppHeader title="Referral" showBack onBack={() => router.back()} />
        <View style={styles.center}><Text style={styles.emptyText}>Referral not found</Text></View>
      </SafeAreaView>
    );
  }

  const sc = STATUS_COLORS[referral.status] ?? STATUS_COLORS.pending;
  const isCompleted = referral.status === 'completed';
  const nextLabel: Record<string, string> = {
    pending: 'Mark as Received',
    received: 'Mark as Processing',
    processing: 'Enter & Submit Results',
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title="Lab Referral" showBack onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Status */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.cardTitle}>Referral Details</Text>
            <View style={[styles.badge, { backgroundColor: sc.bg }]}>
              <Text style={[styles.badgeText, { color: sc.text }]}>
                {referral.status.charAt(0).toUpperCase() + referral.status.slice(1)}
              </Text>
            </View>
          </View>
          {[
            { icon: 'person-outline' as const, label: 'Patient', value: referral.patientName },
            { icon: 'medical-outline' as const, label: 'Referred by', value: referral.doctorName },
            { icon: 'calendar-outline' as const, label: 'Date', value: referral.createdAt?.split('T')[0] ?? '' },
          ].map((row, i) => (
            <View key={i} style={styles.detailRow}>
              <Ionicons name={row.icon} size={16} color={colors.textSecondary} />
              <View style={{ marginLeft: spacing.sm }}>
                <Text style={styles.detailLabel}>{row.label}</Text>
                <Text style={styles.detailValue}>{row.value}</Text>
              </View>
            </View>
          ))}
          {referral.notes ? (
            <View style={styles.notesBox}>
              <Text style={styles.detailLabel}>Clinical Notes</Text>
              <Text style={styles.notesText}>{referral.notes}</Text>
            </View>
          ) : null}
        </View>

        {/* Progress steps */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Progress</Text>
          <View style={styles.stepsRow}>
            {STATUS_ORDER.map((s, i) => (
              <React.Fragment key={s}>
                <View style={styles.stepItem}>
                  <View style={[styles.stepDot, STATUS_ORDER.indexOf(referral.status) >= i && styles.stepDotActive]}>
                    {STATUS_ORDER.indexOf(referral.status) >= i && (
                      <Ionicons name="checkmark" size={12} color={colors.white} />
                    )}
                  </View>
                  <Text style={styles.stepLabel}>{s.charAt(0).toUpperCase() + s.slice(1)}</Text>
                </View>
                {i < STATUS_ORDER.length - 1 && (
                  <View style={[styles.stepLine, STATUS_ORDER.indexOf(referral.status) > i && styles.stepLineActive]} />
                )}
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Results (if completed) */}
        {isCompleted && referral.findings ? (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Test Findings</Text>
            <Text style={styles.findingsText}>{referral.findings}</Text>
          </View>
        ) : null}

        {/* Findings input */}
        {showFindingsInput && !isCompleted && (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Enter Test Results / Findings</Text>
            <TextField
              label=""
              placeholder="Enter test values, observations, and any abnormal findings..."
              value={findings}
              onChangeText={setFindings}
            />
            {updating ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.md }} />
            ) : (
              <PrimaryButton title="Submit Results" onPress={handleComplete} style={{ marginTop: spacing.md }} />
            )}
          </View>
        )}

        {/* Action button */}
        {!isCompleted && !showFindingsInput && (
          updating ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.md }} />
          ) : (
            <PrimaryButton
              title={nextLabel[referral.status] ?? 'Update Status'}
              onPress={advanceStatus}
            />
          )
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  badge: { borderRadius: radii.full, paddingHorizontal: spacing.md, paddingVertical: 3 },
  badgeText: { ...typography.captionMedium },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  detailLabel: { ...typography.caption, color: colors.textTertiary },
  detailValue: { ...typography.body, color: colors.textPrimary, marginTop: 1 },
  notesBox: { marginTop: spacing.sm, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.divider },
  notesText: { ...typography.body, color: colors.textPrimary, marginTop: 4 },
  sectionLabel: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: spacing.md },
  stepsRow: { flexDirection: 'row', alignItems: 'center' },
  stepItem: { alignItems: 'center', gap: 4 },
  stepDot: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.gray200, alignItems: 'center', justifyContent: 'center',
  },
  stepDotActive: { backgroundColor: colors.primary },
  stepLabel: { ...typography.caption, color: colors.textTertiary, fontSize: 9 },
  stepLine: { flex: 1, height: 2, backgroundColor: colors.gray200, marginBottom: 14 },
  stepLineActive: { backgroundColor: colors.primary },
  findingsText: { ...typography.body, color: colors.textPrimary, lineHeight: 22 },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
