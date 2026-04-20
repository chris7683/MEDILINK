import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { labService, radiologyService } from '@/src/services';
import { useAuth } from '@/src/context/AuthContext';
import { LabOrder, RadiologyOrder } from '@/src/types';

type Tab = 'labs' | 'radiology';

const STATUS_COLOR: Record<string, string> = {
  completed: colors.success,
  pending: colors.warning,
  'in-progress': colors.primary,
  scheduled: '#6366F1',
  cancelled: colors.error,
};

const MODALITY_ICON: Record<string, string> = {
  'X-Ray': '🦴', CT: '🧠', MRI: '🧲', Ultrasound: '🔊',
  Mammography: '🔬', Echo: '❤️', DEXA: '📊',
};

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLOR[status] ?? colors.textSecondary;
  return (
    <View style={[styles.badge, { backgroundColor: color + '18', borderColor: color + '40' }]}>
      <Text style={[styles.badgeText, { color }]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Text>
    </View>
  );
}

function LabCard({ order, onPress }: { order: LabOrder; onPress: () => void }) {
  const abnormal = order.results.filter(r => r.flag !== 'normal').length;
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.cardIcon}>
        <Ionicons name="flask-outline" size={20} color={colors.primary} />
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.patientName}>{order.patientName}</Text>
        <Text style={styles.cardSub} numberOfLines={1}>{order.labCenterName}</Text>
        <Text style={styles.cardMeta}>
          {order.orderedDate}
          {order.results.length > 0 && (
            <Text>  ·  {order.results.length} tests{abnormal > 0 ? <Text style={{ color: colors.error }}> · {abnormal} abnormal</Text> : null}</Text>
          )}
        </Text>
      </View>
      <StatusBadge status={order.status} />
    </TouchableOpacity>
  );
}

function RadiologyCard({ order, onPress }: { order: RadiologyOrder; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.cardIcon, { backgroundColor: '#6366F110' }]}>
        <Text style={{ fontSize: 18 }}>{MODALITY_ICON[order.modality] ?? '🩻'}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.patientName}>{order.patientName}</Text>
        <Text style={styles.cardSub}>{order.modality} — {order.bodyPart}</Text>
        <Text style={styles.cardMeta} numberOfLines={1}>{order.radiologyCenterName}  ·  {order.orderedDate}</Text>
      </View>
      <StatusBadge status={order.status} />
    </TouchableOpacity>
  );
}

export default function DoctorDiagnosticsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('labs');

  const labOrders = user ? labService.getByDoctor(user.id) : [];
  const radOrders = user ? radiologyService.getByDoctor(user.id) : [];

  const pendingLabs = labOrders.filter(o => o.status === 'pending').length;
  const pendingRad = radOrders.filter(o => o.status === 'pending' || o.status === 'scheduled').length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Diagnostics</Text>
      </View>

      {/* Summary row */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNum}>{labOrders.length}</Text>
          <Text style={styles.summaryLabel}>Lab Orders</Text>
        </View>
        <View style={[styles.summaryCard, { borderColor: '#6366F130' }]}>
          <Text style={[styles.summaryNum, { color: '#6366F1' }]}>{radOrders.length}</Text>
          <Text style={styles.summaryLabel}>Imaging</Text>
        </View>
        <View style={[styles.summaryCard, { borderColor: colors.warning + '30' }]}>
          <Text style={[styles.summaryNum, { color: colors.warning }]}>{pendingLabs + pendingRad}</Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>
      </View>

      {/* Tab switcher */}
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
              {t === 'labs' ? `Lab Tests (${labOrders.length})` : `Radiology (${radOrders.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {tab === 'labs' ? (
          labOrders.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="flask-outline" size={48} color={colors.gray400} />
              <Text style={styles.emptyText}>No lab orders</Text>
            </View>
          ) : (
            labOrders.map(o => (
              <LabCard
                key={o.id}
                order={o}
                onPress={() => router.push(`/(doctor)/diagnostics/lab-detail?id=${o.id}`)}
              />
            ))
          )
        ) : (
          radOrders.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="scan-outline" size={48} color={colors.gray400} />
              <Text style={styles.emptyText}>No radiology orders</Text>
            </View>
          ) : (
            radOrders.map(o => (
              <RadiologyCard
                key={o.id}
                order={o}
                onPress={() => router.push(`/(doctor)/diagnostics/radiology-detail?id=${o.id}`)}
              />
            ))
          )
        )}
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
  summaryRow: {
    flexDirection: 'row', gap: spacing.sm,
    padding: spacing.lg, backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  summaryCard: {
    flex: 1, alignItems: 'center', padding: spacing.md,
    borderRadius: radii.md, borderWidth: 1, borderColor: colors.primary + '30',
    backgroundColor: colors.surface,
  },
  summaryNum: { ...typography.h2, color: colors.primary },
  summaryLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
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
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.md, ...shadows.sm,
  },
  cardIcon: {
    width: 40, height: 40, borderRadius: radii.md,
    backgroundColor: colors.primary + '12',
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  cardBody: { flex: 1, marginRight: spacing.sm },
  patientName: { ...typography.bodyMedium, color: colors.textPrimary },
  cardSub: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  cardMeta: { ...typography.caption, color: colors.textTertiary, marginTop: 2 },
  badge: {
    paddingHorizontal: spacing.sm, paddingVertical: 3,
    borderRadius: radii.full, borderWidth: 1,
  },
  badgeText: { ...typography.caption, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: spacing['5xl'], gap: spacing.md },
  emptyText: { ...typography.body, color: colors.textTertiary },
});
