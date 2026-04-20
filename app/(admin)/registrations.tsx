import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { adminService, PendingRegistration } from '@/src/services';

const TYPE_META = {
  clinic: { label: 'Clinic', icon: 'business-outline' as const, color: colors.primary, bg: colors.primaryLight },
  lab: { label: 'Lab Center', icon: 'flask-outline' as const, color: colors.secondary, bg: colors.secondaryLight },
  radiology: { label: 'Radiology Center', icon: 'scan-outline' as const, color: colors.success, bg: colors.successLight },
};

export default function AdminRegistrationsScreen() {
  const [registrations, setRegistrations] = useState<PendingRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getPendingRegistrations();
      setRegistrations(data);
    } catch {
      Alert.alert('Error', 'Failed to load pending registrations');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleApprove = (reg: PendingRegistration) => {
    Alert.alert(
      'Approve Registration',
      `Approve ${reg.firstName} ${reg.lastName} from ${reg.centerName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            setProcessing(reg.uid);
            try {
              await adminService.approveRegistration(reg.uid);
              setRegistrations(prev => prev.filter(r => r.uid !== reg.uid));
            } catch {
              Alert.alert('Error', 'Failed to approve registration');
            } finally {
              setProcessing(null);
            }
          },
        },
      ],
    );
  };

  const handleReject = (reg: PendingRegistration) => {
    Alert.alert(
      'Reject Registration',
      `Reject ${reg.firstName} ${reg.lastName} from ${reg.centerName}? They will be notified.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            setProcessing(reg.uid);
            try {
              await adminService.rejectRegistration(reg.uid);
              setRegistrations(prev => prev.filter(r => r.uid !== reg.uid));
            } catch {
              Alert.alert('Error', 'Failed to reject registration');
            } finally {
              setProcessing(null);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Registration Requests</Text>
        {!loading && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{registrations.length}</Text>
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : registrations.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="checkmark-circle-outline" size={56} color={colors.success} />
          <Text style={styles.emptyTitle}>All caught up</Text>
          <Text style={styles.emptyText}>No pending registration requests</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {registrations.map(reg => {
            const meta = TYPE_META[reg.centerType] ?? TYPE_META.clinic;
            const isProcessing = processing === reg.uid;
            return (
              <View key={reg.uid} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
                    <Ionicons name={meta.icon} size={20} color={meta.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.centerName}>{reg.centerName}</Text>
                    <View style={[styles.typeBadge, { backgroundColor: meta.bg }]}>
                      <Text style={[styles.typeText, { color: meta.color }]}>{meta.label}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.personRow}>
                  <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.personText}>{reg.firstName} {reg.lastName}</Text>
                </View>
                <View style={styles.personRow}>
                  <Ionicons name="mail-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.personText}>{reg.email}</Text>
                </View>

                <View style={styles.actions}>
                  {isProcessing ? (
                    <ActivityIndicator size="small" color={colors.primary} style={{ flex: 1 }} />
                  ) : (
                    <>
                      <TouchableOpacity
                        style={[styles.actionBtn, styles.rejectBtn]}
                        onPress={() => handleReject(reg)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="close" size={16} color={colors.error} />
                        <Text style={[styles.actionText, { color: colors.error }]}>Reject</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtn, styles.approveBtn]}
                        onPress={() => handleApprove(reg)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="checkmark" size={16} color={colors.white} />
                        <Text style={[styles.actionText, { color: colors.white }]}>Approve</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { ...typography.h2, color: colors.textPrimary, flex: 1 },
  countBadge: {
    backgroundColor: colors.primary, borderRadius: radii.full,
    minWidth: 24, height: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm,
  },
  countText: { ...typography.caption, color: colors.white, fontWeight: '700' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyTitle: { ...typography.h3, color: colors.textPrimary, marginTop: spacing.lg },
  emptyText: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, ...shadows.sm, marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  iconBox: { width: 42, height: 42, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  centerName: { ...typography.bodyMedium, color: colors.textPrimary, marginBottom: 4 },
  typeBadge: { borderRadius: radii.full, paddingHorizontal: spacing.sm, paddingVertical: 2, alignSelf: 'flex-start' },
  typeText: { ...typography.caption, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.divider, marginBottom: spacing.md },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  personText: { ...typography.bodySm, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, borderRadius: radii.md, paddingVertical: spacing.md,
  },
  rejectBtn: { backgroundColor: colors.errorLight },
  approveBtn: { backgroundColor: colors.primary },
  actionText: { ...typography.bodyMedium },
});
