import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { adminService, ClinicRecord, DoctorRecord } from '@/src/services';

export default function AdminClinicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [clinic, setClinic] = useState<ClinicRecord | null>(null);
  const [doctors, setDoctors] = useState<DoctorRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [clinicData, doctorData] = await Promise.all([
          adminService.getClinic(id),
          adminService.getClinicDoctors(id),
        ]);
        setClinic(clinicData);
        setDoctors(doctorData);
      } catch {
        Alert.alert('Error', 'Failed to load clinic details');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {clinic ? clinic.centerName : 'Clinic Details'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : !clinic ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Clinic not found</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.infoCard}>
            {[
              { icon: 'person-outline' as const, label: 'Admin', value: `Dr. ${clinic.firstName} ${clinic.lastName}` },
              { icon: 'mail-outline' as const, label: 'Email', value: clinic.email },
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

          <Text style={styles.sectionTitle}>
            Doctors ({doctors.length})
          </Text>

          {doctors.length === 0 ? (
            <View style={styles.emptyDoctors}>
              <Ionicons name="people-outline" size={36} color={colors.gray300} />
              <Text style={styles.emptyText}>No doctors linked to this clinic yet</Text>
            </View>
          ) : (
            doctors.map(doc => (
              <View key={doc.id} style={styles.doctorCard}>
                <View style={styles.doctorAvatar}>
                  <Text style={styles.doctorAvatarText}>
                    {doc.firstName[0]}{doc.lastName[0]}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.doctorName}>Dr. {doc.firstName} {doc.lastName}</Text>
                  {doc.specialization ? (
                    <Text style={styles.doctorSpec}>{doc.specialization}</Text>
                  ) : (
                    <Text style={styles.doctorSpec}>{doc.email}</Text>
                  )}
                </View>
              </View>
            ))
          )}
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
  emptyDoctors: { alignItems: 'center', padding: spacing.xl, backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.sm },
  emptyText: { ...typography.bodySm, color: colors.textSecondary, marginTop: spacing.sm, textAlign: 'center' },
  doctorCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: radii.lg, padding: spacing.md, ...shadows.sm, marginBottom: spacing.sm,
  },
  doctorAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.md,
  },
  doctorAvatarText: { ...typography.bodyMedium, color: colors.primary },
  doctorName: { ...typography.bodyMedium, color: colors.textPrimary },
  doctorSpec: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
});
