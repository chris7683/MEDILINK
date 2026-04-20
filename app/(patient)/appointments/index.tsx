import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radii } from '@/src/theme';
import { AppointmentCard, EmptyState } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { appointmentService } from '@/src/services';
import { Appointment } from '@/src/types';

type Filter = 'all' | 'upcoming' | 'completed' | 'cancelled';

export default function PatientAppointmentsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>('all');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await appointmentService.getByPatient(user.id);
      setAppointments(data);
    } catch {
      // silently fail — show empty list
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = appointments.filter(a => filter === 'all' || a.status === filter);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Appointments</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/(patient)/appointments/doctors')}>
          <Ionicons name="add" size={22} color={colors.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        {(['all', 'upcoming', 'completed', 'cancelled'] as Filter[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <EmptyState
              icon="calendar-outline"
              title={filter === 'all' ? 'No appointments yet' : `No ${filter} appointments`}
              description={filter === 'all' ? 'Tap + to find a doctor and book your first appointment' : undefined}
            />
          ) : (
            filtered.map(apt => (
              <AppointmentCard
                key={apt.id}
                patientName=""
                doctorName={apt.doctorName}
                date={apt.date}
                time={apt.time}
                type={apt.type}
                status={apt.status}
                onPress={() => router.push(`/(patient)/appointments/${apt.id}`)}
              />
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
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md, backgroundColor: colors.white,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { ...typography.h2, color: colors.textPrimary },
  addBtn: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  filters: { flexDirection: 'row', gap: spacing.sm, padding: spacing.lg },
  filterChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radii.full, backgroundColor: colors.gray100,
  },
  filterActive: { backgroundColor: colors.primary },
  filterText: { ...typography.captionMedium, color: colors.textSecondary },
  filterTextActive: { color: colors.white },
  list: { padding: spacing.lg, paddingBottom: spacing['5xl'], gap: spacing.md },
});
