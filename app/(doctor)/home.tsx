import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography, shadows, radii } from '@/src/theme';
import { AppHeader, StatCard, AppointmentCard, EmptyState } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { appointmentService } from '@/src/services';
import { Appointment } from '@/src/types';

export default function DoctorHomeScreen() {
  const { user, clinicName } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patientCount, setPatientCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    const ids = [...new Set([user.id, user.linkedDoctorId?.trim()].filter(Boolean) as string[])];
    console.log('[Doctor Home] querying with doctorIds:', ids);
    setLoading(true);
    appointmentService.getByDoctorIds(ids).then(all => {
      setAppointments(all.filter(a => a.status === 'upcoming'));
      const unique = new Set(all.map(a => a.patientId));
      setPatientCount(unique.size);
    }).catch((e) => console.error('[Doctor Home] error:', e))
      .finally(() => setLoading(false));
  }, [user]));

  const initials = user ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() : '';
  const today = new Date().toISOString().split('T')[0];
  const todayApts = appointments.filter(a => a.date === today);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader
        title={clinicName}
        subtitle={`Welcome, Dr. ${user?.lastName ?? ''}`}
        avatarInitials={initials}
      />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.statsRow}>
          <StatCard label="Today" value={todayApts.length} icon="calendar" iconColor={colors.primary} iconBg={colors.primaryLight} />
          <View style={{ width: spacing.md }} />
          <StatCard label="Upcoming" value={appointments.length} icon="time" iconColor={colors.secondary} iconBg={colors.secondaryLight} />
          <View style={{ width: spacing.md }} />
          <StatCard label="Patients" value={patientCount} icon="people" iconColor={colors.success} iconBg={colors.successLight} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
          {loading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />
          ) : appointments.length === 0 ? (
            <EmptyState icon="calendar-outline" title="No upcoming appointments" description="Patients who book with you will appear here" />
          ) : (
            appointments.slice(0, 5).map(apt => (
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing['5xl'] },
  statsRow: { flexDirection: 'row', marginBottom: spacing.xl },
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md },
});
