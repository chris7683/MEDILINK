import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { adminService, ClinicRecord } from '@/src/services';

export default function AdminRadiologyScreen() {
  const router = useRouter();
  const [centers, setCenters] = useState<ClinicRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setCenters(await adminService.getRadiologyCenters());
    } catch {
      Alert.alert('Error', 'Failed to load radiology centers');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Radiology Centers</Text>
        {!loading && <Text style={styles.subtitle}>{centers.length} registered</Text>}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.success} />
        </View>
      ) : centers.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="scan-outline" size={48} color={colors.gray300} />
          <Text style={styles.emptyTitle}>No radiology centers yet</Text>
          <Text style={styles.emptyText}>Approved radiology centers will appear here</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {centers.map(center => (
            <TouchableOpacity
              key={center.id}
              style={styles.card}
              onPress={() => router.push(`/(admin)/radiology/${center.id}`)}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <View style={styles.iconBox}>
                  <Ionicons name="scan" size={22} color={colors.success} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.centerName}>{center.centerName}</Text>
                  <Text style={styles.centerAdmin}>{center.firstName} {center.lastName}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.gray400} />
              </View>
              <View style={styles.emailRow}>
                <Ionicons name="mail-outline" size={13} color={colors.textSecondary} />
                <Text style={styles.emailText}>{center.email}</Text>
              </View>
            </TouchableOpacity>
          ))}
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
  subtitle: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emptyTitle: { ...typography.h3, color: colors.textPrimary, marginTop: spacing.lg },
  emptyText: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  card: {
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.lg, ...shadows.sm, marginBottom: spacing.md,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  iconBox: {
    width: 42, height: 42, borderRadius: radii.md, backgroundColor: colors.successLight,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  centerName: { ...typography.bodyMedium, color: colors.textPrimary },
  centerAdmin: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  emailRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.divider },
  emailText: { ...typography.caption, color: colors.textSecondary },
});
