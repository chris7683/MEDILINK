import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography, radii } from '@/src/theme';
import { AppointmentCard, SearchBar, EmptyState } from '@/src/components';
import { useAuth } from '@/src/context/AuthContext';
import { appointmentService } from '@/src/services';
import { Appointment } from '@/src/types';

type Filter = 'all' | 'upcoming' | 'completed' | 'cancelled';

export default function DoctorAppointmentsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    setLoading(true);
    const ids = [...new Set([user.id, user.linkedDoctorId?.trim()].filter(Boolean) as string[])];
    appointmentService.getByDoctorIds(ids).then(data => {
      setAppointments(data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [user]));

  const filtered = appointments.filter(a => {
    if (filter !== 'all' && a.status !== filter) return false;
    if (search && !a.patientName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Appointments</Text>
      </View>

      <View style={styles.searchWrap}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search patients..." />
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
              description="Appointments booked by patients will appear here"
            />
          ) : (
            filtered.map(apt => (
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
  searchWrap: { padding: spacing.lg, paddingBottom: 0, backgroundColor: colors.white },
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
