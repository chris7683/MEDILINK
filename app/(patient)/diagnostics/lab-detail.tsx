import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { labService } from '@/src/services';
import { LabResult } from '@/src/types';

const FLAG_COLOR: Record<string, string> = {
  normal: colors.success,
  high: colors.error,
  low: '#3B82F6',
  critical: colors.error,
};

const FLAG_BG: Record<string, string> = {
  normal: colors.success + '15',
  high: colors.error + '15',
  low: '#3B82F615',
  critical: colors.error + '25',
};

function ResultRow({ result }: { result: LabResult }) {
  const color = FLAG_COLOR[result.flag];
  const bg = FLAG_BG[result.flag];
  const isAbnormal = result.flag !== 'normal';
  return (
    <View style={[styles.resultRow, isAbnormal && { backgroundColor: bg }]}>
      <View style={styles.resultLeft}>
        <Text style={styles.resultName}>{result.testName}</Text>
        <Text style={styles.resultRange}>Ref: {result.normalRange}</Text>
      </View>
      <View style={styles.resultRight}>
        <Text style={[styles.resultValue, { color }]}>
          {result.value} <Text style={styles.resultUnit}>{result.unit}</Text>
        </Text>
        {isAbnormal && (
          <View style={[styles.flagBadge, { backgroundColor: color + '20' }]}>
            <Text style={[styles.flagText, { color }]}>
              {result.flag.toUpperCase()}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function PatientLabDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = labService.getById(id ?? '');

  if (!order) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.primary} />
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Order not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusColor = order.status === 'completed' ? colors.success
    : order.status === 'pending' ? colors.warning : colors.primary;

  const abnormal = order.results.filter(r => r.flag !== 'normal');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lab Results</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Info card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="business-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.infoText}>{order.labCenterName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.infoText}>Ordered: {order.orderedDate}</Text>
          </View>
          {order.resultDate && (
            <View style={styles.infoRow}>
              <Ionicons name="checkmark-circle-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.infoText}>Resulted: {order.resultDate}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.infoText}>Ordered by {order.doctorName}</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: statusColor + '18' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Abnormal summary */}
        {abnormal.length > 0 && (
          <View style={styles.alertBox}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
            <Text style={styles.alertText}>
              {abnormal.length} result{abnormal.length > 1 ? 's' : ''} outside normal range
            </Text>
          </View>
        )}

        {/* Results */}
        {order.results.length > 0 ? (
          <View style={styles.resultsCard}>
            <Text style={styles.sectionTitle}>Test Results</Text>
            {order.results.map((r, i) => (
              <View key={i}>
                {i > 0 && <View style={styles.divider} />}
                <ResultRow result={r} />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.pendingBox}>
            <Ionicons name="time-outline" size={32} color={colors.warning} />
            <Text style={styles.pendingText}>Results not yet available</Text>
          </View>
        )}

        {/* Notes */}
        {order.notes && (
          <View style={styles.notesCard}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{order.notes}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: spacing.md,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { padding: spacing.sm },
  headerTitle: { ...typography.h3, color: colors.textPrimary },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
  infoCard: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm, gap: spacing.sm,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  infoText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  statusPill: {
    alignSelf: 'flex-start', paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
    borderRadius: radii.full, marginTop: spacing.xs,
  },
  statusText: { ...typography.captionMedium },
  alertBox: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.error + '12', borderRadius: radii.md,
    padding: spacing.md, borderLeftWidth: 3, borderLeftColor: colors.error,
  },
  alertText: { ...typography.bodyMedium, color: colors.error },
  resultsCard: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm,
  },
  sectionTitle: { ...typography.bodyMedium, color: colors.textPrimary, marginBottom: spacing.md },
  resultRow: { paddingVertical: spacing.sm, borderRadius: radii.sm, paddingHorizontal: spacing.sm },
  resultLeft: { flex: 1 },
  resultRight: { alignItems: 'flex-end', gap: 4 },
  resultName: { ...typography.bodyMedium, color: colors.textPrimary },
  resultRange: { ...typography.caption, color: colors.textTertiary },
  resultValue: { ...typography.bodyMedium },
  resultUnit: { ...typography.caption, fontWeight: '400' },
  flagBadge: {
    paddingHorizontal: spacing.sm, paddingVertical: 2,
    borderRadius: radii.sm,
  },
  flagText: { ...typography.caption, fontWeight: '700', fontSize: 10 },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: spacing.xs },
  pendingBox: {
    alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing['3xl'], ...shadows.sm,
  },
  pendingText: { ...typography.body, color: colors.textSecondary },
  notesCard: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm,
  },
  notesText: { ...typography.body, color: colors.textSecondary },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { ...typography.body, color: colors.textSecondary },
});
