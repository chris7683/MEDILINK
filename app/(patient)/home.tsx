import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii, shadows } from '@/src/theme';
import { AppHeader, StatCard, AppointmentCard, MedicationCard } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { appointmentService, patientService, medicationService } from '@/src/services';
import { Appointment, Medication } from '@/src/types';
import type { Patient } from '@/src/types';

export default function PatientHomeScreen() {
  const { user, clinicName } = useAuth();
  const router = useRouter();

  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [myMeds, setMyMeds] = useState<Medication[]>([]);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    appointmentService.getByPatient(user.id).then(all => {
      setUpcomingAppointments(all.filter(a => a.status === 'upcoming'));
    }).catch(() => {});
    patientService.getByUserId(user.id).then(p => {
      if (p) setPatient(p);
    }).catch(() => {});
    medicationService.getByPatient(user.id).then(setMyMeds).catch(() => {});
  }, [user]));

  const initials = user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader
        title={clinicName}
        subtitle={`Hello, ${user?.firstName ?? ''}`}
        avatarInitials={initials}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <StatCard label="Upcoming" value={upcomingAppointments.length} icon="calendar" iconColor={colors.primary} iconBg={colors.primaryLight} />
          <View style={{ width: spacing.md }} />
          <StatCard label="Medications" value={myMeds.length} icon="medkit" iconColor={colors.success} iconBg={colors.successLight} />
          <View style={{ width: spacing.md }} />
          <StatCard label="Adherence" value={`${patient?.adherenceRate ?? 0}%`} icon="trending-up" iconColor={colors.secondary} iconBg={colors.secondaryLight} />
        </View>

        {/* Book a Doctor banner */}
        <TouchableOpacity style={styles.bookBanner} onPress={() => router.push('/(patient)/appointments/doctors')}>
          <View style={styles.bookBannerText}>
            <Text style={styles.bookBannerTitle}>Find & Book a Doctor</Text>
            <Text style={styles.bookBannerSub}>Browse specialists and schedule your visit</Text>
          </View>
          <View style={styles.bookBannerIcon}>
            <Ionicons name="arrow-forward" size={20} color={colors.white} />
          </View>
        </TouchableOpacity>

        {/* Quick actions */}
        <View style={styles.quickRow}>
          {[
            { icon: 'person-outline' as const, label: 'Find a\nDoctor', color: colors.primary, route: '/(patient)/appointments/doctors' },
            { icon: 'calendar-outline' as const, label: 'My\nAppointments', color: '#6366F1', route: '/(patient)/appointments' },
            { icon: 'flask-outline' as const, label: 'Lab\nResults', color: colors.success, route: '/(patient)/diagnostics' },
            { icon: 'scan-outline' as const, label: 'Radiology\nReports', color: colors.warning, route: '/(patient)/diagnostics' },
          ].map((item, i) => (
            <TouchableOpacity key={i} style={styles.quickCard} onPress={() => router.push(item.route as any)}>
              <View style={[styles.quickIcon, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Next Appointment</Text>
          {upcomingAppointments.length > 0 ? (
            <AppointmentCard
              patientName=""
              doctorName={upcomingAppointments[0].doctorName}
              date={upcomingAppointments[0].date}
              time={upcomingAppointments[0].time}
              type={upcomingAppointments[0].type}
              status={upcomingAppointments[0].status}
              onPress={() => router.push(`/(patient)/appointments/${upcomingAppointments[0].id}`)}
            />
          ) : (
            <Text style={styles.emptyText}>No upcoming appointments</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Medications</Text>
          {myMeds.length === 0 ? (
            <Text style={styles.emptyText}>No medications on record</Text>
          ) : (
            myMeds.map(med => (
              <MedicationCard
                key={med.id}
                name={med.name}
                dosage={med.dosage}
                frequency={med.frequency}
                adherence={med.adherenceRate}
                onPress={() => router.push(`/(patient)/medications/${med.id}`)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  statsRow: { flexDirection: 'row', marginBottom: spacing.xl },
  bookBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: colors.primary, borderRadius: radii.lg,
    padding: spacing.lg, marginBottom: spacing.xl, ...shadows.md,
  },
  bookBannerText: { flex: 1 },
  bookBannerTitle: { ...typography.bodyMedium, color: colors.white, fontWeight: '700' },
  bookBannerSub: { ...typography.bodySm, color: colors.white + 'CC', marginTop: 2 },
  bookBannerIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.white + '25', alignItems: 'center', justifyContent: 'center',
  },
  quickRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  quickCard: {
    flex: 1, alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.surface, borderRadius: radii.lg,
    padding: spacing.md, ...shadows.sm,
  },
  quickIcon: { width: 44, height: 44, borderRadius: radii.md, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', lineHeight: 16 },
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
