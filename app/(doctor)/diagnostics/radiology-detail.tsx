import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { radiologyService } from '@/src/services';

const STATUS_COLOR: Record<string, string> = {
  completed: colors.success, pending: colors.warning,
  scheduled: '#6366F1', cancelled: colors.error,
};
const MODALITY_ICON: Record<string, string> = {
  'X-Ray': '🦴', CT: '🧠', MRI: '🧲', Ultrasound: '🔊',
  Mammography: '🔬', Echo: '❤️', DEXA: '📊',
};

export default function DoctorRadiologyDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = radiologyService.getById(id ?? '');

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

  const statusColor = STATUS_COLOR[order.status] ?? colors.textSecondary;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Radiology Report</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Patient info */}
        <View style={styles.patientCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {order.patientName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.patientName}>{order.patientName}</Text>
            <Text style={styles.patientSub}>Patient</Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: statusColor + '18' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Modality hero */}
        <View style={styles.heroCard}>
          <Text style={styles.heroEmoji}>{MODALITY_ICON[order.modality] ?? '🩻'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>{order.modality} — {order.bodyPart}</Text>
            <Text style={styles.heroSub}>{order.radiologyCenterName}</Text>
          </View>
        </View>

        {/* Details */}
        <View style={styles.detailCard}>
          {[
            { icon: 'calendar-outline' as const, label: 'Ordered', value: order.orderedDate },
            ...(order.reportDate ? [{ icon: 'checkmark-circle-outline' as const, label: 'Reported', value: order.reportDate }] : []),
            { icon: 'medical-outline' as const, label: 'Indication', value: order.indication },
          ].map((row, i) => (
            <View key={i} style={[styles.detailRow, i > 0 && styles.detailBorder]}>
              <Ionicons name={row.icon} size={15} color={colors.textSecondary} />
              <Text style={styles.detailLabel}>{row.label}</Text>
              <Text style={styles.detailValue} numberOfLines={4}>{row.value}</Text>
            </View>
          ))}
        </View>

        {/* Impression */}
        {order.impression && (
          <View style={styles.impressionCard}>
            <View style={styles.impressionHeader}>
              <Ionicons name="checkmark-done-circle-outline" size={18} color={colors.primary} />
              <Text style={styles.sectionTitle}>Impression</Text>
            </View>
            <Text style={styles.impressionText}>{order.impression}</Text>
          </View>
        )}

        {/* Full report */}
        {order.report && (
          <View style={styles.reportCard}>
            <Text style={styles.sectionTitle}>Full Report</Text>
            <Text style={styles.reportText}>{order.report}</Text>
          </View>
        )}

        {order.status !== 'completed' && (
          <View style={styles.pendingBox}>
            <Ionicons name="time-outline" size={32} color={colors.warning} />
            <Text style={styles.pendingTitle}>
              {order.status === 'scheduled' ? 'Appointment Scheduled' : 'Report Pending'}
            </Text>
            <Text style={styles.pendingText}>
              {order.status === 'scheduled'
                ? 'The patient\'s imaging is scheduled. Report will be available after the scan.'
                : 'The radiologist is preparing the report.'}
            </Text>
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
  patientCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { ...typography.bodyMedium, color: colors.white },
  patientName: { ...typography.bodyMedium, color: colors.textPrimary },
  patientSub: { ...typography.caption, color: colors.textTertiary },
  statusPill: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radii.full },
  statusText: { ...typography.caption, fontWeight: '600' },
  heroCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm,
  },
  heroEmoji: { fontSize: 30 },
  heroTitle: { ...typography.bodyMedium, color: colors.textPrimary },
  heroSub: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  detailCard: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    ...shadows.sm, overflow: 'hidden',
  },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md },
  detailBorder: { borderTopWidth: 1, borderTopColor: colors.divider },
  detailLabel: { ...typography.caption, color: colors.textTertiary, width: 70, paddingTop: 1 },
  detailValue: { ...typography.body, color: colors.textPrimary, flex: 1 },
  impressionCard: {
    backgroundColor: colors.primary + '0C', borderRadius: radii.lg,
    padding: spacing.lg, borderLeftWidth: 3, borderLeftColor: colors.primary,
  },
  impressionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  sectionTitle: { ...typography.bodyMedium, color: colors.textPrimary },
  impressionText: { ...typography.body, color: colors.textPrimary, lineHeight: 22 },
  reportCard: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm },
  reportText: { ...typography.body, color: colors.textSecondary, lineHeight: 22, marginTop: spacing.sm },
  pendingBox: {
    alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing['3xl'], ...shadows.sm,
  },
  pendingTitle: { ...typography.bodyMedium, color: colors.textPrimary },
  pendingText: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { ...typography.body, color: colors.textSecondary },
});
