import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { adminService, ClinicRecord } from '@/src/services';

export default function AdminClinicsScreen() {
  const router = useRouter();
  const [clinics, setClinics] = useState<ClinicRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getClinics();
      setClinics(data);
    } catch {
      Alert.alert('Error', 'Failed to load clinics');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Clinics</Text>
        {!loading && <Text style={styles.subtitle}>{clinics.length} registered</Text>}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : clinics.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="business-outline" size={48} color={colors.gray300} />
          <Text style={styles.emptyTitle}>No clinics yet</Text>
          <Text style={styles.emptyText}>Approved clinics will appear here</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {clinics.map(clinic => (
            <TouchableOpacity
              key={clinic.id}
              style={styles.card}
              onPress={() => router.push(`/(admin)/clinics/${clinic.id}`)}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <View style={styles.iconBox}>
                  <Ionicons name="business" size={22} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.clinicName}>{clinic.centerName}</Text>
                  <Text style={styles.clinicAdmin}>
                    Dr. {clinic.firstName} {clinic.lastName}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.gray400} />
              </View>
              <View style={styles.emailRow}>
                <Ionicons name="mail-outline" size={13} color={colors.textSecondary} />
                <Text style={styles.emailText}>{clinic.email}</Text>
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
    width: 42, height: 42, borderRadius: radii.md, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  clinicName: { ...typography.bodyMedium, color: colors.textPrimary },
  clinicAdmin: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  emailRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.divider },
  emailText: { ...typography.caption, color: colors.textSecondary },
});
