import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader, Badge, MedicationCard, AppointmentCard, PrimaryButton, EmptyState } from '@/src/components';
import { patientService, appointmentService, medicationService } from '@/src/services';
import { Patient, Appointment, Medication } from '@/src/types';

export default function PatientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      patientService.getByUserId(id),
      appointmentService.getByPatient(id),
      medicationService.getByPatient(id),
    ]).then(([p, apts, meds]) => {
      setPatient(p ?? null);
      setAppointments(apts);
      setMedications(meds);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppHeader title="Patient" showBack onBack={() => router.back()} />
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      </SafeAreaView>
    );
  }

  if (!patient) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <AppHeader title="Patient" showBack onBack={() => router.back()} />
        <View style={styles.center}><Text style={styles.emptyText}>Patient not found</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader title={`${patient.firstName} ${patient.lastName}`} showBack onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Profile card */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{patient.firstName[0]}{patient.lastName[0]}</Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.name}>{patient.firstName} {patient.lastName}</Text>
              <Text style={styles.detail}>
                {patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : ''}
                {patient.dateOfBirth ? `  ·  DOB: ${patient.dateOfBirth}` : ''}
              </Text>
              {patient.phone ? <Text style={styles.detail}>{patient.phone}</Text> : null}
            </View>
          </View>

          <View style={styles.tags}>
            {patient.bloodType && (
              <Badge label={`Blood: ${patient.bloodType}`} bgColor={colors.errorLight} textColor={colors.error} />
            )}
            {patient.allergies?.map(a => (
              <Badge key={a} label={`Allergy: ${a}`} bgColor={colors.warningLight} textColor={colors.warning} />
            ))}
          </View>

          {patient.conditions && patient.conditions.length > 0 && (
            <View style={styles.conditionsSection}>
              <Text style={styles.sectionLabel}>Chronic Conditions</Text>
              {patient.conditions.map(c => (
                <Text key={c} style={styles.conditionText}>• {c}</Text>
              ))}
            </View>
          )}
        </View>

        {/* Medications */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Medications</Text>
          <PrimaryButton
            title="Prescribe"
            size="sm"
            onPress={() => router.push({
              pathname: `/(doctor)/patients/${id}/medications/new`,
              params: { patientName: `${patient.firstName} ${patient.lastName}` },
            })}
          />
        </View>
        {medications.length === 0 ? (
          <EmptyState icon="medkit-outline" title="No medications prescribed" description="Tap Prescribe to add a medication" />
        ) : (
          medications.map(med => (
            <MedicationCard
              key={med.id}
              name={med.name}
              dosage={med.dosage}
              frequency={med.frequency}
              adherence={med.adherenceRate}
            />
          ))
        )}

        {/* Issue Referral */}
        <TouchableOpacity
          style={styles.referralBtn}
          onPress={() => router.push({
            pathname: '/(doctor)/referral/new',
            params: { patientId: id, patientName: `${patient.firstName} ${patient.lastName}` },
          })}
        >
          <Text style={styles.referralBtnText}>Issue Referral (Lab / Radiology)</Text>
        </TouchableOpacity>

        {/* Appointments */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl, marginBottom: spacing.md }]}>
          Appointment History
        </Text>
        {appointments.length === 0 ? (
          <EmptyState icon="calendar-outline" title="No appointment history" />
        ) : (
          appointments.map(apt => (
            <AppointmentCard
              key={apt.id}
              patientName={apt.patientName}
              doctorName={undefined}
              date={apt.date}
              time={apt.time}
              type={apt.type}
              status={apt.status}
              onPress={() => router.push(`/(doctor)/appointments/${apt.id}`)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.xl, ...shadows.sm, marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginRight: spacing.lg,
  },
  avatarText: { ...typography.h3, color: colors.primary },
  infoBlock: { flex: 1 },
  name: { ...typography.h3, color: colors.textPrimary },
  detail: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  tags: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, flexWrap: 'wrap' },
  conditionsSection: { marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.divider },
  sectionLabel: { ...typography.captionMedium, color: colors.textTertiary, marginBottom: spacing.xs },
  conditionText: { ...typography.body, color: colors.textPrimary, marginTop: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  sectionTitle: { ...typography.h3, color: colors.textPrimary },
  referralBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.primaryLight, borderRadius: radii.lg,
    padding: spacing.lg, marginTop: spacing.lg, marginBottom: spacing.md,
    borderWidth: 1, borderColor: colors.primary + '40',
  },
  referralBtnText: { ...typography.bodyMedium, color: colors.primary },
  emptyText: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },
});
