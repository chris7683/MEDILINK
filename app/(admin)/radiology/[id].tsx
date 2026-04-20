import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { adminService, ClinicRecord } from '@/src/services';

export default function AdminRadiologyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [center, setCenter] = useState<ClinicRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getRadiologyCenter(id)
      .then(setCenter)
      .catch(() => Alert.alert('Error', 'Failed to load radiology center'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {center ? center.centerName : 'Radiology Center'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.success} />
        </View>
      ) : !center ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Center not found</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.infoCard}>
            {[
              { icon: 'person-outline' as const, label: 'Contact', value: `${center.firstName} ${center.lastName}` },
              { icon: 'mail-outline' as const, label: 'Email', value: center.email },
            ].map((item, i) => (
              <View key={i} style={[styles.infoRow, i > 0 && styles.infoRowBorder]}>
                <Ionicons name={item.icon} size={18} color={colors.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Radiology Orders (0)</Text>
          <View style={styles.emptyOrders}>
            <Ionicons name="document-outline" size={36} color={colors.gray300} />
            <Text style={styles.emptyText}>No radiology orders yet</Text>
          </View>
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
  backBtn: { marginRight: spacing.md },
  title: { ...typography.h2, color: colors.textPrimary, flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { ...typography.body, color: colors.textSecondary },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  infoCard: { backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.sm, overflow: 'hidden', marginBottom: spacing.xl },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  infoRowBorder: { borderTopWidth: 1, borderTopColor: colors.divider },
  infoContent: { marginLeft: spacing.md, flex: 1 },
  infoLabel: { ...typography.caption, color: colors.textTertiary },
  infoValue: { ...typography.body, color: colors.textPrimary, marginTop: 2 },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md },
  emptyOrders: { alignItems: 'center', padding: spacing.xl, backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.sm },
  emptyText: { ...typography.bodySm, color: colors.textSecondary, marginTop: spacing.sm },
});
